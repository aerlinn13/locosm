import {Device} from 'react-native-ble-plx';
import {bleCentral} from './BleCentral';
import {blePeripheral} from './BlePeripheral';
import {bleDataTransfer, TransferProgress} from './BleDataTransfer';
import {blePermissions} from './BlePermissions';
import {BLE_CONFIG} from '../../constants/ble';
import {
  Profile,
  SyncPacket,
  SyncRequest,
  NearbyDevice,
  ShareableConnection,
  VenueRegular,
} from '../../types';
import {generateUUID} from '../../utils/uuid';

export type SyncPhase =
  | 'idle'
  | 'requesting_permissions'
  | 'scanning'
  | 'connecting'
  | 'handshake'
  | 'transferring'
  | 'complete'
  | 'error';

export interface SyncState {
  phase: SyncPhase;
  progress: number;
  statusMessage: string;
  error?: string;
  connectedDevice?: NearbyDevice;
}

export type SyncStateCallback = (state: SyncState) => void;
export type IncomingSyncRequestCallback = (
  device: NearbyDevice,
  profile: Profile,
) => void;
export type SyncCompleteCallback = (
  success: boolean,
  receivedPacket: SyncPacket | null,
  error?: string,
) => void;

interface SyncSession {
  syncId: string;
  device: Device | null;
  nearbyDevice: NearbyDevice;
  remoteProfile: Profile | null;
  startedAt: number;
  timeoutId: ReturnType<typeof setTimeout> | null;
}

class BleSyncOrchestrator {
  private currentSession: SyncSession | null = null;
  private stateCallback: SyncStateCallback | null = null;
  private incomingSyncCallback: IncomingSyncRequestCallback | null = null;
  private completeCallback: SyncCompleteCallback | null = null;
  private myProfile: Profile | null = null;
  private shareableConnections: ShareableConnection[] = [];
  private venueRegulars: VenueRegular[] = [];

  // Monitoring subscriptions
  private requestMonitor: (() => void) | null = null;
  private confirmMonitor: (() => void) | null = null;
  private dataMonitor: (() => void) | null = null;

  /**
   * Initialize the orchestrator with profile data
   */
  initialize(
    profile: Profile,
    connections: ShareableConnection[],
    regulars: VenueRegular[] = [],
  ): void {
    this.myProfile = profile;
    this.shareableConnections = connections;
    this.venueRegulars = regulars;
  }

  /**
   * Set callbacks for sync events
   */
  setCallbacks(
    onStateChange: SyncStateCallback,
    onIncomingSyncRequest: IncomingSyncRequestCallback,
    onComplete: SyncCompleteCallback,
  ): void {
    this.stateCallback = onStateChange;
    this.incomingSyncCallback = onIncomingSyncRequest;
    this.completeCallback = onComplete;
  }

  /**
   * Start scanning and advertising
   */
  async startDiscovery(
    onDeviceFound: (device: NearbyDevice) => void,
  ): Promise<boolean> {
    if (!this.myProfile) {
      this.updateState({
        phase: 'error',
        progress: 0,
        statusMessage: 'Profile not set',
        error: 'Profile not initialized',
      });
      return false;
    }

    // Request permissions
    this.updateState({
      phase: 'requesting_permissions',
      progress: 0,
      statusMessage: 'Checking permissions...',
    });

    const permissions = await blePermissions.requestPermissions();
    if (!permissions.canProceed) {
      blePermissions.showPermissionDeniedAlert(permissions);
      this.updateState({
        phase: 'error',
        progress: 0,
        statusMessage: 'Permissions denied',
        error: 'Bluetooth permissions required',
      });
      return false;
    }

    // Start advertising ourselves
    await blePeripheral.startAdvertising({
      profile: this.myProfile,
      onIncomingSync: this.handleIncomingConnection.bind(this),
    });

    // Start scanning for others
    this.updateState({
      phase: 'scanning',
      progress: 0,
      statusMessage: 'Looking for nearby users...',
    });

    const success = await bleCentral.startScanning(
      onDeviceFound,
      error => {
        console.error('Scan error:', error);
        this.updateState({
          phase: 'error',
          progress: 0,
          statusMessage: 'Scan failed',
          error,
        });
      },
    );

    return success;
  }

  /**
   * Stop all discovery
   */
  stopDiscovery(): void {
    bleCentral.stopScanning();
    blePeripheral.stopAdvertising();
    this.cleanupSession();
    this.updateState({
      phase: 'idle',
      progress: 0,
      statusMessage: 'Ready',
    });
  }

  /**
   * Initiate sync with a discovered device (as the initiator/central)
   */
  async initiateSync(nearbyDevice: NearbyDevice): Promise<void> {
    if (!this.myProfile) {
      this.updateState({
        phase: 'error',
        progress: 0,
        statusMessage: 'Profile not set',
        error: 'Profile not initialized',
      });
      return;
    }

    // Stop scanning but keep advertising
    bleCentral.stopScanning();

    this.updateState({
      phase: 'connecting',
      progress: 10,
      statusMessage: `Connecting to ${nearbyDevice.name}...`,
      connectedDevice: nearbyDevice,
    });

    // Create session
    this.currentSession = {
      syncId: generateUUID(),
      device: null,
      nearbyDevice,
      remoteProfile: null,
      startedAt: Date.now(),
      timeoutId: null,
    };

    // Set overall timeout
    this.currentSession.timeoutId = setTimeout(() => {
      this.handleTimeout();
    }, BLE_CONFIG.TRANSFER_TIMEOUT_MS);

    try {
      // Connect to device
      const device = await bleCentral.connectToDevice(nearbyDevice.id);
      if (!device) {
        throw new Error('Connection failed');
      }

      this.currentSession.device = device;

      // Set up monitoring
      await this.setupMonitoring(device);

      this.updateState({
        phase: 'handshake',
        progress: 20,
        statusMessage: 'Sending sync request...',
        connectedDevice: nearbyDevice,
      });

      // Send sync request
      const request: SyncRequest = {
        type: 'request',
        syncId: this.currentSession.syncId,
        profile: this.myProfile,
        timestamp: Date.now(),
      };

      const sent = await bleDataTransfer.sendSyncRequest(device, request);
      if (!sent) {
        throw new Error('Failed to send sync request');
      }

      this.updateState({
        phase: 'handshake',
        progress: 30,
        statusMessage: 'Waiting for confirmation...',
        connectedDevice: nearbyDevice,
      });

      // Wait for confirmation (handled by monitor)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.handleError(message);
    }
  }

  /**
   * Accept an incoming sync request
   */
  async acceptIncomingSync(): Promise<void> {
    if (!this.currentSession?.device || !this.myProfile) {
      return;
    }

    const device = this.currentSession.device;

    this.updateState({
      phase: 'handshake',
      progress: 40,
      statusMessage: 'Accepting sync...',
      connectedDevice: this.currentSession.nearbyDevice,
    });

    try {
      // Send confirmation
      const confirm: SyncRequest = {
        type: 'confirm',
        syncId: this.currentSession.syncId,
        profile: this.myProfile,
        timestamp: Date.now(),
      };

      await bleDataTransfer.sendSyncConfirm(device, confirm);

      // Now exchange data
      await this.exchangeData();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.handleError(message);
    }
  }

  /**
   * Reject an incoming sync request
   */
  async rejectIncomingSync(): Promise<void> {
    if (!this.currentSession?.device) {
      return;
    }

    const device = this.currentSession.device;

    try {
      const reject: SyncRequest = {
        type: 'reject',
        syncId: this.currentSession.syncId,
        profile: this.myProfile!,
        timestamp: Date.now(),
      };

      await bleDataTransfer.sendSyncConfirm(device, reject);
    } catch (error) {
      console.error('Failed to send rejection:', error);
    }

    this.cleanupSession();
    this.updateState({
      phase: 'idle',
      progress: 0,
      statusMessage: 'Sync declined',
    });
  }

  /**
   * Handle incoming connection (we are the peripheral/responder)
   */
  private handleIncomingConnection(deviceId: string, deviceName: string): void {
    console.log('Incoming connection from:', deviceId, deviceName);
    // This would be called from native peripheral code
    // For now, handled via central connection monitoring
  }

  /**
   * Set up BLE characteristic monitoring
   */
  private async setupMonitoring(device: Device): Promise<void> {
    // Monitor for sync confirmations
    this.confirmMonitor = await bleDataTransfer.monitorSyncConfirm(
      device,
      this.handleSyncConfirmation.bind(this),
    );

    // Monitor for incoming data
    this.dataMonitor = await bleDataTransfer.monitorDataTransfer(
      device,
      this.handleReceivedData.bind(this),
      (progress, status) => {
        this.updateState({
          phase: 'transferring',
          progress: 50 + progress * 0.4, // 50-90%
          statusMessage: status,
          connectedDevice: this.currentSession?.nearbyDevice,
        });
      },
    );
  }

  /**
   * Handle sync confirmation response
   */
  private async handleSyncConfirmation(request: SyncRequest): Promise<void> {
    if (!this.currentSession) return;

    if (request.type === 'confirm') {
      console.log('Sync confirmed by remote device');
      this.currentSession.remoteProfile = request.profile;

      // Proceed with data exchange
      await this.exchangeData();
    } else if (request.type === 'reject') {
      console.log('Sync rejected by remote device');
      this.completeCallback?.(false, null, 'Sync was declined');
      this.cleanupSession();
      this.updateState({
        phase: 'idle',
        progress: 0,
        statusMessage: 'Sync declined',
      });
    }
  }

  /**
   * Exchange sync data
   */
  private async exchangeData(): Promise<void> {
    if (!this.currentSession?.device || !this.myProfile) {
      return;
    }

    this.updateState({
      phase: 'transferring',
      progress: 50,
      statusMessage: 'Exchanging data...',
      connectedDevice: this.currentSession.nearbyDevice,
    });

    try {
      // Build our sync packet
      const packet: SyncPacket = {
        version: 1,
        type: this.myProfile.type,
        profile: this.myProfile,
        timestamp: Date.now(),
        deviceId: this.myProfile.id,
      };

      // Add connections or regulars based on profile type and remote type
      if (this.myProfile.type === 'individual') {
        // If syncing with venue, don't share connections
        const remoteIsVenue = this.currentSession.nearbyDevice.type === 'venue';
        if (!remoteIsVenue) {
          packet.connections = this.shareableConnections;
        }
      } else {
        // We're a venue - share regulars
        packet.regulars = this.venueRegulars;
      }

      // Send our data
      const sent = await bleDataTransfer.sendSyncData(
        this.currentSession.device,
        packet,
        (progress, status) => {
          this.updateState({
            phase: 'transferring',
            progress: 50 + progress * 0.25, // 50-75%
            statusMessage: `Sending: ${status}`,
            connectedDevice: this.currentSession?.nearbyDevice,
          });
        },
      );

      if (!sent) {
        throw new Error('Failed to send sync data');
      }

      this.updateState({
        phase: 'transferring',
        progress: 75,
        statusMessage: 'Waiting for response...',
        connectedDevice: this.currentSession.nearbyDevice,
      });

      // Wait for incoming data (handled by monitor)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.handleError(message);
    }
  }

  /**
   * Handle received data packet
   */
  private handleReceivedData(packet: SyncPacket | null): void {
    if (!this.currentSession) return;

    if (packet) {
      console.log('Received sync packet from:', packet.profile.displayName);

      this.updateState({
        phase: 'complete',
        progress: 100,
        statusMessage: 'Sync complete!',
        connectedDevice: this.currentSession.nearbyDevice,
      });

      // Notify completion
      this.completeCallback?.(true, packet);

      // Cleanup
      this.cleanupSession();
    } else {
      this.handleError('Failed to receive data');
    }
  }

  /**
   * Handle timeout
   */
  private handleTimeout(): void {
    console.error('Sync timeout');
    this.handleError('Connection timed out');
  }

  /**
   * Handle error
   */
  private handleError(message: string): void {
    console.error('Sync error:', message);

    this.updateState({
      phase: 'error',
      progress: 0,
      statusMessage: 'Sync failed',
      error: message,
    });

    this.completeCallback?.(false, null, message);
    this.cleanupSession();
  }

  /**
   * Update state and notify callback
   */
  private updateState(state: SyncState): void {
    this.stateCallback?.(state);
  }

  /**
   * Clean up current session
   */
  private cleanupSession(): void {
    if (this.currentSession) {
      // Clear timeout
      if (this.currentSession.timeoutId) {
        clearTimeout(this.currentSession.timeoutId);
      }

      // Disconnect device
      if (this.currentSession.device) {
        bleCentral.disconnectFromDevice(this.currentSession.device.id);
      }

      this.currentSession = null;
    }

    // Remove monitors
    this.requestMonitor?.();
    this.confirmMonitor?.();
    this.dataMonitor?.();

    this.requestMonitor = null;
    this.confirmMonitor = null;
    this.dataMonitor = null;
  }

  /**
   * Get current session info
   */
  getCurrentSession(): SyncSession | null {
    return this.currentSession;
  }
}

export const bleSyncOrchestrator = new BleSyncOrchestrator();
export default bleSyncOrchestrator;

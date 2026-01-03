import {BleManager as RNBleManager, State} from 'react-native-ble-plx';
import {bleCentral} from './BleCentral';
import {blePeripheral} from './BlePeripheral';
import {blePermissions} from './BlePermissions';
import {bleSyncOrchestrator, SyncState, SyncStateCallback} from './BleSyncOrchestrator';
import {
  Profile,
  NearbyDevice,
  SyncPacket,
  ShareableConnection,
  VenueRegular,
} from '../../types';

export type BleState = 'Unknown' | 'Resetting' | 'Unsupported' | 'Unauthorized' | 'PoweredOff' | 'PoweredOn';

export interface BleSyncCallbacks {
  onStateChange: SyncStateCallback;
  onDeviceFound: (device: NearbyDevice) => void;
  onIncomingSyncRequest: (device: NearbyDevice, profile: Profile) => void;
  onSyncComplete: (success: boolean, packet: SyncPacket | null, error?: string) => void;
}

class BleManagerService {
  private manager: RNBleManager | null = null;
  private isInitialized: boolean = false;
  private bleState: BleState = 'Unknown';
  private stateSubscription: any = null;

  /**
   * Initialize the BLE manager
   */
  async initialize(): Promise<boolean> {
    if (this.isInitialized && this.manager) {
      return true;
    }

    try {
      this.manager = new RNBleManager();

      // Set up state monitoring
      this.stateSubscription = this.manager.onStateChange((state: State) => {
        this.bleState = state as BleState;
        console.log('BLE state changed:', state);
      }, true);

      // Pass manager to submodules
      bleCentral.setManager(this.manager);
      blePermissions.setManager(this.manager);

      // Wait for initial state
      await new Promise<void>(resolve => {
        const checkState = this.manager!.onStateChange(state => {
          if (state === 'PoweredOn' || state === 'PoweredOff') {
            checkState.remove();
            resolve();
          }
        }, true);

        // Timeout after 3 seconds
        setTimeout(() => {
          checkState.remove();
          resolve();
        }, 3000);
      });

      this.isInitialized = true;
      console.log('BLE Manager initialized, state:', this.bleState);
      return true;
    } catch (error) {
      console.error('BLE initialization error:', error);
      return false;
    }
  }

  /**
   * Destroy the BLE manager
   */
  async destroy(): Promise<void> {
    this.stopSync();

    if (this.stateSubscription) {
      this.stateSubscription.remove();
      this.stateSubscription = null;
    }

    if (this.manager) {
      this.manager.destroy();
      this.manager = null;
    }

    this.isInitialized = false;
    console.log('BLE Manager destroyed');
  }

  /**
   * Check if BLE is ready
   */
  isReady(): boolean {
    return this.isInitialized && this.manager !== null && this.bleState === 'PoweredOn';
  }

  /**
   * Get current BLE state
   */
  getState(): BleState {
    return this.bleState;
  }

  /**
   * Configure sync with profile and connections
   */
  configureSync(
    profile: Profile,
    shareableConnections: ShareableConnection[],
    venueRegulars: VenueRegular[] = [],
  ): void {
    bleSyncOrchestrator.initialize(profile, shareableConnections, venueRegulars);
  }

  /**
   * Start discovery (scanning + advertising)
   */
  async startSync(callbacks: BleSyncCallbacks): Promise<boolean> {
    if (!this.isInitialized) {
      const initialized = await this.initialize();
      if (!initialized) {
        callbacks.onStateChange({
          phase: 'error',
          progress: 0,
          statusMessage: 'Failed to initialize Bluetooth',
          error: 'BLE initialization failed',
        });
        return false;
      }
    }

    // Set up callbacks
    bleSyncOrchestrator.setCallbacks(
      callbacks.onStateChange,
      callbacks.onIncomingSyncRequest,
      callbacks.onSyncComplete,
    );

    // Start discovery
    return bleSyncOrchestrator.startDiscovery(callbacks.onDeviceFound);
  }

  /**
   * Stop all sync activity
   */
  stopSync(): void {
    bleSyncOrchestrator.stopDiscovery();
  }

  /**
   * Initiate sync with a specific device
   */
  async initiateSync(device: NearbyDevice): Promise<void> {
    return bleSyncOrchestrator.initiateSync(device);
  }

  /**
   * Accept incoming sync request
   */
  async acceptSync(): Promise<void> {
    return bleSyncOrchestrator.acceptIncomingSync();
  }

  /**
   * Reject incoming sync request
   */
  async rejectSync(): Promise<void> {
    return bleSyncOrchestrator.rejectIncomingSync();
  }

  /**
   * Get discovered devices
   */
  getDiscoveredDevices(): NearbyDevice[] {
    return bleCentral.getDiscoveredDevices();
  }

  /**
   * Check if currently scanning
   */
  isScanning(): boolean {
    return bleCentral.isCurrentlyScanning();
  }

  /**
   * Check if currently advertising
   */
  isAdvertising(): boolean {
    return blePeripheral.isCurrentlyAdvertising();
  }
}

export const bleManager = new BleManagerService();
export default bleManager;

import {BleManager, Device, BleError, Subscription} from 'react-native-ble-plx';
import {BLE_SERVICE_UUID, BLE_CHARACTERISTICS, BLE_CONFIG, BLE_LOCAL_NAME_PREFIX} from '../../constants/ble';
import {NearbyDevice} from '../../types';

export type ScanCallback = (device: NearbyDevice) => void;
export type ScanErrorCallback = (error: string) => void;

interface DiscoveredDevice {
  device: Device;
  lastSeen: number;
  rssi: number;
}

class BleCentral {
  private manager: BleManager | null = null;
  private isScanning: boolean = false;
  private discoveredDevices: Map<string, DiscoveredDevice> = new Map();
  private scanCallback: ScanCallback | null = null;
  private errorCallback: ScanErrorCallback | null = null;
  private scanSubscription: Subscription | null = null;
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  setManager(manager: BleManager) {
    this.manager = manager;
  }

  async startScanning(
    onDeviceFound: ScanCallback,
    onError: ScanErrorCallback,
  ): Promise<boolean> {
    if (!this.manager) {
      onError('BLE Manager not initialized');
      return false;
    }

    if (this.isScanning) {
      console.log('Already scanning');
      return true;
    }

    this.scanCallback = onDeviceFound;
    this.errorCallback = onError;
    this.discoveredDevices.clear();

    try {
      // Start scanning for devices advertising our service
      this.manager.startDeviceScan(
        [BLE_SERVICE_UUID],
        {
          allowDuplicates: true,
          scanMode: 2, // Low latency on Android
        },
        (error: BleError | null, device: Device | null) => {
          if (error) {
            console.error('Scan error:', error);
            this.errorCallback?.(`Scan error: ${error.message}`);
            return;
          }

          if (device) {
            this.handleDiscoveredDevice(device);
          }
        },
      );

      this.isScanning = true;

      // Start cleanup interval to remove stale devices
      this.cleanupInterval = setInterval(() => {
        this.cleanupStaleDevices();
      }, 5000);

      console.log('BLE scanning started');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('Failed to start scanning:', message);
      onError(`Failed to start scanning: ${message}`);
      return false;
    }
  }

  stopScanning(): void {
    if (this.manager && this.isScanning) {
      this.manager.stopDeviceScan();
      this.isScanning = false;
      console.log('BLE scanning stopped');
    }

    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }

    this.discoveredDevices.clear();
    this.scanCallback = null;
    this.errorCallback = null;
  }

  private handleDiscoveredDevice(device: Device): void {
    const localName = device.localName || device.name;

    // Only process Locosm devices
    if (!localName?.startsWith(BLE_LOCAL_NAME_PREFIX)) {
      return;
    }

    const deviceId = device.id;
    const rssi = device.rssi || -100;

    // Parse device info from local name
    // Format: LOCOSM_<type>_<displayName>
    const nameParts = localName.substring(BLE_LOCAL_NAME_PREFIX.length).split('_');
    const deviceType = nameParts[0] === 'V' ? 'venue' : 'individual';
    const displayName = nameParts.slice(1).join('_') || 'Unknown';

    const now = Date.now();

    // Update or add device
    const existing = this.discoveredDevices.get(deviceId);
    if (existing) {
      existing.lastSeen = now;
      existing.rssi = rssi;
    } else {
      this.discoveredDevices.set(deviceId, {
        device,
        lastSeen: now,
        rssi,
      });

      // Notify about new device
      const nearbyDevice: NearbyDevice = {
        id: deviceId,
        name: displayName,
        type: deviceType as 'individual' | 'venue',
        rssi,
        discoveredAt: now,
      };

      this.scanCallback?.(nearbyDevice);
    }
  }

  private cleanupStaleDevices(): void {
    const now = Date.now();
    const staleThreshold = 10000; // 10 seconds

    for (const [deviceId, info] of this.discoveredDevices) {
      if (now - info.lastSeen > staleThreshold) {
        this.discoveredDevices.delete(deviceId);
        // Could notify about device removal here if needed
      }
    }
  }

  getDiscoveredDevices(): NearbyDevice[] {
    const devices: NearbyDevice[] = [];

    for (const [deviceId, info] of this.discoveredDevices) {
      const localName = info.device.localName || info.device.name || '';
      const nameParts = localName.substring(BLE_LOCAL_NAME_PREFIX.length).split('_');
      const deviceType = nameParts[0] === 'V' ? 'venue' : 'individual';
      const displayName = nameParts.slice(1).join('_') || 'Unknown';

      devices.push({
        id: deviceId,
        name: displayName,
        type: deviceType as 'individual' | 'venue',
        rssi: info.rssi,
        discoveredAt: info.lastSeen,
      });
    }

    return devices.sort((a, b) => b.rssi - a.rssi); // Sort by signal strength
  }

  async connectToDevice(deviceId: string): Promise<Device | null> {
    if (!this.manager) {
      console.error('BLE Manager not initialized');
      return null;
    }

    try {
      // Stop scanning before connecting
      this.stopScanning();

      console.log('Connecting to device:', deviceId);

      const device = await this.manager.connectToDevice(deviceId, {
        timeout: BLE_CONFIG.CONNECTION_TIMEOUT_MS,
        requestMTU: 512,
      });

      console.log('Connected to device:', device.id);

      // Discover services and characteristics
      await device.discoverAllServicesAndCharacteristics();
      console.log('Services discovered');

      return device;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('Connection failed:', message);
      return null;
    }
  }

  async disconnectFromDevice(deviceId: string): Promise<void> {
    if (!this.manager) {
      return;
    }

    try {
      const isConnected = await this.manager.isDeviceConnected(deviceId);
      if (isConnected) {
        await this.manager.cancelDeviceConnection(deviceId);
        console.log('Disconnected from device:', deviceId);
      }
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  }

  isCurrentlyScanning(): boolean {
    return this.isScanning;
  }
}

export const bleCentral = new BleCentral();
export default bleCentral;

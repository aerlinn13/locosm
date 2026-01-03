/**
 * BLE Peripheral Mode
 *
 * NOTE: react-native-ble-plx does NOT support peripheral/advertising mode.
 * For production, you need to either:
 * 1. Use react-native-ble-advertiser for advertising
 * 2. Implement native modules for iOS (CoreBluetooth CBPeripheralManager)
 *    and Android (BluetoothLeAdvertiser)
 *
 * This file provides the interface and a simulated implementation for development.
 * The actual advertising would need platform-specific native code.
 */

import {Platform} from 'react-native';
import {BLE_SERVICE_UUID, BLE_CHARACTERISTICS, BLE_LOCAL_NAME_PREFIX} from '../../constants/ble';
import {Profile} from '../../types';

export type AdvertisingState = 'idle' | 'starting' | 'advertising' | 'error';
export type IncomingSyncCallback = (deviceId: string, deviceName: string) => void;

interface AdvertisingConfig {
  profile: Profile;
  onIncomingSync?: IncomingSyncCallback;
}

class BlePeripheral {
  private isAdvertising: boolean = false;
  private config: AdvertisingConfig | null = null;
  private advertisingState: AdvertisingState = 'idle';

  /**
   * Start advertising as a BLE peripheral
   * In production, this would use native modules
   */
  async startAdvertising(config: AdvertisingConfig): Promise<boolean> {
    if (this.isAdvertising) {
      console.log('Already advertising');
      return true;
    }

    this.config = config;
    this.advertisingState = 'starting';

    try {
      // Build advertising name
      const typePrefix = config.profile.type === 'venue' ? 'V' : 'I';
      const shortName = config.profile.displayName.substring(0, 15);
      const advertisingName = `${BLE_LOCAL_NAME_PREFIX}${typePrefix}_${shortName}`;

      console.log('Starting BLE advertising as:', advertisingName);

      // In production, call native advertising code here:
      // await NativeAdvertiser.startAdvertising({
      //   serviceUUID: BLE_SERVICE_UUID,
      //   localName: advertisingName,
      //   characteristics: Object.values(BLE_CHARACTERISTICS),
      // });

      // Simulate successful start
      this.isAdvertising = true;
      this.advertisingState = 'advertising';

      console.log('BLE advertising started (simulated)');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('Failed to start advertising:', message);
      this.advertisingState = 'error';
      return false;
    }
  }

  /**
   * Stop advertising
   */
  stopAdvertising(): void {
    if (!this.isAdvertising) {
      return;
    }

    try {
      // In production, call native code:
      // NativeAdvertiser.stopAdvertising();

      this.isAdvertising = false;
      this.advertisingState = 'idle';
      this.config = null;

      console.log('BLE advertising stopped');
    } catch (error) {
      console.error('Error stopping advertising:', error);
    }
  }

  /**
   * Handle incoming connection from central device
   * This would be called from native code when a device connects
   */
  handleIncomingConnection(deviceId: string, deviceName: string): void {
    console.log('Incoming connection from:', deviceId, deviceName);
    this.config?.onIncomingSync?.(deviceId, deviceName);
  }

  /**
   * Send data to connected central device
   * In production, this writes to GATT characteristic
   */
  async sendData(characteristicUUID: string, data: string): Promise<boolean> {
    try {
      // In production:
      // await NativePeripheral.updateCharacteristic(characteristicUUID, data);
      console.log(`Sending data on ${characteristicUUID}:`, data.substring(0, 50) + '...');
      return true;
    } catch (error) {
      console.error('Failed to send data:', error);
      return false;
    }
  }

  isCurrentlyAdvertising(): boolean {
    return this.isAdvertising;
  }

  getState(): AdvertisingState {
    return this.advertisingState;
  }

  /**
   * Get platform-specific instructions for implementing peripheral mode
   */
  static getPlatformInstructions(): string {
    if (Platform.OS === 'ios') {
      return `
iOS Peripheral Mode:
1. Add NSBluetoothPeripheralUsageDescription to Info.plist
2. Use CBPeripheralManager to advertise
3. Create CBMutableService with our UUID
4. Add CBMutableCharacteristics for data transfer
5. Handle CBPeripheralManagerDelegate callbacks
`;
    } else {
      return `
Android Peripheral Mode:
1. Check BluetoothAdapter.isMultipleAdvertisementSupported()
2. Use BluetoothLeAdvertiser.startAdvertising()
3. Create BluetoothGattServer with our service
4. Handle BluetoothGattServerCallback events
5. Note: Not all Android devices support peripheral mode
`;
    }
  }
}

export const blePeripheral = new BlePeripheral();
export default blePeripheral;

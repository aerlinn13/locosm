import {Platform, PermissionsAndroid, Alert, Linking} from 'react-native';
import {BleManager} from 'react-native-ble-plx';

export type PermissionStatus = 'granted' | 'denied' | 'blocked' | 'unavailable';

export interface BlePermissionResult {
  bluetooth: PermissionStatus;
  location: PermissionStatus;
  canProceed: boolean;
}

class BlePermissions {
  private manager: BleManager | null = null;

  setManager(manager: BleManager) {
    this.manager = manager;
  }

  async checkBluetoothState(): Promise<'PoweredOn' | 'PoweredOff' | 'Unauthorized' | 'Unknown'> {
    if (!this.manager) {
      return 'Unknown';
    }

    return new Promise(resolve => {
      const subscription = this.manager!.onStateChange(state => {
        subscription.remove();
        if (state === 'PoweredOn') {
          resolve('PoweredOn');
        } else if (state === 'PoweredOff') {
          resolve('PoweredOff');
        } else if (state === 'Unauthorized') {
          resolve('Unauthorized');
        } else {
          resolve('Unknown');
        }
      }, true);

      // Timeout after 5 seconds
      setTimeout(() => {
        subscription.remove();
        resolve('Unknown');
      }, 5000);
    });
  }

  async requestPermissions(): Promise<BlePermissionResult> {
    if (Platform.OS === 'ios') {
      return this.requestIOSPermissions();
    } else {
      return this.requestAndroidPermissions();
    }
  }

  private async requestIOSPermissions(): Promise<BlePermissionResult> {
    // iOS handles Bluetooth permissions automatically when you try to use BLE
    // We just need to check if Bluetooth is powered on
    const btState = await this.checkBluetoothState();

    if (btState === 'PoweredOn') {
      return {
        bluetooth: 'granted',
        location: 'granted', // Not needed on iOS for BLE
        canProceed: true,
      };
    } else if (btState === 'PoweredOff') {
      return {
        bluetooth: 'denied',
        location: 'granted',
        canProceed: false,
      };
    } else if (btState === 'Unauthorized') {
      return {
        bluetooth: 'blocked',
        location: 'granted',
        canProceed: false,
      };
    }

    return {
      bluetooth: 'unavailable',
      location: 'granted',
      canProceed: false,
    };
  }

  private async requestAndroidPermissions(): Promise<BlePermissionResult> {
    const result: BlePermissionResult = {
      bluetooth: 'denied',
      location: 'denied',
      canProceed: false,
    };

    try {
      const apiLevel = Platform.Version as number;

      if (apiLevel >= 31) {
        // Android 12+
        const bluetoothPermissions = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
        ]);

        const allGranted = Object.values(bluetoothPermissions).every(
          status => status === PermissionsAndroid.RESULTS.GRANTED,
        );

        if (allGranted) {
          result.bluetooth = 'granted';
        } else {
          const anyBlocked = Object.values(bluetoothPermissions).some(
            status => status === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN,
          );
          result.bluetooth = anyBlocked ? 'blocked' : 'denied';
        }

        // Location still needed for scanning on some devices
        const locationPermission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );

        if (locationPermission === PermissionsAndroid.RESULTS.GRANTED) {
          result.location = 'granted';
        } else if (
          locationPermission === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
        ) {
          result.location = 'blocked';
        }
      } else {
        // Android 11 and below
        const locationPermission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );

        if (locationPermission === PermissionsAndroid.RESULTS.GRANTED) {
          result.location = 'granted';
          result.bluetooth = 'granted'; // BLE access via location on older Android
        } else if (
          locationPermission === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
        ) {
          result.location = 'blocked';
          result.bluetooth = 'blocked';
        }
      }

      // Check if Bluetooth is actually on
      const btState = await this.checkBluetoothState();
      if (btState !== 'PoweredOn') {
        result.bluetooth = btState === 'PoweredOff' ? 'denied' : 'unavailable';
      }

      result.canProceed =
        result.bluetooth === 'granted' && result.location === 'granted';

      return result;
    } catch (error) {
      console.error('Permission request error:', error);
      return result;
    }
  }

  showPermissionDeniedAlert(result: BlePermissionResult): void {
    let message = '';

    if (result.bluetooth === 'blocked' || result.location === 'blocked') {
      message =
        'Bluetooth or Location permissions were denied. Please enable them in Settings to use sync.';
      Alert.alert('Permissions Required', message, [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Open Settings', onPress: () => Linking.openSettings()},
      ]);
    } else if (result.bluetooth === 'denied') {
      message = 'Please turn on Bluetooth to sync with nearby users.';
      Alert.alert('Bluetooth Required', message, [{text: 'OK'}]);
    } else if (result.location === 'denied') {
      message =
        'Location permission is required for Bluetooth scanning on Android.';
      Alert.alert('Location Required', message, [{text: 'OK'}]);
    }
  }

  showBluetoothOffAlert(): void {
    Alert.alert(
      'Bluetooth is Off',
      'Please turn on Bluetooth to discover and sync with nearby Locosm users.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Open Settings',
          onPress: () => {
            if (Platform.OS === 'ios') {
              Linking.openURL('App-Prefs:Bluetooth');
            } else {
              Linking.sendIntent('android.settings.BLUETOOTH_SETTINGS');
            }
          },
        },
      ],
    );
  }
}

export const blePermissions = new BlePermissions();
export default blePermissions;

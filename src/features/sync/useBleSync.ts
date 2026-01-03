import {useCallback, useEffect, useRef, useState} from 'react';
import {AppState, AppStateStatus} from 'react-native';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {
  setScanning,
  setAdvertising,
  addNearbyDevice,
  removeNearbyDevice,
  clearNearbyDevices,
  setPendingSync,
  updatePendingSyncProgress,
  updatePendingSyncStatus,
  addSyncHistoryEntry,
  setError,
  clearSyncState,
} from './syncSlice';
import {processSyncData, buildExistingDataMap} from './syncProcessor';
import {NearbyDevice, SyncPacket, PendingSync, Profile} from '../../types';
import {selectShareableConnections} from '../connections/connectionsSlice';
import {generateUUID} from '../../utils/uuid';
import {bleManager} from '../../services/ble/BleManager';
import {SyncState} from '../../services/ble/BleSyncOrchestrator';
import {APP_CONFIG} from '../../config';

// Feature flag to use real BLE vs simulation
// In production, this uses real Bluetooth; in development, uses simulation
const USE_REAL_BLE = APP_CONFIG.features.realBluetooth;

interface UseBleSync {
  isScanning: boolean;
  isAdvertising: boolean;
  nearbyDevices: NearbyDevice[];
  pendingSync: PendingSync | null;
  error: string | null;
  syncPhase: string;
  startSync: () => Promise<void>;
  stopSync: () => void;
  initiateSync: (deviceId: string) => Promise<void>;
  acceptSync: () => Promise<void>;
  rejectSync: () => void;
}

export function useBleSync(): UseBleSync {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.profile.data);
  const shareableConnections = useAppSelector(selectShareableConnections);
  const {isScanning, isAdvertising, nearbyDevices, pendingSync, error} =
    useAppSelector(state => state.sync);
  const existingData = useAppSelector(state => buildExistingDataMap(state));

  const [syncPhase, setSyncPhase] = useState('idle');
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Handle app state changes (background/foreground)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'background' && isScanning) {
        // Stop scanning when app goes to background
        stopSync();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [isScanning]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
      if (USE_REAL_BLE) {
        bleManager.stopSync();
      }
    };
  }, []);

  // Configure BLE when profile changes
  useEffect(() => {
    if (profile && USE_REAL_BLE) {
      bleManager.configureSync(profile, shareableConnections);
    }
  }, [profile, shareableConnections]);

  const handleSyncStateChange = useCallback((state: SyncState) => {
    setSyncPhase(state.phase);

    if (state.phase === 'scanning') {
      dispatch(setScanning(true));
      dispatch(setAdvertising(true));
    } else if (state.phase === 'error') {
      dispatch(setError(state.error || 'Unknown error'));
    }

    if (state.connectedDevice && state.phase !== 'idle') {
      dispatch(setPendingSync({
        deviceId: state.connectedDevice.id,
        deviceName: state.connectedDevice.name,
        deviceType: state.connectedDevice.type,
        status: state.phase === 'handshake' ? 'awaiting_confirmation' :
                state.phase === 'transferring' ? 'transferring' : 'requesting',
        progress: state.progress,
        startedAt: Date.now(),
      }));
    }
  }, [dispatch]);

  const handleDeviceFound = useCallback((device: NearbyDevice) => {
    dispatch(addNearbyDevice(device));
  }, [dispatch]);

  const handleIncomingSyncRequest = useCallback((device: NearbyDevice, remoteProfile: Profile) => {
    dispatch(setPendingSync({
      deviceId: device.id,
      deviceName: device.name,
      deviceType: device.type,
      status: 'awaiting_confirmation',
      startedAt: Date.now(),
    }));
  }, [dispatch]);

  const handleSyncComplete = useCallback((
    success: boolean,
    receivedPacket: SyncPacket | null,
    syncError?: string,
  ) => {
    if (success && receivedPacket && profile) {
      // Process the received data
      const result = processSyncData(
        dispatch,
        receivedPacket,
        profile,
        existingData,
      );

      // Add to sync history
      dispatch(addSyncHistoryEntry({
        id: generateUUID(),
        deviceId: receivedPacket.deviceId,
        deviceName: receivedPacket.profile.displayName,
        deviceType: receivedPacket.type,
        syncedAt: Date.now(),
        success: result.success,
        itemsReceived: result.connectionsAdded + result.fofAdded + result.regularsAdded,
        itemsSent: shareableConnections.length,
      }));
    } else if (syncError) {
      dispatch(setError(syncError));
    }

    dispatch(setPendingSync(null));
    dispatch(setScanning(false));
    dispatch(setAdvertising(false));
  }, [dispatch, profile, existingData, shareableConnections]);

  const startSync = useCallback(async () => {
    if (!profile) {
      dispatch(setError('Profile not set up'));
      return;
    }

    dispatch(setError(null));
    dispatch(clearNearbyDevices());

    if (USE_REAL_BLE) {
      // Use real BLE
      const success = await bleManager.startSync({
        onStateChange: handleSyncStateChange,
        onDeviceFound: handleDeviceFound,
        onIncomingSyncRequest: handleIncomingSyncRequest,
        onSyncComplete: handleSyncComplete,
      });

      if (!success) {
        dispatch(setError('Failed to start Bluetooth scanning'));
      }
    } else {
      // Use simulation
      dispatch(setScanning(true));
      dispatch(setAdvertising(true));
      setSyncPhase('scanning');

      // Auto-stop after 30 seconds
      scanTimeoutRef.current = setTimeout(() => {
        dispatch(setScanning(false));
        dispatch(setAdvertising(false));
        setSyncPhase('idle');
      }, 30000);
    }
  }, [dispatch, profile, handleSyncStateChange, handleDeviceFound, handleIncomingSyncRequest, handleSyncComplete]);

  const stopSync = useCallback(() => {
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }

    if (USE_REAL_BLE) {
      bleManager.stopSync();
    }

    dispatch(clearSyncState());
    setSyncPhase('idle');
  }, [dispatch]);

  const initiateSync = useCallback(async (deviceId: string) => {
    if (!profile) {
      dispatch(setError('Profile not set up'));
      return;
    }

    const device = nearbyDevices.find(d => d.id === deviceId);
    if (!device) {
      dispatch(setError('Device not found'));
      return;
    }

    dispatch(setPendingSync({
      deviceId,
      deviceName: device.name,
      deviceType: device.type,
      status: 'requesting',
      startedAt: Date.now(),
    }));

    if (USE_REAL_BLE) {
      await bleManager.initiateSync(device);
    } else {
      // Simulate sync flow
      setTimeout(() => {
        dispatch(updatePendingSyncStatus('awaiting_confirmation'));
      }, 500);
    }
  }, [dispatch, profile, nearbyDevices]);

  const acceptSync = useCallback(async () => {
    if (!profile || !pendingSync) {
      return;
    }

    dispatch(updatePendingSyncStatus('transferring'));
    dispatch(updatePendingSyncProgress(0));

    if (USE_REAL_BLE) {
      await bleManager.acceptSync();
    } else {
      // Simulate data transfer
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += 10;
        dispatch(updatePendingSyncProgress(progress));

        if (progress >= 100) {
          clearInterval(progressInterval);

          dispatch(addSyncHistoryEntry({
            id: generateUUID(),
            deviceId: pendingSync.deviceId,
            deviceName: pendingSync.deviceName,
            deviceType: pendingSync.deviceType,
            syncedAt: Date.now(),
            success: true,
            itemsReceived: 0,
            itemsSent: shareableConnections.length,
          }));

          dispatch(setPendingSync(null));
        }
      }, 200);
    }
  }, [dispatch, profile, pendingSync, shareableConnections]);

  const rejectSync = useCallback(() => {
    if (USE_REAL_BLE) {
      bleManager.rejectSync();
    }
    dispatch(setPendingSync(null));
  }, [dispatch]);

  return {
    isScanning,
    isAdvertising,
    nearbyDevices,
    pendingSync,
    error,
    syncPhase,
    startSync,
    stopSync,
    initiateSync,
    acceptSync,
    rejectSync,
  };
}

// Hook for simulating device discovery (development only)
export function useSimulatedDeviceDiscovery() {
  const dispatch = useAppDispatch();
  const {isScanning} = useAppSelector(state => state.sync);

  useEffect(() => {
    if (!isScanning || USE_REAL_BLE) return;

    // Simulate discovering devices
    const devices: NearbyDevice[] = [
      {
        id: 'sim-device-1',
        name: 'Alex Chen',
        type: 'individual',
        rssi: -55,
        discoveredAt: Date.now(),
      },
      {
        id: 'sim-device-2',
        name: 'Jordan Smith',
        type: 'individual',
        rssi: -68,
        discoveredAt: Date.now(),
      },
      {
        id: 'sim-device-3',
        name: 'The Coffee House',
        type: 'venue',
        rssi: -72,
        discoveredAt: Date.now(),
      },
    ];

    // Add devices one by one with delays
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    devices.forEach((device, index) => {
      const timeout = setTimeout(() => {
        dispatch(addNearbyDevice(device));
      }, (index + 1) * 1500);
      timeouts.push(timeout);
    });

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, [isScanning, dispatch]);
}

export default useBleSync;

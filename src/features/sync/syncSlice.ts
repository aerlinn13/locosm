import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {NearbyDevice, PendingSync, SyncHistoryEntry} from '../../types';

interface SyncState {
  isScanning: boolean;
  isAdvertising: boolean;
  nearbyDevices: NearbyDevice[];
  pendingSync: PendingSync | null;
  syncHistory: SyncHistoryEntry[];
  error: string | null;
}

const initialState: SyncState = {
  isScanning: false,
  isAdvertising: false,
  nearbyDevices: [],
  pendingSync: null,
  syncHistory: [],
  error: null,
};

const syncSlice = createSlice({
  name: 'sync',
  initialState,
  reducers: {
    setScanning(state, action: PayloadAction<boolean>) {
      state.isScanning = action.payload;
      if (!action.payload) {
        state.nearbyDevices = [];
      }
    },
    setAdvertising(state, action: PayloadAction<boolean>) {
      state.isAdvertising = action.payload;
    },
    addNearbyDevice(state, action: PayloadAction<NearbyDevice>) {
      const device = action.payload;
      const existingIndex = state.nearbyDevices.findIndex(
        d => d.id === device.id,
      );
      if (existingIndex >= 0) {
        state.nearbyDevices[existingIndex] = device;
      } else {
        state.nearbyDevices.push(device);
      }
    },
    removeNearbyDevice(state, action: PayloadAction<string>) {
      state.nearbyDevices = state.nearbyDevices.filter(
        d => d.id !== action.payload,
      );
    },
    clearNearbyDevices(state) {
      state.nearbyDevices = [];
    },
    setPendingSync(state, action: PayloadAction<PendingSync | null>) {
      state.pendingSync = action.payload;
    },
    updatePendingSyncProgress(state, action: PayloadAction<number>) {
      if (state.pendingSync) {
        state.pendingSync.progress = action.payload;
      }
    },
    updatePendingSyncStatus(
      state,
      action: PayloadAction<PendingSync['status']>,
    ) {
      if (state.pendingSync) {
        state.pendingSync.status = action.payload;
      }
    },
    addSyncHistoryEntry(state, action: PayloadAction<SyncHistoryEntry>) {
      state.syncHistory.unshift(action.payload);
      // Keep only last 50 entries
      if (state.syncHistory.length > 50) {
        state.syncHistory = state.syncHistory.slice(0, 50);
      }
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    clearSyncState(state) {
      state.isScanning = false;
      state.isAdvertising = false;
      state.nearbyDevices = [];
      state.pendingSync = null;
      state.error = null;
    },
  },
});

export const {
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
} = syncSlice.actions;

export default syncSlice.reducer;

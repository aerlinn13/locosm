import {Profile} from './profile';
import {ShareableConnection} from './connection';
import {VenueRegular} from './venue';

export interface NearbyDevice {
  id: string;
  name: string;
  type: 'individual' | 'venue';
  rssi: number;
  discoveredAt: number;
}

export interface PendingSync {
  deviceId: string;
  deviceName: string;
  deviceType: 'individual' | 'venue';
  status: 'requesting' | 'awaiting_confirmation' | 'transferring' | 'confirming';
  progress?: number;
  startedAt: number;
}

export interface SyncHistoryEntry {
  id: string;
  deviceId: string;
  deviceName: string;
  deviceType: 'individual' | 'venue';
  syncedAt: number;
  success: boolean;
  itemsReceived: number;
  itemsSent: number;
}

export interface DataChunk {
  syncId: string;
  chunkIndex: number;
  totalChunks: number;
  data: string;
  checksum: string;
}

export interface SyncPacket {
  version: 1;
  type: 'individual' | 'venue';
  profile: Profile;
  connections?: ShareableConnection[];
  regulars?: VenueRegular[];
  timestamp: number;
  deviceId: string;
}

export type SyncRequestType = 'request' | 'confirm' | 'reject' | 'complete';

export interface SyncRequest {
  type: SyncRequestType;
  syncId: string;
  profile: Profile;
  timestamp: number;
}

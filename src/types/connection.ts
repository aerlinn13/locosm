import {Profile} from './profile';

export type ConnectionSource =
  | 'direct'
  | {venueId: string; venueName: string};

export interface Connection {
  id: string;
  profile: Profile;
  syncedAt: number;
  expiresAt: number;
  isExcluded: boolean;
  source: ConnectionSource;
}

export interface FriendOfFriend {
  id: string;
  profile: Profile;
  originalSyncedAt: number;
  receivedAt: number;
  expiresAt: number;
  mutualConnectionId: string;
}

export interface ShareableConnection {
  profile: Profile;
  syncedAt: number;
  expiresAt: number;
}

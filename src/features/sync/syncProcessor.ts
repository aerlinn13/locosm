import {AppDispatch} from '../../app/store';
import {
  addConnection,
  addFriendOfFriend,
  updateConnection,
} from '../connections/connectionsSlice';
import {addVenueCheckin, addVenueRegular} from '../venues/venuesSlice';
import {
  SyncPacket,
  Connection,
  FriendOfFriend,
  VenueCheckin,
  VenueRegular,
  Profile,
  ShareableConnection,
} from '../../types';
import {generateUUID} from '../../utils/uuid';
import {calculateExpiry} from '../../utils/date';
import {isValidProfile} from '../../utils/validation';

interface ProcessSyncResult {
  success: boolean;
  connectionsAdded: number;
  fofAdded: number;
  venueAdded: boolean;
  regularsAdded: number;
  error?: string;
}

interface ExistingData {
  connectionIds: Set<string>;
  connectionProfileIds: Set<string>;
  fofProfileIds: Set<string>;
  venueProfileIds: Set<string>;
}

export function processSyncData(
  dispatch: AppDispatch,
  incomingPacket: SyncPacket,
  myProfile: Profile,
  existingData: ExistingData,
): ProcessSyncResult {
  const result: ProcessSyncResult = {
    success: false,
    connectionsAdded: 0,
    fofAdded: 0,
    venueAdded: false,
    regularsAdded: 0,
  };

  try {
    // Validate incoming packet
    if (!isValidProfile(incomingPacket.profile)) {
      result.error = 'Invalid profile in sync packet';
      return result;
    }

    const incomingProfile = incomingPacket.profile;
    const now = Date.now();

    // Handle based on incoming profile type
    if (incomingProfile.type === 'venue') {
      // We're syncing with a venue
      result.venueAdded = processVenueSync(
        dispatch,
        incomingProfile,
        incomingPacket.regulars || [],
        existingData,
      );
      result.regularsAdded = (incomingPacket.regulars || []).length;
    } else {
      // We're syncing with an individual
      const connectionResult = processIndividualSync(
        dispatch,
        incomingProfile,
        incomingPacket.connections || [],
        myProfile,
        existingData,
      );
      result.connectionsAdded = connectionResult.connectionsAdded;
      result.fofAdded = connectionResult.fofAdded;
    }

    result.success = true;
    return result;
  } catch (error) {
    result.error = error instanceof Error ? error.message : 'Unknown error';
    return result;
  }
}

function processVenueSync(
  dispatch: AppDispatch,
  venueProfile: Profile,
  regulars: VenueRegular[],
  existingData: ExistingData,
): boolean {
  const now = Date.now();
  const visibilityDays = venueProfile.settings.venueVisibilityDays || 30;

  // Check if we already have this venue
  const isNewVenue = !existingData.venueProfileIds.has(venueProfile.id);

  if (isNewVenue) {
    // Create venue checkin
    const checkin: VenueCheckin = {
      id: generateUUID(),
      venueProfile,
      syncedAt: now,
      expiresAt: calculateExpiry(now, visibilityDays),
    };
    dispatch(addVenueCheckin(checkin));
  }

  // Add regulars
  for (const regular of regulars) {
    // Skip if it's our own profile
    if (regular.profile.id === existingData.connectionProfileIds.values().next().value) {
      continue;
    }

    const venueRegular: VenueRegular = {
      id: generateUUID(),
      profile: regular.profile,
      checkedInAt: regular.checkedInAt,
      expiresAt: calculateExpiry(regular.checkedInAt, visibilityDays),
      venueId: venueProfile.id,
    };
    dispatch(addVenueRegular(venueRegular));
  }

  return isNewVenue;
}

function processIndividualSync(
  dispatch: AppDispatch,
  incomingProfile: Profile,
  incomingConnections: ShareableConnection[],
  myProfile: Profile,
  existingData: ExistingData,
): {connectionsAdded: number; fofAdded: number} {
  const now = Date.now();
  let connectionsAdded = 0;
  let fofAdded = 0;

  // Check if we already have a connection with this person
  const existingConnectionId = findExistingConnection(
    incomingProfile.id,
    existingData,
  );

  if (existingConnectionId) {
    // Update existing connection (re-sync)
    dispatch(
      updateConnection({
        id: existingConnectionId,
        changes: {
          profile: incomingProfile,
          syncedAt: now,
          expiresAt: calculateExpiry(now),
        },
      }),
    );
  } else {
    // Create new connection
    const newConnection: Connection = {
      id: generateUUID(),
      profile: incomingProfile,
      syncedAt: now,
      expiresAt: calculateExpiry(now),
      isExcluded: !myProfile.settings.autoShareNewConnections,
      source: 'direct',
    };
    dispatch(addConnection(newConnection));
    connectionsAdded = 1;

    // Process their connections as friends-of-friends
    for (const sharedConnection of incomingConnections) {
      // Skip if it's our own profile
      if (sharedConnection.profile.id === myProfile.id) {
        continue;
      }

      // Skip if we already have a direct connection with them
      if (existingData.connectionProfileIds.has(sharedConnection.profile.id)) {
        continue;
      }

      // Skip if we already have them as FoF
      if (existingData.fofProfileIds.has(sharedConnection.profile.id)) {
        continue;
      }

      // Add as friend of friend
      const fof: FriendOfFriend = {
        id: generateUUID(),
        profile: sharedConnection.profile,
        originalSyncedAt: sharedConnection.syncedAt,
        receivedAt: now,
        expiresAt: sharedConnection.expiresAt,
        mutualConnectionId: newConnection.id,
      };
      dispatch(addFriendOfFriend(fof));
      fofAdded++;
    }
  }

  return {connectionsAdded, fofAdded};
}

function findExistingConnection(
  profileId: string,
  existingData: ExistingData,
): string | null {
  // This would need to be implemented with actual connection lookup
  // For now, we check if the profile ID exists
  if (existingData.connectionProfileIds.has(profileId)) {
    // In a real implementation, we'd return the actual connection ID
    return null; // Placeholder
  }
  return null;
}

// Helper to build existing data map from Redux state
export function buildExistingDataMap(state: {
  connections: {
    connections: {byId: Record<string, Connection>; allIds: string[]};
    friendsOfFriends: {byId: Record<string, FriendOfFriend>};
  };
  venues: {
    checkins: {byId: Record<string, VenueCheckin>};
  };
}): ExistingData {
  const connectionIds = new Set(state.connections.connections.allIds);
  const connectionProfileIds = new Set(
    Object.values(state.connections.connections.byId).map(c => c.profile.id),
  );
  const fofProfileIds = new Set(
    Object.values(state.connections.friendsOfFriends.byId).map(f => f.profile.id),
  );
  const venueProfileIds = new Set(
    Object.values(state.venues.checkins.byId).map(v => v.venueProfile.id),
  );

  return {
    connectionIds,
    connectionProfileIds,
    fofProfileIds,
    venueProfileIds,
  };
}

// Prepare outgoing sync packet
export function prepareOutgoingSyncPacket(
  myProfile: Profile,
  shareableConnections: ShareableConnection[],
  venueRegulars?: VenueRegular[],
): SyncPacket {
  return {
    version: 1,
    type: myProfile.type,
    profile: myProfile,
    timestamp: Date.now(),
    deviceId: myProfile.id,
    ...(myProfile.type === 'individual' && {
      connections: shareableConnections,
    }),
    ...(myProfile.type === 'venue' && {
      regulars: venueRegulars,
    }),
  };
}

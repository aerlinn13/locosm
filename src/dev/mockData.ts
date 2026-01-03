import {
  Profile,
  Connection,
  FriendOfFriend,
  VenueCheckin,
  VenueRegular,
  SocialHandle,
} from '../types';
import {generateUUID} from '../utils/uuid';
import {calculateExpiry, EXPIRATION_DAYS, MS_PER_DAY} from '../utils/date';

// Sample data pools
const FIRST_NAMES = [
  'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Quinn', 'Avery',
  'Parker', 'Sage', 'River', 'Phoenix', 'Blake', 'Cameron', 'Drew', 'Emery',
  'Finley', 'Harper', 'Hayden', 'Jamie', 'Kai', 'Logan', 'Micah', 'Nico',
  'Peyton', 'Reese', 'Rowan', 'Sawyer', 'Skyler', 'Sydney',
];

const LAST_NAMES = [
  'Smith', 'Chen', 'Garcia', 'Kim', 'Patel', 'Johnson', 'Williams', 'Brown',
  'Jones', 'Miller', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Anderson',
];

const VENUE_NAMES = [
  'The Coffee House', 'Urban Grind', 'Sunset Lounge', 'The Local',
  'Craft & Draft', 'Blue Moon Cafe', 'The Green Room', 'Riverfront Bar',
  'Downtown Deli', 'The Rooftop', 'Corner Bistro', 'The Hidden Gem',
  'Social Club', 'The Workshop', 'Garden Terrace',
];

const PLATFORMS: Array<{platform: string; prefix: string}> = [
  {platform: 'instagram', prefix: ''},
  {platform: 'telegram', prefix: ''},
  {platform: 'twitter', prefix: ''},
  {platform: 'linkedin', prefix: ''},
];

// Helper functions
function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateUsername(name: string): string {
  const suffixes = ['', randomInt(1, 99).toString(), '_official', '.real', '_'];
  const suffix = randomItem(suffixes);
  return name.toLowerCase().replace(' ', '.') + suffix;
}

// Factory functions
export function createMockProfile(
  type: 'individual' | 'venue' = 'individual',
  overrides?: Partial<Profile>,
): Profile {
  const isVenue = type === 'venue';
  const displayName = isVenue
    ? randomItem(VENUE_NAMES)
    : `${randomItem(FIRST_NAMES)} ${randomItem(LAST_NAMES)}`;

  const numHandles = randomInt(1, 3);
  const socialHandles: SocialHandle[] = [];
  const usedPlatforms = new Set<string>();

  for (let i = 0; i < numHandles; i++) {
    let platform = randomItem(PLATFORMS);
    while (usedPlatforms.has(platform.platform)) {
      platform = randomItem(PLATFORMS);
    }
    usedPlatforms.add(platform.platform);
    socialHandles.push({
      platform: platform.platform,
      handle: generateUsername(displayName),
    });
  }

  return {
    id: generateUUID(),
    type,
    displayName,
    socialHandles,
    createdAt: Date.now() - randomInt(0, 90) * MS_PER_DAY,
    ...(isVenue && {
      location: {
        lat: 37.7749 + (Math.random() - 0.5) * 0.1,
        lng: -122.4194 + (Math.random() - 0.5) * 0.1,
      },
    }),
    settings: {
      autoShareNewConnections: true,
      ...(isVenue && {venueVisibilityDays: 30}),
    },
    ...overrides,
  };
}

export function createMockConnection(
  profile?: Profile,
  overrides?: Partial<Connection>,
): Connection {
  const connectionProfile = profile || createMockProfile('individual');
  const syncedAt = Date.now() - randomInt(1, 80) * MS_PER_DAY;

  return {
    id: generateUUID(),
    profile: connectionProfile,
    syncedAt,
    expiresAt: calculateExpiry(syncedAt),
    isExcluded: Math.random() < 0.1, // 10% chance of being excluded
    source: 'direct',
    ...overrides,
  };
}

export function createMockFriendOfFriend(
  mutualConnectionId: string,
  profile?: Profile,
  overrides?: Partial<FriendOfFriend>,
): FriendOfFriend {
  const fofProfile = profile || createMockProfile('individual');
  const originalSyncedAt = Date.now() - randomInt(10, 70) * MS_PER_DAY;
  const receivedAt = originalSyncedAt + randomInt(1, 10) * MS_PER_DAY;

  return {
    id: generateUUID(),
    profile: fofProfile,
    originalSyncedAt,
    receivedAt,
    expiresAt: calculateExpiry(originalSyncedAt),
    mutualConnectionId,
    ...overrides,
  };
}

export function createMockVenueCheckin(
  venueProfile?: Profile,
  overrides?: Partial<VenueCheckin>,
): VenueCheckin {
  const venue = venueProfile || createMockProfile('venue');
  const syncedAt = Date.now() - randomInt(1, 25) * MS_PER_DAY;
  const visibilityDays = venue.settings.venueVisibilityDays || 30;

  return {
    id: generateUUID(),
    venueProfile: venue,
    syncedAt,
    expiresAt: calculateExpiry(syncedAt, visibilityDays),
    ...overrides,
  };
}

export function createMockVenueRegular(
  venueId: string,
  profile?: Profile,
  overrides?: Partial<VenueRegular>,
): VenueRegular {
  const regularProfile = profile || createMockProfile('individual');
  const checkedInAt = Date.now() - randomInt(1, 25) * MS_PER_DAY;

  return {
    id: generateUUID(),
    profile: regularProfile,
    checkedInAt,
    expiresAt: calculateExpiry(checkedInAt, 30),
    venueId,
    ...overrides,
  };
}

// Create a full mock dataset
export interface MockDataSet {
  connections: Connection[];
  friendsOfFriends: FriendOfFriend[];
  venueCheckins: VenueCheckin[];
  venueRegulars: Map<string, VenueRegular[]>;
}

export function createMockDataSet(options?: {
  connectionCount?: number;
  fofPerConnection?: number;
  venueCount?: number;
  regularsPerVenue?: number;
}): MockDataSet {
  const {
    connectionCount = 8,
    fofPerConnection = 3,
    venueCount = 3,
    regularsPerVenue = 5,
  } = options || {};

  const connections: Connection[] = [];
  const friendsOfFriends: FriendOfFriend[] = [];
  const venueCheckins: VenueCheckin[] = [];
  const venueRegulars = new Map<string, VenueRegular[]>();

  // Create connections with their FoFs
  for (let i = 0; i < connectionCount; i++) {
    const connection = createMockConnection();
    connections.push(connection);

    // Add some friends of friends for this connection
    const fofCount = randomInt(1, fofPerConnection);
    for (let j = 0; j < fofCount; j++) {
      const fof = createMockFriendOfFriend(connection.id);
      friendsOfFriends.push(fof);
    }
  }

  // Create venue checkins with regulars
  for (let i = 0; i < venueCount; i++) {
    const venueProfile = createMockProfile('venue');
    const checkin = createMockVenueCheckin(venueProfile);
    venueCheckins.push(checkin);

    // Add regulars for this venue
    const regulars: VenueRegular[] = [];
    const regularCount = randomInt(2, regularsPerVenue);
    for (let j = 0; j < regularCount; j++) {
      const regular = createMockVenueRegular(venueProfile.id);
      regulars.push(regular);
    }
    venueRegulars.set(venueProfile.id, regulars);
  }

  // Make some connections expiring soon
  if (connections.length > 2) {
    connections[0].expiresAt = Date.now() + 3 * MS_PER_DAY; // 3 days
    connections[1].expiresAt = Date.now() + 6 * MS_PER_DAY; // 6 days
  }

  return {
    connections,
    friendsOfFriends,
    venueCheckins,
    venueRegulars,
  };
}

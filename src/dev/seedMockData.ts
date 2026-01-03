import {AppDispatch} from '../app/store';
import {addConnection, addFriendOfFriend} from '../features/connections/connectionsSlice';
import {addVenueCheckin, setVenueRegulars} from '../features/venues/venuesSlice';
import {createMockDataSet} from './mockData';

export async function seedMockData(dispatch: AppDispatch): Promise<{
  connections: number;
  fofs: number;
  venues: number;
  regulars: number;
}> {
  const mockData = createMockDataSet({
    connectionCount: 10,
    fofPerConnection: 4,
    venueCount: 4,
    regularsPerVenue: 6,
  });

  // Add connections
  for (const connection of mockData.connections) {
    dispatch(addConnection(connection));
  }

  // Add friends of friends
  for (const fof of mockData.friendsOfFriends) {
    dispatch(addFriendOfFriend(fof));
  }

  // Add venue checkins
  for (const checkin of mockData.venueCheckins) {
    dispatch(addVenueCheckin(checkin));
  }

  // Add venue regulars
  let totalRegulars = 0;
  for (const [venueId, regulars] of mockData.venueRegulars) {
    dispatch(setVenueRegulars({venueId, regulars}));
    totalRegulars += regulars.length;
  }

  return {
    connections: mockData.connections.length,
    fofs: mockData.friendsOfFriends.length,
    venues: mockData.venueCheckins.length,
    regulars: totalRegulars,
  };
}

export function clearAndSeedMockData(dispatch: AppDispatch): Promise<{
  connections: number;
  fofs: number;
  venues: number;
  regulars: number;
}> {
  // Note: We could dispatch clear actions here if needed
  return seedMockData(dispatch);
}

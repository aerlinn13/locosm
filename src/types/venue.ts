import {Profile} from './profile';

export interface VenueCheckin {
  id: string;
  venueProfile: Profile;
  syncedAt: number;
  expiresAt: number;
}

export interface VenueRegular {
  id: string;
  profile: Profile;
  checkedInAt: number;
  expiresAt: number;
  venueId: string;
}

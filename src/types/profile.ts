export type ProfileType = 'individual' | 'venue';

export interface SocialHandle {
  platform: string;
  handle: string;
}

export interface ProfileSettings {
  autoShareNewConnections: boolean;
  venueVisibilityDays?: number;
}

export interface Profile {
  id: string;
  type: ProfileType;
  displayName: string;
  socialHandles: SocialHandle[];
  createdAt: number;
  location?: {
    lat: number;
    lng: number;
  };
  settings: ProfileSettings;
}

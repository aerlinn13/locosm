import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';

// Root Navigator
export type RootStackParamList = {
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

// Onboarding Navigator
export type OnboardingStackParamList = {
  Welcome: undefined;
  ProfileTypeSelection: undefined;
  ProfileSetup: {type: 'individual' | 'venue'};
};

// Main Tab Navigator
export type MainTabParamList = {
  FriendsTab: NavigatorScreenParams<FriendsStackParamList>;
  VenuesTab: NavigatorScreenParams<VenuesStackParamList>;
  SyncTab: undefined;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};

// Friends Stack (inside Friends Tab)
export type FriendsStackParamList = {
  ConnectionsList: undefined;
  ConnectionDetail: {connectionId: string};
  FoFProfile: {fofId: string; connectionId: string};
};

// Venues Stack (inside Venues Tab)
export type VenuesStackParamList = {
  VenuesList: undefined;
  VenueDetail: {venueId: string};
  RegularProfile: {regularId: string; venueId: string};
  VenueMode: undefined;
};

// Settings Stack
export type SettingsStackParamList = {
  SettingsMain: undefined;
  EditProfile: undefined;
  SocialHandles: undefined;
  ExcludedConnections: undefined;
};

// Screen Props Types
export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type OnboardingScreenProps<T extends keyof OnboardingStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<OnboardingStackParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type FriendsStackScreenProps<T extends keyof FriendsStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<FriendsStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

export type VenuesStackScreenProps<T extends keyof VenuesStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<VenuesStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

export type SettingsStackScreenProps<T extends keyof SettingsStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<SettingsStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

// Extend the global namespace for useNavigation type inference
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

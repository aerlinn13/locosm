import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Profile, SocialHandle} from '../../types';

interface ProfileState {
  data: Profile | null;
  isOnboarded: boolean;
}

const initialState: ProfileState = {
  data: null,
  isOnboarded: false,
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setProfile(state, action: PayloadAction<Profile>) {
      state.data = action.payload;
      state.isOnboarded = true;
    },
    updateDisplayName(state, action: PayloadAction<string>) {
      if (state.data) {
        state.data.displayName = action.payload;
      }
    },
    addSocialHandle(state, action: PayloadAction<SocialHandle>) {
      if (state.data) {
        state.data.socialHandles.push(action.payload);
      }
    },
    removeSocialHandle(state, action: PayloadAction<number>) {
      if (state.data) {
        state.data.socialHandles.splice(action.payload, 1);
      }
    },
    updateSocialHandle(
      state,
      action: PayloadAction<{index: number; handle: SocialHandle}>,
    ) {
      if (state.data) {
        state.data.socialHandles[action.payload.index] = action.payload.handle;
      }
    },
    setAutoShareNewConnections(state, action: PayloadAction<boolean>) {
      if (state.data) {
        state.data.settings.autoShareNewConnections = action.payload;
      }
    },
    setVenueVisibilityDays(state, action: PayloadAction<number>) {
      if (state.data && state.data.type === 'venue') {
        state.data.settings.venueVisibilityDays = action.payload;
      }
    },
    updateLocation(
      state,
      action: PayloadAction<{lat: number; lng: number} | undefined>,
    ) {
      if (state.data) {
        state.data.location = action.payload;
      }
    },
    clearProfile(state) {
      state.data = null;
      state.isOnboarded = false;
    },
  },
});

export const {
  setProfile,
  updateDisplayName,
  addSocialHandle,
  removeSocialHandle,
  updateSocialHandle,
  setAutoShareNewConnections,
  setVenueVisibilityDays,
  updateLocation,
  clearProfile,
} = profileSlice.actions;

export default profileSlice.reducer;

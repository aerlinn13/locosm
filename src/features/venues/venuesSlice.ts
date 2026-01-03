import {createSlice, createSelector, PayloadAction} from '@reduxjs/toolkit';
import {VenueCheckin, VenueRegular} from '../../types';
import {isExpired} from '../../utils/date';

interface VenuesState {
  checkins: {
    byId: Record<string, VenueCheckin>;
    allIds: string[];
  };
  regulars: {
    byVenueId: Record<string, VenueRegular[]>;
  };
}

const initialState: VenuesState = {
  checkins: {
    byId: {},
    allIds: [],
  },
  regulars: {
    byVenueId: {},
  },
};

const venuesSlice = createSlice({
  name: 'venues',
  initialState,
  reducers: {
    addVenueCheckin(state, action: PayloadAction<VenueCheckin>) {
      const checkin = action.payload;
      state.checkins.byId[checkin.id] = checkin;
      if (!state.checkins.allIds.includes(checkin.id)) {
        state.checkins.allIds.push(checkin.id);
      }
    },
    removeVenueCheckin(state, action: PayloadAction<string>) {
      const id = action.payload;
      const checkin = state.checkins.byId[id];
      if (checkin) {
        delete state.regulars.byVenueId[checkin.venueProfile.id];
      }
      delete state.checkins.byId[id];
      state.checkins.allIds = state.checkins.allIds.filter(cid => cid !== id);
    },
    removeExpiredVenueCheckins(state, action: PayloadAction<number>) {
      const now = action.payload;
      const expiredIds = state.checkins.allIds.filter(
        id => state.checkins.byId[id].expiresAt <= now,
      );
      expiredIds.forEach(id => {
        const checkin = state.checkins.byId[id];
        if (checkin) {
          delete state.regulars.byVenueId[checkin.venueProfile.id];
        }
        delete state.checkins.byId[id];
      });
      state.checkins.allIds = state.checkins.allIds.filter(
        id => !expiredIds.includes(id),
      );
    },
    setVenueRegulars(
      state,
      action: PayloadAction<{venueId: string; regulars: VenueRegular[]}>,
    ) {
      state.regulars.byVenueId[action.payload.venueId] =
        action.payload.regulars;
    },
    addVenueRegular(state, action: PayloadAction<VenueRegular>) {
      const regular = action.payload;
      if (!state.regulars.byVenueId[regular.venueId]) {
        state.regulars.byVenueId[regular.venueId] = [];
      }
      const existingIndex = state.regulars.byVenueId[
        regular.venueId
      ].findIndex(r => r.profile.id === regular.profile.id);

      if (existingIndex >= 0) {
        state.regulars.byVenueId[regular.venueId][existingIndex] = regular;
      } else {
        state.regulars.byVenueId[regular.venueId].push(regular);
      }
    },
    removeExpiredVenueRegulars(state, action: PayloadAction<number>) {
      const now = action.payload;
      Object.keys(state.regulars.byVenueId).forEach(venueId => {
        state.regulars.byVenueId[venueId] = state.regulars.byVenueId[
          venueId
        ].filter(r => r.expiresAt > now);
      });
    },
    clearAllVenues(state) {
      state.checkins = {byId: {}, allIds: []};
      state.regulars = {byVenueId: {}};
    },
  },
});

export const {
  addVenueCheckin,
  removeVenueCheckin,
  removeExpiredVenueCheckins,
  setVenueRegulars,
  addVenueRegular,
  removeExpiredVenueRegulars,
  clearAllVenues,
} = venuesSlice.actions;

// Selectors
const selectVenuesState = (state: {venues: VenuesState}) => state.venues;

export const selectAllVenueCheckins = createSelector(
  [selectVenuesState],
  venuesState =>
    venuesState.checkins.allIds.map(id => venuesState.checkins.byId[id]),
);

export const selectActiveVenueCheckins = createSelector(
  [selectAllVenueCheckins],
  checkins => checkins.filter(c => !isExpired(c.expiresAt)),
);

export const selectVenueCheckinById = (id: string) =>
  createSelector(
    [selectVenuesState],
    venuesState => venuesState.checkins.byId[id],
  );

export const selectVenueRegulars = (venueId: string) =>
  createSelector([selectVenuesState], venuesState => {
    const regulars = venuesState.regulars.byVenueId[venueId] || [];
    return regulars.filter(r => !isExpired(r.expiresAt));
  });

export default venuesSlice.reducer;

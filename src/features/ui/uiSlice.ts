import {createSlice, PayloadAction} from '@reduxjs/toolkit';

type TabType = 'friends' | 'venues';

interface UIState {
  activeTab: TabType;
  selectedConnectionId: string | null;
  selectedVenueId: string | null;
  selectedFoFId: string | null;
  isLoading: boolean;
}

const initialState: UIState = {
  activeTab: 'friends',
  selectedConnectionId: null,
  selectedVenueId: null,
  selectedFoFId: null,
  isLoading: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveTab(state, action: PayloadAction<TabType>) {
      state.activeTab = action.payload;
    },
    setSelectedConnectionId(state, action: PayloadAction<string | null>) {
      state.selectedConnectionId = action.payload;
    },
    setSelectedVenueId(state, action: PayloadAction<string | null>) {
      state.selectedVenueId = action.payload;
    },
    setSelectedFoFId(state, action: PayloadAction<string | null>) {
      state.selectedFoFId = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
  },
});

export const {
  setActiveTab,
  setSelectedConnectionId,
  setSelectedVenueId,
  setSelectedFoFId,
  setLoading,
} = uiSlice.actions;

export default uiSlice.reducer;

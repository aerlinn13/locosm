import {configureStore, combineReducers} from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import profileReducer from '../features/profile/profileSlice';
import connectionsReducer from '../features/connections/connectionsSlice';
import venuesReducer from '../features/venues/venuesSlice';
import syncReducer from '../features/sync/syncSlice';
import uiReducer from '../features/ui/uiSlice';

const rootReducer = combineReducers({
  profile: profileReducer,
  connections: connectionsReducer,
  venues: venuesReducer,
  sync: syncReducer,
  ui: uiReducer,
});

const persistConfig = {
  key: 'root',
  version: 1,
  storage: AsyncStorage,
  whitelist: ['profile', 'connections', 'venues'],
  // sync and ui are not persisted
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

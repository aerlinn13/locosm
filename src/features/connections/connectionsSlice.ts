import {createSlice, createSelector, PayloadAction} from '@reduxjs/toolkit';
import {Connection, FriendOfFriend, ShareableConnection} from '../../types';
import {isExpired, isExpiringSoon} from '../../utils/date';

interface ConnectionsState {
  byId: Record<string, Connection>;
  allIds: string[];
}

interface FriendsOfFriendsState {
  byId: Record<string, FriendOfFriend>;
  byConnectionId: Record<string, string[]>;
}

interface FullConnectionsState {
  connections: ConnectionsState;
  friendsOfFriends: FriendsOfFriendsState;
}

const initialState: FullConnectionsState = {
  connections: {
    byId: {},
    allIds: [],
  },
  friendsOfFriends: {
    byId: {},
    byConnectionId: {},
  },
};

const connectionsSlice = createSlice({
  name: 'connections',
  initialState,
  reducers: {
    addConnection(state, action: PayloadAction<Connection>) {
      const connection = action.payload;
      state.connections.byId[connection.id] = connection;
      if (!state.connections.allIds.includes(connection.id)) {
        state.connections.allIds.push(connection.id);
      }
    },
    updateConnection(
      state,
      action: PayloadAction<{id: string; changes: Partial<Connection>}>,
    ) {
      const {id, changes} = action.payload;
      if (state.connections.byId[id]) {
        state.connections.byId[id] = {
          ...state.connections.byId[id],
          ...changes,
        };
      }
    },
    setExcluded(state, action: PayloadAction<{id: string; excluded: boolean}>) {
      const {id, excluded} = action.payload;
      if (state.connections.byId[id]) {
        state.connections.byId[id].isExcluded = excluded;
      }
    },
    removeConnection(state, action: PayloadAction<string>) {
      const id = action.payload;
      delete state.connections.byId[id];
      state.connections.allIds = state.connections.allIds.filter(
        cid => cid !== id,
      );
      // Also remove associated FoFs
      const fofIds = state.friendsOfFriends.byConnectionId[id] || [];
      fofIds.forEach(fofId => {
        delete state.friendsOfFriends.byId[fofId];
      });
      delete state.friendsOfFriends.byConnectionId[id];
    },
    removeExpiredConnections(state, action: PayloadAction<number>) {
      const now = action.payload;
      const expiredIds = state.connections.allIds.filter(
        id => state.connections.byId[id].expiresAt <= now,
      );
      expiredIds.forEach(id => {
        delete state.connections.byId[id];
        const fofIds = state.friendsOfFriends.byConnectionId[id] || [];
        fofIds.forEach(fofId => {
          delete state.friendsOfFriends.byId[fofId];
        });
        delete state.friendsOfFriends.byConnectionId[id];
      });
      state.connections.allIds = state.connections.allIds.filter(
        id => !expiredIds.includes(id),
      );
    },
    addFriendOfFriend(state, action: PayloadAction<FriendOfFriend>) {
      const fof = action.payload;
      state.friendsOfFriends.byId[fof.id] = fof;
      if (!state.friendsOfFriends.byConnectionId[fof.mutualConnectionId]) {
        state.friendsOfFriends.byConnectionId[fof.mutualConnectionId] = [];
      }
      if (
        !state.friendsOfFriends.byConnectionId[fof.mutualConnectionId].includes(
          fof.id,
        )
      ) {
        state.friendsOfFriends.byConnectionId[fof.mutualConnectionId].push(
          fof.id,
        );
      }
    },
    removeExpiredFoFs(state, action: PayloadAction<number>) {
      const now = action.payload;
      Object.keys(state.friendsOfFriends.byId).forEach(id => {
        if (state.friendsOfFriends.byId[id].expiresAt <= now) {
          const fof = state.friendsOfFriends.byId[id];
          delete state.friendsOfFriends.byId[id];
          if (state.friendsOfFriends.byConnectionId[fof.mutualConnectionId]) {
            state.friendsOfFriends.byConnectionId[fof.mutualConnectionId] =
              state.friendsOfFriends.byConnectionId[
                fof.mutualConnectionId
              ].filter(fofId => fofId !== id);
          }
        }
      });
    },
    clearAllConnections(state) {
      state.connections = {byId: {}, allIds: []};
      state.friendsOfFriends = {byId: {}, byConnectionId: {}};
    },
  },
});

export const {
  addConnection,
  updateConnection,
  setExcluded,
  removeConnection,
  removeExpiredConnections,
  addFriendOfFriend,
  removeExpiredFoFs,
  clearAllConnections,
} = connectionsSlice.actions;

// Selectors
const selectConnectionsState = (state: {connections: FullConnectionsState}) =>
  state.connections;

export const selectAllConnections = createSelector(
  [selectConnectionsState],
  connectionsState =>
    connectionsState.connections.allIds.map(
      id => connectionsState.connections.byId[id],
    ),
);

export const selectActiveConnections = createSelector(
  [selectAllConnections],
  connections => connections.filter(c => !isExpired(c.expiresAt)),
);

export const selectExpiringSoonConnections = createSelector(
  [selectActiveConnections],
  connections => connections.filter(c => isExpiringSoon(c.expiresAt)),
);

export const selectShareableConnections = createSelector(
  [selectActiveConnections],
  (connections): ShareableConnection[] =>
    connections
      .filter(c => !c.isExcluded)
      .map(c => ({
        profile: c.profile,
        syncedAt: c.syncedAt,
        expiresAt: c.expiresAt,
      })),
);

export const selectConnectionById = (id: string) =>
  createSelector([selectConnectionsState], connectionsState =>
    connectionsState.connections.byId[id],
  );

export const selectFoFsByConnectionId = (connectionId: string) =>
  createSelector([selectConnectionsState], connectionsState => {
    const fofIds =
      connectionsState.friendsOfFriends.byConnectionId[connectionId] || [];
    return fofIds
      .map(id => connectionsState.friendsOfFriends.byId[id])
      .filter(fof => fof && !isExpired(fof.expiresAt));
  });

export default connectionsSlice.reducer;

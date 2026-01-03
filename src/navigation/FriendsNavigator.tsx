import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {FriendsStackParamList} from './types';

import ConnectionsListScreen from '../features/connections/ConnectionsListScreen';
import ConnectionDetailScreen from '../features/connections/ConnectionDetailScreen';
import FoFProfileScreen from '../features/connections/FoFProfileScreen';

const Stack = createNativeStackNavigator<FriendsStackParamList>();

export default function FriendsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}>
      <Stack.Screen
        name="ConnectionsList"
        component={ConnectionsListScreen}
        options={{title: 'Friends'}}
      />
      <Stack.Screen
        name="ConnectionDetail"
        component={ConnectionDetailScreen}
        options={{title: 'Connection'}}
      />
      <Stack.Screen
        name="FoFProfile"
        component={FoFProfileScreen}
        options={{title: 'Friend of Friend'}}
      />
    </Stack.Navigator>
  );
}

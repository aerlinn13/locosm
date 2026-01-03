import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SettingsStackParamList} from './types';

import SettingsScreen from '../features/settings/SettingsScreen';
import EditProfileScreen from '../features/profile/EditProfileScreen';
import SocialHandlesScreen from '../features/settings/SocialHandlesScreen';
import ExcludedConnectionsScreen from '../features/settings/ExcludedConnectionsScreen';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export default function SettingsNavigator() {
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
        name="SettingsMain"
        component={SettingsScreen}
        options={{title: 'Settings'}}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{title: 'Edit Profile'}}
      />
      <Stack.Screen
        name="SocialHandles"
        component={SocialHandlesScreen}
        options={{title: 'Social Handles'}}
      />
      <Stack.Screen
        name="ExcludedConnections"
        component={ExcludedConnectionsScreen}
        options={{title: 'Excluded Connections'}}
      />
    </Stack.Navigator>
  );
}

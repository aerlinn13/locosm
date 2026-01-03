import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {VenuesStackParamList} from './types';

import VenuesListScreen from '../features/venues/VenuesListScreen';
import VenueDetailScreen from '../features/venues/VenueDetailScreen';
import RegularProfileScreen from '../features/venues/RegularProfileScreen';
import VenueModeScreen from '../features/venues/VenueModeScreen';

const Stack = createNativeStackNavigator<VenuesStackParamList>();

export default function VenuesNavigator() {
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
        name="VenuesList"
        component={VenuesListScreen}
        options={{title: 'Venues'}}
      />
      <Stack.Screen
        name="VenueDetail"
        component={VenueDetailScreen}
        options={{title: 'Venue'}}
      />
      <Stack.Screen
        name="RegularProfile"
        component={RegularProfileScreen}
        options={{title: 'Regular'}}
      />
      <Stack.Screen
        name="VenueMode"
        component={VenueModeScreen}
        options={{title: 'Venue Mode'}}
      />
    </Stack.Navigator>
  );
}

import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Text, View, StyleSheet} from 'react-native';
import {MainTabParamList} from './types';

import FriendsNavigator from './FriendsNavigator';
import VenuesNavigator from './VenuesNavigator';
import SyncScreen from '../features/sync/SyncScreen';
import SettingsNavigator from './SettingsNavigator';

const Tab = createBottomTabNavigator<MainTabParamList>();

interface TabIconProps {
  focused: boolean;
  label: string;
  icon: string;
}

function TabIcon({focused, label, icon}: TabIconProps) {
  return (
    <View style={styles.tabIconContainer}>
      <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
        {icon}
      </Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
        {label}
      </Text>
    </View>
  );
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}>
      <Tab.Screen
        name="FriendsTab"
        component={FriendsNavigator}
        options={{
          tabBarIcon: ({focused}) => (
            <TabIcon focused={focused} label="Friends" icon="👥" />
          ),
        }}
      />
      <Tab.Screen
        name="VenuesTab"
        component={VenuesNavigator}
        options={{
          tabBarIcon: ({focused}) => (
            <TabIcon focused={focused} label="Venues" icon="📍" />
          ),
        }}
      />
      <Tab.Screen
        name="SyncTab"
        component={SyncScreen}
        options={{
          tabBarIcon: ({focused}) => (
            <TabIcon focused={focused} label="Sync" icon="🔄" />
          ),
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsNavigator}
        options={{
          tabBarIcon: ({focused}) => (
            <TabIcon focused={focused} label="Settings" icon="⚙️" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    height: 80,
    paddingTop: 8,
    paddingBottom: 20,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIcon: {
    fontSize: 24,
    opacity: 0.5,
  },
  tabIconFocused: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 2,
    color: '#666',
  },
  tabLabelFocused: {
    color: '#007AFF',
    fontWeight: '600',
  },
});

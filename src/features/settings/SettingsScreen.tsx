import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Switch,
  Alert,
} from 'react-native';
import {SettingsStackScreenProps} from '../../navigation/types';
import {useAppSelector, useAppDispatch} from '../../app/hooks';
import {useTheme, ThemeMode} from '../../contexts/ThemeContext';
import {setAutoShareNewConnections, clearProfile} from '../profile/profileSlice';
import {clearAllConnections} from '../connections/connectionsSlice';
import {clearAllVenues} from '../venues/venuesSlice';
import {seedMockData} from '../../dev/seedMockData';
import {LoadingOverlay} from '../../components';

type Props = SettingsStackScreenProps<'SettingsMain'>;

const __DEV__ = true; // Set to false in production builds

const themeLabels: Record<ThemeMode, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export default function SettingsScreen({navigation}: Props) {
  const dispatch = useAppDispatch();
  const {theme, themeMode, setThemeMode, isDark} = useTheme();
  const profile = useAppSelector(state => state.profile.data);
  const connections = useAppSelector(state => state.connections.connections.allIds);
  const venueCheckins = useAppSelector(state => state.venues.checkins.allIds);
  const fofCount = useAppSelector(
    state => Object.keys(state.connections.friendsOfFriends.byId).length,
  );

  const [isSeeding, setIsSeeding] = useState(false);

  if (!profile) {
    return null;
  }

  const handleToggleAutoShare = useCallback((value: boolean) => {
    dispatch(setAutoShareNewConnections(value));
  }, [dispatch]);

  const handleThemeChange = useCallback(() => {
    const modes: ThemeMode[] = ['system', 'light', 'dark'];
    const currentIndex = modes.indexOf(themeMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setThemeMode(modes[nextIndex]);
  }, [themeMode, setThemeMode]);

  const handleClearData = useCallback(() => {
    Alert.alert(
      'Clear All Data',
      'This will delete your profile and all synced data. This action cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            dispatch(clearAllConnections());
            dispatch(clearAllVenues());
            dispatch(clearProfile());
          },
        },
      ],
    );
  }, [dispatch]);

  const handleSeedMockData = useCallback(async () => {
    setIsSeeding(true);
    try {
      const result = await seedMockData(dispatch);
      Alert.alert(
        'Mock Data Added',
        `Added:\n- ${result.connections} connections\n- ${result.fofs} friends of friends\n- ${result.venues} venues\n- ${result.regulars} regulars`,
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to seed mock data');
    } finally {
      setIsSeeding(false);
    }
  }, [dispatch]);

  const handleClearSyncedData = useCallback(() => {
    Alert.alert(
      'Clear Synced Data',
      'This will clear all connections, venues, and friends of friends. Your profile will be kept.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            dispatch(clearAllConnections());
            dispatch(clearAllVenues());
          },
        },
      ],
    );
  }, [dispatch]);

  const rowStyle = [styles.row, {backgroundColor: theme.colors.card}];

  return (
    <SafeAreaView
      style={[styles.container, {backgroundColor: theme.colors.surface}]}
      accessibilityRole="none"
      accessibilityLabel="Settings screen">
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text
            style={[styles.sectionTitle, {color: theme.colors.textSecondary}]}
            accessibilityRole="header">
            Profile
          </Text>

          <TouchableOpacity
            style={rowStyle}
            onPress={() => navigation.navigate('EditProfile')}
            accessibilityRole="button"
            accessibilityLabel={`Edit profile, current name: ${profile.displayName}`}
            accessibilityHint="Double tap to edit your profile">
            <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
              Edit Profile
            </Text>
            <View style={styles.rowRight}>
              <Text style={[styles.rowValue, {color: theme.colors.textSecondary}]}>
                {profile.displayName}
              </Text>
              <Text style={[styles.arrow, {color: theme.colors.textTertiary}]}>›</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={rowStyle}
            onPress={() => navigation.navigate('SocialHandles')}
            accessibilityRole="button"
            accessibilityLabel={`Social handles, ${profile.socialHandles.length} configured`}
            accessibilityHint="Double tap to manage your social handles">
            <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
              Social Handles
            </Text>
            <View style={styles.rowRight}>
              <Text style={[styles.rowValue, {color: theme.colors.textSecondary}]}>
                {profile.socialHandles.length} handle
                {profile.socialHandles.length !== 1 ? 's' : ''}
              </Text>
              <Text style={[styles.arrow, {color: theme.colors.textTertiary}]}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text
            style={[styles.sectionTitle, {color: theme.colors.textSecondary}]}
            accessibilityRole="header">
            Appearance
          </Text>

          <TouchableOpacity
            style={rowStyle}
            onPress={handleThemeChange}
            accessibilityRole="button"
            accessibilityLabel={`Theme: ${themeLabels[themeMode]}`}
            accessibilityHint="Double tap to cycle through theme options">
            <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
              Theme
            </Text>
            <View style={styles.rowRight}>
              <Text style={[styles.rowValue, {color: theme.colors.textSecondary}]}>
                {themeLabels[themeMode]}
              </Text>
              <Text style={[styles.arrow, {color: theme.colors.textTertiary}]}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text
            style={[styles.sectionTitle, {color: theme.colors.textSecondary}]}
            accessibilityRole="header">
            Privacy
          </Text>

          <View style={rowStyle}>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
                Auto-share new connections
              </Text>
              <Text style={[styles.rowHint, {color: theme.colors.textSecondary}]}>
                When enabled, new syncs are shared by default
              </Text>
            </View>
            <Switch
              value={profile.settings.autoShareNewConnections}
              onValueChange={handleToggleAutoShare}
              trackColor={{false: theme.colors.border, true: theme.colors.primary}}
              accessibilityLabel="Auto-share new connections"
              accessibilityRole="switch"
              accessibilityState={{checked: profile.settings.autoShareNewConnections}}
            />
          </View>

          <TouchableOpacity
            style={rowStyle}
            onPress={() => navigation.navigate('ExcludedConnections')}
            accessibilityRole="button"
            accessibilityLabel="Excluded connections"
            accessibilityHint="Double tap to manage connections excluded from sharing">
            <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
              Excluded Connections
            </Text>
            <View style={styles.rowRight}>
              <Text style={[styles.rowValue, {color: theme.colors.textSecondary}]}>
                {connections.length > 0 ? 'Manage' : 'None'}
              </Text>
              <Text style={[styles.arrow, {color: theme.colors.textTertiary}]}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text
            style={[styles.sectionTitle, {color: theme.colors.textSecondary}]}
            accessibilityRole="header">
            Data
          </Text>

          <View
            style={rowStyle}
            accessibilityLabel={`${connections.length} connections`}>
            <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
              Connections
            </Text>
            <Text style={[styles.rowValue, {color: theme.colors.textSecondary}]}>
              {connections.length}
            </Text>
          </View>

          <View
            style={rowStyle}
            accessibilityLabel={`${fofCount} friends of friends`}>
            <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
              Friends of Friends
            </Text>
            <Text style={[styles.rowValue, {color: theme.colors.textSecondary}]}>
              {fofCount}
            </Text>
          </View>

          <View
            style={rowStyle}
            accessibilityLabel={`${venueCheckins.length} venue check-ins`}>
            <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
              Venue Check-ins
            </Text>
            <Text style={[styles.rowValue, {color: theme.colors.textSecondary}]}>
              {venueCheckins.length}
            </Text>
          </View>

          <View
            style={rowStyle}
            accessibilityLabel="Data expires after 100 days">
            <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
              Data expires after
            </Text>
            <Text style={[styles.rowValue, {color: theme.colors.textSecondary}]}>
              100 days
            </Text>
          </View>
        </View>

        {__DEV__ && (
          <View style={styles.section}>
            <Text
              style={[styles.sectionTitle, {color: theme.colors.textSecondary}]}
              accessibilityRole="header">
              Developer Tools
            </Text>

            <TouchableOpacity
              style={rowStyle}
              onPress={handleSeedMockData}
              accessibilityRole="button"
              accessibilityLabel="Seed mock data"
              accessibilityHint="Double tap to add sample data for testing">
              <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
                Seed Mock Data
              </Text>
              <Text style={[styles.devButtonText, {color: theme.colors.primary}]}>
                Add
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={rowStyle}
              onPress={handleClearSyncedData}
              accessibilityRole="button"
              accessibilityLabel="Clear synced data"
              accessibilityHint="Double tap to remove all synced data while keeping your profile">
              <Text style={[styles.rowLabel, {color: theme.colors.text}]}>
                Clear Synced Data
              </Text>
              <Text style={[styles.devButtonText, {color: theme.colors.warning}]}>
                Clear
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.section}>
          <Text
            style={[styles.sectionTitle, {color: theme.colors.textSecondary}]}
            accessibilityRole="header">
            Danger Zone
          </Text>

          <TouchableOpacity
            style={[rowStyle, styles.dangerRow]}
            onPress={handleClearData}
            accessibilityRole="button"
            accessibilityLabel="Clear all data and reset"
            accessibilityHint="Double tap to delete all data. This cannot be undone.">
            <Text style={[styles.dangerText, {color: theme.colors.error}]}>
              Clear All Data & Reset
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.about}>
          <Text style={[styles.aboutTitle, {color: theme.colors.primary}]}>
            Locosm
          </Text>
          <Text style={[styles.aboutVersion, {color: theme.colors.textSecondary}]}>
            Version 1.0.0
          </Text>
          <Text style={[styles.aboutText, {color: theme.colors.textTertiary}]}>
            Offline-first social discovery app
          </Text>
        </View>
      </ScrollView>

      <LoadingOverlay visible={isSeeding} message="Seeding mock data..." />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 1,
  },
  rowContent: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 16,
  },
  rowHint: {
    fontSize: 13,
    marginTop: 4,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowValue: {
    fontSize: 15,
  },
  arrow: {
    fontSize: 18,
  },
  devButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  dangerRow: {
    justifyContent: 'center',
  },
  dangerText: {
    fontSize: 16,
    fontWeight: '500',
  },
  about: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  aboutTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  aboutVersion: {
    fontSize: 14,
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 13,
  },
});

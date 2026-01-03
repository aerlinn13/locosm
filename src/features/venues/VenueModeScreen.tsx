import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import {VenuesStackScreenProps} from '../../navigation/types';
import {useAppSelector} from '../../app/hooks';

type Props = VenuesStackScreenProps<'VenueMode'>;

export default function VenueModeScreen({}: Props) {
  const profile = useAppSelector(state => state.profile.data);
  const regulars = useAppSelector(state => {
    if (!profile) return [];
    const allRegulars = state.venues.regulars.byVenueId[profile.id] || [];
    return allRegulars.filter(r => r.expiresAt > Date.now());
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todaysCheckins = regulars.filter(r => r.checkedInAt >= today.getTime());

  if (!profile || profile.type !== 'venue') {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Venue mode not available</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.readyBadge}>
            <Text style={styles.readyText}>Ready to Sync</Text>
          </View>
          <Text style={styles.venueName}>{profile.displayName}</Text>
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{todaysCheckins.length}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{regulars.length}</Text>
            <Text style={styles.statLabel}>Total Regulars</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How it works</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoStep}>1</Text>
            <Text style={styles.infoText}>
              Customers sync with your device via Bluetooth
            </Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoStep}>2</Text>
            <Text style={styles.infoText}>
              They appear in your regulars list (you only see their profile)
            </Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoStep}>3</Text>
            <Text style={styles.infoText}>
              Other customers can discover your regulars when they sync
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Visibility Window</Text>
            <Text style={styles.settingValue}>
              {profile.settings.venueVisibilityDays || 30} days
            </Text>
          </View>
          <Text style={styles.settingHint}>
            Regulars are visible to other customers for this many days after
            their check-in
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  readyBadge: {
    backgroundColor: '#34C759',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  readyText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  venueName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  infoStep: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#007AFF',
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 28,
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 15,
    color: '#333',
  },
  settingValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
  },
  settingHint: {
    fontSize: 13,
    color: '#666',
    marginTop: 8,
  },
  errorText: {
    fontSize: 17,
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
  },
});

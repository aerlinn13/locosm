import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {VenuesStackScreenProps} from '../../navigation/types';
import {useAppSelector} from '../../app/hooks';
import {selectActiveVenueCheckins} from './venuesSlice';
import {VenueCheckin} from '../../types';
import VenueCard from './components/VenueCard';
import EmptyState from '../../components/EmptyState';

type Props = VenuesStackScreenProps<'VenuesList'>;

export default function VenuesListScreen({navigation}: Props) {
  const profile = useAppSelector(state => state.profile.data);
  const checkins = useAppSelector(selectActiveVenueCheckins);

  const isVenue = profile?.type === 'venue';

  const handleVenuePress = (checkin: VenueCheckin) => {
    navigation.navigate('VenueDetail', {venueId: checkin.id});
  };

  if (isVenue) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.venueMode}>
          <Text style={styles.venueModeIcon}>🏪</Text>
          <Text style={styles.venueModeTitle}>Venue Mode</Text>
          <Text style={styles.venueModeText}>
            As a venue, you help customers discover each other.
          </Text>
          <TouchableOpacity
            style={styles.venueModeButton}
            onPress={() => navigation.navigate('VenueMode')}>
            <Text style={styles.venueModeButtonText}>Open Venue Dashboard</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (checkins.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState
          icon="📍"
          title="No Venue Check-ins"
          message="Sync with venues to see their regulars and join their community"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={checkins.sort((a, b) => b.syncedAt - a.syncedAt)}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <VenueCard checkin={item} onPress={() => handleVenuePress(item)} />
        )}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  list: {
    padding: 16,
  },
  venueMode: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  venueModeIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  venueModeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  venueModeText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  venueModeButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  venueModeButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});

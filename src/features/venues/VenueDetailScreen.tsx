import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Linking,
  Alert,
} from 'react-native';
import {VenuesStackScreenProps} from '../../navigation/types';
import {useAppSelector} from '../../app/hooks';
import {selectVenueCheckinById, selectVenueRegulars} from './venuesSlice';
import {formatTimeAgo} from '../../utils/date';
import {getSocialUrl, formatHandle, SOCIAL_PLATFORMS} from '../../constants/social';
import RegularCard from './components/RegularCard';

type Props = VenuesStackScreenProps<'VenueDetail'>;

export default function VenueDetailScreen({navigation, route}: Props) {
  const {venueId} = route.params;
  const checkin = useAppSelector(selectVenueCheckinById(venueId));
  const regulars = useAppSelector(selectVenueRegulars(checkin?.venueProfile.id || ''));

  if (!checkin) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Venue not found</Text>
      </SafeAreaView>
    );
  }

  const {venueProfile} = checkin;

  const handleSocialPress = (platform: string, handle: string) => {
    const url = getSocialUrl(platform, handle);
    if (url) {
      Linking.openURL(url).catch(() => {
        Alert.alert('Error', 'Could not open link');
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {venueProfile.displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{venueProfile.displayName}</Text>
          <Text style={styles.syncDate}>
            Checked in {formatTimeAgo(checkin.syncedAt)}
          </Text>
          <View style={styles.venueBadge}>
            <Text style={styles.venueText}>Venue</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact</Text>
          {venueProfile.socialHandles.map((handle, index) => (
            <TouchableOpacity
              key={index}
              style={styles.socialRow}
              onPress={() => handleSocialPress(handle.platform, handle.handle)}>
              <View style={styles.socialInfo}>
                <Text style={styles.platform}>
                  {SOCIAL_PLATFORMS[handle.platform]?.name || handle.platform}
                </Text>
                <Text style={styles.handle}>
                  {formatHandle(handle.platform, handle.handle)}
                </Text>
              </View>
              <Text style={styles.openLink}>Open</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Regulars ({regulars.length})
          </Text>
          {regulars.length === 0 ? (
            <Text style={styles.emptyText}>
              No regulars yet. Check back after more people visit.
            </Text>
          ) : (
            regulars.map(regular => (
              <RegularCard
                key={regular.id}
                regular={regular}
                onPress={() =>
                  navigation.navigate('RegularProfile', {
                    regularId: regular.id,
                    venueId: checkin.venueProfile.id,
                  })
                }
              />
            ))
          )}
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
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#FF9500',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '600',
    color: '#fff',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  syncDate: {
    fontSize: 15,
    color: '#666',
    marginBottom: 8,
  },
  venueBadge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  venueText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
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
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  socialInfo: {
    flex: 1,
  },
  platform: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  handle: {
    fontSize: 17,
    fontWeight: '500',
    color: '#000',
  },
  openLink: {
    fontSize: 15,
    color: '#007AFF',
    fontWeight: '500',
  },
  emptyText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 24,
  },
  errorText: {
    fontSize: 17,
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
  },
});

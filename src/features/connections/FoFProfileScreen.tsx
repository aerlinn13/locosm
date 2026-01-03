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
import {FriendsStackScreenProps} from '../../navigation/types';
import {useAppSelector} from '../../app/hooks';
import {selectConnectionById} from './connectionsSlice';
import {formatTimeAgo} from '../../utils/date';
import {getSocialUrl, formatHandle, SOCIAL_PLATFORMS} from '../../constants/social';

type Props = FriendsStackScreenProps<'FoFProfile'>;

export default function FoFProfileScreen({route}: Props) {
  const {fofId, connectionId} = route.params;
  const connection = useAppSelector(selectConnectionById(connectionId));

  // Find FoF from store
  const fof = useAppSelector(state => {
    const fofIds = state.connections.friendsOfFriends.byConnectionId[connectionId] || [];
    return fofIds
      .map(id => state.connections.friendsOfFriends.byId[id])
      .find(f => f?.id === fofId);
  });

  if (!fof || !connection) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Profile not found</Text>
      </SafeAreaView>
    );
  }

  const {profile} = fof;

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
              {profile.displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{profile.displayName}</Text>
          <Text style={styles.mutualText}>
            Via {connection.profile.displayName}
          </Text>
          <Text style={styles.syncDate}>
            They synced {formatTimeAgo(fof.originalSyncedAt)}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Social Handles</Text>
          {profile.socialHandles.map((handle, index) => (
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

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Second-Degree Contact</Text>
          <Text style={styles.infoText}>
            This is a friend of {connection.profile.displayName}. You haven't
            synced directly with them, but their profile was shared with you.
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
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#34C759',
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
  mutualText: {
    fontSize: 15,
    color: '#007AFF',
    marginBottom: 4,
  },
  syncDate: {
    fontSize: 15,
    color: '#666',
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
  infoBox: {
    backgroundColor: '#f0f7ff',
    padding: 16,
    borderRadius: 12,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  errorText: {
    fontSize: 17,
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
  },
});

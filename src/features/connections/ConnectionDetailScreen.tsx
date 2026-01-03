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
import {useAppSelector, useAppDispatch} from '../../app/hooks';
import {selectConnectionById, selectFoFsByConnectionId, setExcluded} from './connectionsSlice';
import {formatTimeAgo, daysUntilExpiry, isExpiringSoon} from '../../utils/date';
import {getSocialUrl, formatHandle, SOCIAL_PLATFORMS} from '../../constants/social';
import FoFCard from './components/FoFCard';
import ExpirationBadge from '../../components/ExpirationBadge';

type Props = FriendsStackScreenProps<'ConnectionDetail'>;

export default function ConnectionDetailScreen({navigation, route}: Props) {
  const {connectionId} = route.params;
  const dispatch = useAppDispatch();
  const connection = useAppSelector(selectConnectionById(connectionId));
  const friendsOfFriends = useAppSelector(selectFoFsByConnectionId(connectionId));

  if (!connection) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Connection not found</Text>
      </SafeAreaView>
    );
  }

  const {profile} = connection;
  const daysLeft = daysUntilExpiry(connection.expiresAt);

  const handleSocialPress = (platform: string, handle: string) => {
    const url = getSocialUrl(platform, handle);
    if (url) {
      Linking.openURL(url).catch(() => {
        Alert.alert('Error', 'Could not open link');
      });
    }
  };

  const handleToggleExclude = () => {
    const newExcluded = !connection.isExcluded;
    Alert.alert(
      newExcluded ? 'Exclude Connection' : 'Include Connection',
      newExcluded
        ? 'This person will be hidden when you sync with others.'
        : 'This person will be shared when you sync with others.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: newExcluded ? 'Exclude' : 'Include',
          onPress: () => dispatch(setExcluded({id: connectionId, excluded: newExcluded})),
        },
      ],
    );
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
          <Text style={styles.syncDate}>
            Synced {formatTimeAgo(connection.syncedAt)}
          </Text>
          {isExpiringSoon(connection.expiresAt) && (
            <ExpirationBadge daysLeft={daysLeft} />
          )}
          {connection.isExcluded && (
            <View style={styles.excludedBadge}>
              <Text style={styles.excludedText}>Excluded</Text>
            </View>
          )}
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

        {friendsOfFriends.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Friends of {profile.displayName} ({friendsOfFriends.length})
            </Text>
            {friendsOfFriends.map(fof => (
              <FoFCard
                key={fof.id}
                fof={fof}
                onPress={() =>
                  navigation.navigate('FoFProfile', {
                    fofId: fof.id,
                    connectionId,
                  })
                }
              />
            ))}
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, connection.isExcluded && styles.includeButton]}
            onPress={handleToggleExclude}>
            <Text style={[styles.actionText, connection.isExcluded && styles.includeText]}>
              {connection.isExcluded ? 'Include in Syncs' : 'Exclude from Syncs'}
            </Text>
          </TouchableOpacity>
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
    backgroundColor: '#007AFF',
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
  excludedBadge: {
    backgroundColor: '#ff3b30',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  excludedText: {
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
  actions: {
    marginTop: 16,
  },
  actionButton: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  includeButton: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ff3b30',
  },
  includeText: {
    color: '#fff',
  },
  errorText: {
    fontSize: 17,
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
  },
});

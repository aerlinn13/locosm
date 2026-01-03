import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {FriendOfFriend} from '../../../types';
import {formatTimeAgo} from '../../../utils/date';

interface Props {
  fof: FriendOfFriend;
  onPress: () => void;
}

export default function FoFCard({fof, onPress}: Props) {
  const {profile} = fof;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {profile.displayName.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.name}>{profile.displayName}</Text>
        <Text style={styles.syncDate}>
          Added {formatTimeAgo(fof.receivedAt)}
        </Text>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#34C759',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  syncDate: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  arrow: {
    fontSize: 18,
    color: '#999',
  },
});

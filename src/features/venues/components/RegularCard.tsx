import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {VenueRegular} from '../../../types';
import {formatTimeAgo} from '../../../utils/date';

interface Props {
  regular: VenueRegular;
  onPress: () => void;
}

export default function RegularCard({regular, onPress}: Props) {
  const {profile} = regular;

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
          Checked in {formatTimeAgo(regular.checkedInAt)}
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
    backgroundColor: '#FF9500',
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

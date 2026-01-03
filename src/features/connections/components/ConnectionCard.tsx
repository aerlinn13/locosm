import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {Connection} from '../../../types';
import {formatTimeAgo, daysUntilExpiry, isExpiringSoon} from '../../../utils/date';

interface Props {
  connection: Connection;
  onPress: () => void;
}

export default function ConnectionCard({connection, onPress}: Props) {
  const {profile} = connection;
  const daysLeft = daysUntilExpiry(connection.expiresAt);
  const expiringSoon = isExpiringSoon(connection.expiresAt);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {profile.displayName.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, connection.isExcluded && styles.nameExcluded]}>
            {profile.displayName}
          </Text>
          {connection.isExcluded && (
            <View style={styles.excludedBadge}>
              <Text style={styles.excludedText}>Excluded</Text>
            </View>
          )}
        </View>
        <Text style={styles.syncDate}>
          Synced {formatTimeAgo(connection.syncedAt)}
        </Text>
      </View>

      <View style={styles.right}>
        {expiringSoon && (
          <View style={styles.expiryBadge}>
            <Text style={styles.expiryText}>{daysLeft}d</Text>
          </View>
        )}
        <Text style={styles.arrow}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  nameExcluded: {
    color: '#999',
  },
  excludedBadge: {
    backgroundColor: '#ff3b30',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  excludedText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  syncDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expiryBadge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  expiryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  arrow: {
    fontSize: 20,
    color: '#999',
  },
});

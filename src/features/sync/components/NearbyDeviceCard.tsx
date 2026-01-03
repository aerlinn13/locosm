import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {NearbyDevice} from '../../../types';

interface Props {
  device: NearbyDevice;
  onPress: () => void;
}

export default function NearbyDeviceCard({device, onPress}: Props) {
  const signalStrength = device.rssi > -60 ? 'Strong' : device.rssi > -80 ? 'Medium' : 'Weak';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {device.type === 'individual' ? '👤' : '🏪'}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.name}>{device.name}</Text>
        <Text style={styles.type}>
          {device.type === 'individual' ? 'Individual' : 'Venue'}
        </Text>
      </View>

      <View style={styles.signal}>
        <Text style={styles.signalText}>{signalStrength}</Text>
        <View style={styles.signalBars}>
          <View style={[styles.bar, device.rssi > -80 && styles.barActive]} />
          <View style={[styles.bar, device.rssi > -70 && styles.barActive]} />
          <View style={[styles.bar, device.rssi > -60 && styles.barActive]} />
        </View>
      </View>

      <TouchableOpacity style={styles.syncButton}>
        <Text style={styles.syncText}>Sync</Text>
      </TouchableOpacity>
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
    backgroundColor: '#f0f7ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 24,
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  type: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  signal: {
    alignItems: 'center',
    marginRight: 12,
  },
  signalText: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
  },
  signalBars: {
    flexDirection: 'row',
    gap: 2,
  },
  bar: {
    width: 4,
    height: 12,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
  },
  barActive: {
    backgroundColor: '#34C759',
  },
  syncButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  syncText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';

interface Props {
  visible: boolean;
  deviceName: string;
  deviceType: 'individual' | 'venue';
  onAccept: () => void;
  onReject: () => void;
}

export default function SyncRequestModal({
  visible,
  deviceName,
  deviceType,
  onAccept,
  onReject,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onReject}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>
              {deviceType === 'individual' ? '👤' : '🏪'}
            </Text>
          </View>

          <Text style={styles.title}>Sync Request</Text>
          <Text style={styles.message}>
            <Text style={styles.deviceName}>{deviceName}</Text>
            {' '}wants to sync with you
          </Text>

          <View style={styles.info}>
            <Text style={styles.infoText}>
              {deviceType === 'individual'
                ? 'You will exchange profiles and connection lists.'
                : 'You will share your profile with this venue.'}
            </Text>
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.rejectButton]}
              onPress={onReject}>
              <Text style={styles.rejectText}>Decline</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.acceptButton]}
              onPress={onAccept}>
              <Text style={styles.acceptText}>Accept</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f7ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  deviceName: {
    fontWeight: '600',
    color: '#000',
  },
  info: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    width: '100%',
    marginBottom: 24,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  rejectButton: {
    backgroundColor: '#f8f9fa',
  },
  acceptButton: {
    backgroundColor: '#007AFF',
  },
  rejectText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  acceptText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

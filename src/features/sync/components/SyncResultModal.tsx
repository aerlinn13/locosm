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
  success: boolean;
  itemsReceived: number;
  onClose: () => void;
}

export default function SyncResultModal({
  visible,
  success,
  itemsReceived,
  onClose,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View
            style={[
              styles.iconContainer,
              success ? styles.successIcon : styles.errorIcon,
            ]}>
            <Text style={styles.icon}>{success ? '✓' : '✗'}</Text>
          </View>

          <Text style={styles.title}>
            {success ? 'Sync Complete!' : 'Sync Failed'}
          </Text>

          <Text style={styles.message}>
            {success
              ? `Successfully exchanged data. ${itemsReceived > 0 ? `Received ${itemsReceived} new contact${itemsReceived > 1 ? 's' : ''}.` : 'No new contacts received.'}`
              : 'Something went wrong. Please try again.'}
          </Text>

          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Done</Text>
          </TouchableOpacity>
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
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successIcon: {
    backgroundColor: '#34C759',
  },
  errorIcon: {
    backgroundColor: '#ff3b30',
  },
  icon: {
    fontSize: 40,
    color: '#fff',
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
    marginBottom: 24,
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 48,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

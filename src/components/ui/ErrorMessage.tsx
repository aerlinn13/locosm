import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ViewStyle} from 'react-native';

type ErrorSeverity = 'error' | 'warning' | 'info';

interface ErrorMessageProps {
  message: string;
  severity?: ErrorSeverity;
  onRetry?: () => void;
  onDismiss?: () => void;
  style?: ViewStyle;
}

const severityConfig = {
  error: {
    backgroundColor: '#fff0f0',
    borderColor: '#ffcdd2',
    textColor: '#c62828',
    icon: '!',
  },
  warning: {
    backgroundColor: '#fff8e1',
    borderColor: '#ffe082',
    textColor: '#f57c00',
    icon: '!',
  },
  info: {
    backgroundColor: '#e3f2fd',
    borderColor: '#90caf9',
    textColor: '#1565c0',
    icon: 'i',
  },
};

export function ErrorMessage({
  message,
  severity = 'error',
  onRetry,
  onDismiss,
  style,
}: ErrorMessageProps) {
  const config = severityConfig[severity];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: config.backgroundColor,
          borderColor: config.borderColor,
        },
        style,
      ]}
      accessibilityRole="alert">
      <View style={[styles.iconContainer, {backgroundColor: config.textColor}]}>
        <Text style={styles.icon}>{config.icon}</Text>
      </View>
      <Text style={[styles.message, {color: config.textColor}]}>{message}</Text>
      <View style={styles.actions}>
        {onRetry && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel="Retry">
            <Text style={[styles.actionText, {color: config.textColor}]}>Retry</Text>
          </TouchableOpacity>
        )}
        {onDismiss && (
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel="Dismiss">
            <Text style={[styles.dismissText, {color: config.textColor}]}>×</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// User-friendly error message mapper
export function getErrorMessage(error: string | Error | unknown): string {
  const errorString = error instanceof Error ? error.message : String(error);

  const errorMap: Record<string, string> = {
    'Network request failed': 'Unable to connect. Please check your internet connection.',
    'BLE initialization failed': 'Bluetooth failed to start. Please restart the app.',
    'Bluetooth permissions required': 'Bluetooth permission is needed to sync with nearby users.',
    'Location permissions required': 'Location permission is needed to discover nearby users.',
    'Profile not initialized': 'Please complete your profile setup first.',
    'Profile not set up': 'Please complete your profile setup first.',
    'Connection failed': 'Unable to connect to the other device. Please try again.',
    'Connection timed out': 'The connection took too long. Please move closer and try again.',
    'Failed to send sync request': 'Unable to send sync request. Please try again.',
    'Failed to receive data': 'Data transfer was interrupted. Please try again.',
    'Sync was declined': 'The other user declined your sync request.',
    'Device not found': 'The selected device is no longer nearby.',
    'Checksum validation failed': 'Data was corrupted during transfer. Please try again.',
  };

  // Check for partial matches
  for (const [key, friendly] of Object.entries(errorMap)) {
    if (errorString.toLowerCase().includes(key.toLowerCase())) {
      return friendly;
    }
  }

  // Default fallback
  if (errorString.length > 100) {
    return 'Something went wrong. Please try again.';
  }

  return errorString;
}

// Inline error banner for forms
export function InlineError({message, style}: {message: string; style?: ViewStyle}) {
  return (
    <View style={[styles.inlineContainer, style]}>
      <Text style={styles.inlineText}>{message}</Text>
    </View>
  );
}

// Full-screen error state
export function FullScreenError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.fullScreen}>
      <View style={styles.fullScreenIcon}>
        <Text style={styles.fullScreenEmoji}>😕</Text>
      </View>
      <Text style={styles.fullScreenTitle}>Oops!</Text>
      <Text style={styles.fullScreenMessage}>{getErrorMessage(message)}</Text>
      {onRetry && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel="Try again">
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginVertical: 8,
  },
  iconContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  icon: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  message: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dismissButton: {
    padding: 4,
    marginLeft: 4,
  },
  dismissText: {
    fontSize: 20,
    fontWeight: '400',
  },
  inlineContainer: {
    paddingVertical: 4,
  },
  inlineText: {
    fontSize: 13,
    color: '#c62828',
  },
  fullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#fff',
  },
  fullScreenIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  fullScreenEmoji: {
    fontSize: 36,
  },
  fullScreenTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  fullScreenMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ErrorMessage;

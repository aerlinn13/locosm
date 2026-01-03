import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ViewStyle} from 'react-native';

interface EmptyStateProps {
  icon?: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  return (
    <View style={[styles.container, style]}>
      {icon && (
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
      )}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction && (
        <TouchableOpacity
          style={styles.button}
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// Pre-configured empty states for common scenarios
export function EmptyConnections({onSync}: {onSync?: () => void}) {
  return (
    <EmptyState
      icon="👋"
      title="No connections yet"
      message="Sync with nearby Locosm users to start building your network"
      actionLabel={onSync ? 'Start Syncing' : undefined}
      onAction={onSync}
    />
  );
}

export function EmptyFriendsOfFriends() {
  return (
    <EmptyState
      icon="🔗"
      title="No friends of friends"
      message="When you sync with someone, their connections become visible here"
    />
  );
}

export function EmptyVenues({onSync}: {onSync?: () => void}) {
  return (
    <EmptyState
      icon="🏪"
      title="No venues visited"
      message="Visit a venue and sync to see other regulars"
      actionLabel={onSync ? 'Find Venues' : undefined}
      onAction={onSync}
    />
  );
}

export function EmptyRegulars() {
  return (
    <EmptyState
      icon="👥"
      title="No regulars yet"
      message="When customers sync at your venue, they'll appear here"
    />
  );
}

export function EmptyNearby() {
  return (
    <EmptyState
      icon="📡"
      title="No one nearby"
      message="Make sure other users have their Sync screen open"
    />
  );
}

export function EmptySyncHistory({onSync}: {onSync?: () => void}) {
  return (
    <EmptyState
      icon="📋"
      title="No sync history"
      message="Your sync history will appear here after your first exchange"
      actionLabel={onSync ? 'Start First Sync' : undefined}
      onAction={onSync}
    />
  );
}

export function EmptySearchResults({query}: {query: string}) {
  return (
    <EmptyState
      icon="🔍"
      title="No results found"
      message={`No matches for "${query}". Try a different search term.`}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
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
    fontSize: 36,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EmptyState;

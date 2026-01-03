import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

interface Props {
  daysLeft: number;
}

export default function ExpirationBadge({daysLeft}: Props) {
  const isUrgent = daysLeft <= 3;
  const isWarning = daysLeft <= 7 && daysLeft > 3;

  return (
    <View
      style={[
        styles.badge,
        isUrgent && styles.urgent,
        isWarning && styles.warning,
      ]}>
      <Text style={[styles.text, isUrgent && styles.urgentText]}>
        {daysLeft === 0
          ? 'Expires today'
          : daysLeft === 1
            ? '1 day left'
            : `${daysLeft} days left`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  warning: {
    backgroundColor: '#FF9500',
  },
  urgent: {
    backgroundColor: '#ff3b30',
  },
  text: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  urgentText: {
    color: '#fff',
  },
});

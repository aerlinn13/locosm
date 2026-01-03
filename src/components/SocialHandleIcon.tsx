import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {SOCIAL_PLATFORMS} from '../constants/social';

interface Props {
  platform: string;
  size?: number;
}

export default function SocialHandleIcon({platform, size = 24}: Props) {
  const config = SOCIAL_PLATFORMS[platform.toLowerCase()];
  const backgroundColor = config?.color || '#666';
  const initial = platform.charAt(0).toUpperCase();

  return (
    <View
      style={[
        styles.container,
        {width: size, height: size, borderRadius: size / 2, backgroundColor},
      ]}>
      <Text style={[styles.text, {fontSize: size * 0.5}]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
    fontWeight: '600',
  },
});

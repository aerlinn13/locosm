import React, {useEffect, useRef} from 'react';
import {View, StyleSheet, Animated, ViewStyle} from 'react-native';

interface SkeletonLoaderProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function SkeletonLoader({
  width = '100%' as const,
  height = 20,
  borderRadius = 4,
  style,
}: SkeletonLoaderProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

interface SkeletonCardProps {
  lines?: number;
  showAvatar?: boolean;
  style?: ViewStyle;
}

export function SkeletonCard({lines = 2, showAvatar = true, style}: SkeletonCardProps) {
  return (
    <View style={[styles.card, style]}>
      {showAvatar && (
        <SkeletonLoader width={48} height={48} borderRadius={24} style={styles.avatar} />
      )}
      <View style={styles.content}>
        <SkeletonLoader width={'60%' as const} height={16} style={styles.line} />
        {Array.from({length: lines - 1}).map((_, i) => (
          <SkeletonLoader
            key={i}
            width={(i === lines - 2 ? '40%' : '80%') as `${number}%`}
            height={14}
            style={styles.line}
          />
        ))}
      </View>
    </View>
  );
}

interface SkeletonListProps {
  count?: number;
  showAvatar?: boolean;
}

export function SkeletonList({count = 5, showAvatar = true}: SkeletonListProps) {
  return (
    <View style={styles.list}>
      {Array.from({length: count}).map((_, i) => (
        <SkeletonCard key={i} showAvatar={showAvatar} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#e0e0e0',
  },
  card: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
  },
  avatar: {
    marginRight: 12,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  line: {
    marginBottom: 8,
  },
  list: {
    padding: 16,
  },
});

export default SkeletonLoader;

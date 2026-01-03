import React, {useEffect, useRef} from 'react';
import {
  Animated,
  FlatList,
  FlatListProps,
  RefreshControl,
  ViewStyle,
  ListRenderItemInfo,
} from 'react-native';

interface AnimatedListItemProps {
  index: number;
  children: React.ReactNode;
  style?: ViewStyle;
}

export function AnimatedListItem({index, children, style}: AnimatedListItemProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    const delay = index * 50; // Stagger animation

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, opacity, translateY]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{translateY}],
        },
      ]}>
      {children}
    </Animated.View>
  );
}

interface AnimatedFlatListProps<T> extends Omit<FlatListProps<T>, 'renderItem'> {
  renderItem: (info: ListRenderItemInfo<T>) => React.ReactElement;
  onRefresh?: () => void;
  refreshing?: boolean;
  refreshColor?: string;
}

export function AnimatedFlatList<T>({
  renderItem,
  onRefresh,
  refreshing = false,
  refreshColor = '#007AFF',
  ...props
}: AnimatedFlatListProps<T>) {
  const wrappedRenderItem = (info: ListRenderItemInfo<T>) => (
    <AnimatedListItem index={info.index}>
      {renderItem(info)}
    </AnimatedListItem>
  );

  return (
    <FlatList
      {...props}
      renderItem={wrappedRenderItem}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={refreshColor}
            colors={[refreshColor]}
          />
        ) : undefined
      }
    />
  );
}

// Fade in/out animation wrapper
interface FadeViewProps {
  visible: boolean;
  duration?: number;
  children: React.ReactNode;
  style?: ViewStyle;
}

export function FadeView({
  visible,
  duration = 200,
  children,
  style,
}: FadeViewProps) {
  const opacity = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration,
      useNativeDriver: true,
    }).start();
  }, [visible, duration, opacity]);

  // Note: We always render and rely on opacity for visibility
  // This ensures the animation runs correctly

  return (
    <Animated.View style={[style, {opacity}]}>
      {children}
    </Animated.View>
  );
}

// Slide in animation wrapper
interface SlideViewProps {
  visible: boolean;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  duration?: number;
  children: React.ReactNode;
  style?: ViewStyle;
}

export function SlideView({
  visible,
  direction = 'up',
  distance = 50,
  duration = 300,
  children,
  style,
}: SlideViewProps) {
  const animatedValue = useRef(new Animated.Value(visible ? 0 : 1)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: visible ? 0 : 1,
      duration,
      useNativeDriver: true,
    }).start();
  }, [visible, duration, animatedValue]);

  const getTransform = () => {
    switch (direction) {
      case 'up':
        return [{translateY: animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: [0, distance],
        })}];
      case 'down':
        return [{translateY: animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -distance],
        })}];
      case 'left':
        return [{translateX: animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: [0, distance],
        })}];
      case 'right':
        return [{translateX: animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -distance],
        })}];
    }
  };

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0],
          }),
          transform: getTransform(),
        },
      ]}>
      {children}
    </Animated.View>
  );
}

// Scale animation for buttons/cards
interface ScaleViewProps {
  onPress?: () => void;
  scaleTo?: number;
  children: React.ReactNode;
  style?: ViewStyle;
}

export function ScalePressable({
  onPress,
  scaleTo = 0.97,
  children,
  style,
}: ScaleViewProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: scaleTo,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View
      style={[style, {transform: [{scale}]}]}
      onTouchStart={handlePressIn}
      onTouchEnd={() => {
        handlePressOut();
        onPress?.();
      }}
      onTouchCancel={handlePressOut}>
      {children}
    </Animated.View>
  );
}

export default AnimatedFlatList;

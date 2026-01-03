import React, {useEffect, useRef} from 'react';
import {View, StyleSheet, Animated, ViewStyle} from 'react-native';

interface PulseAnimationProps {
  size?: number;
  color?: string;
  pulseColor?: string;
  children?: React.ReactNode;
  style?: ViewStyle;
  isActive?: boolean;
}

export function PulseAnimation({
  size = 120,
  color = '#007AFF',
  pulseColor,
  children,
  style,
  isActive = true,
}: PulseAnimationProps) {
  const scale1 = useRef(new Animated.Value(1)).current;
  const scale2 = useRef(new Animated.Value(1)).current;
  const scale3 = useRef(new Animated.Value(1)).current;
  const opacity1 = useRef(new Animated.Value(0.6)).current;
  const opacity2 = useRef(new Animated.Value(0.4)).current;
  const opacity3 = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    if (!isActive) {
      // Reset animations when not active
      scale1.setValue(1);
      scale2.setValue(1);
      scale3.setValue(1);
      opacity1.setValue(0);
      opacity2.setValue(0);
      opacity3.setValue(0);
      return;
    }

    const createPulse = (
      scaleAnim: Animated.Value,
      opacityAnim: Animated.Value,
      delay: number,
    ) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 2,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
              toValue: 0,
              duration: 2000,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
              toValue: 0.6,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ]),
      );
    };

    const animation1 = createPulse(scale1, opacity1, 0);
    const animation2 = createPulse(scale2, opacity2, 666);
    const animation3 = createPulse(scale3, opacity3, 1333);

    animation1.start();
    animation2.start();
    animation3.start();

    return () => {
      animation1.stop();
      animation2.stop();
      animation3.stop();
    };
  }, [isActive, scale1, scale2, scale3, opacity1, opacity2, opacity3]);

  const actualPulseColor = pulseColor || color;
  const pulseStyle = {
    position: 'absolute' as const,
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: actualPulseColor,
  };

  return (
    <View style={[styles.container, {width: size, height: size}, style]}>
      {isActive && (
        <>
          <Animated.View
            style={[
              pulseStyle,
              {
                transform: [{scale: scale1}],
                opacity: opacity1,
              },
            ]}
          />
          <Animated.View
            style={[
              pulseStyle,
              {
                transform: [{scale: scale2}],
                opacity: opacity2,
              },
            ]}
          />
          <Animated.View
            style={[
              pulseStyle,
              {
                transform: [{scale: scale3}],
                opacity: opacity3,
              },
            ]}
          />
        </>
      )}
      <View
        style={[
          styles.center,
          {
            width: size * 0.66,
            height: size * 0.66,
            borderRadius: (size * 0.66) / 2,
            backgroundColor: color,
          },
        ]}>
        {children}
      </View>
    </View>
  );
}

// Simple ripple effect for buttons
interface RippleButtonProps {
  onPress: () => void;
  children: React.ReactNode;
  style?: ViewStyle;
  rippleColor?: string;
}

export function RippleEffect({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = () => {
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Animated.View
      style={[style, {transform: [{scale}]}]}
      onTouchStart={animate}>
      {children}
    </Animated.View>
  );
}

// Connection status indicator with pulse
interface StatusPulseProps {
  status: 'active' | 'connecting' | 'idle';
  size?: number;
}

export function StatusPulse({status, size = 12}: StatusPulseProps) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === 'connecting') {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0.3,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      );
      animation.start();
      return () => animation.stop();
    } else {
      opacity.setValue(1);
    }
  }, [status, opacity]);

  const colors = {
    active: '#34c759',
    connecting: '#ff9500',
    idle: '#8e8e93',
  };

  return (
    <Animated.View
      style={[
        styles.statusDot,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors[status],
          opacity,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  statusDot: {
    marginRight: 6,
  },
});

export default PulseAnimation;

import React from 'react';
import { Pressable, PressableProps } from 'react-native';
import Animated, { useSharedValue, withTiming, useAnimatedStyle } from 'react-native-reanimated';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

export default function AnimatedPressable({ children, style, ...rest }: PressableProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressableBase
      onPressIn={(e) => {
        scale.value = withTiming(0.985, { duration: 140 });
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withTiming(1, { duration: 140 });
        rest.onPressOut?.(e);
      }}
      style={[style as any, animatedStyle]}
      android_ripple={{ color: 'rgba(184,138,240,0.16)' }}
      {...rest}
    >
      {children}
    </AnimatedPressableBase>
  );
} 
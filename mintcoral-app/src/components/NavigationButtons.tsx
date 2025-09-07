import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, withSpring } from 'react-native-reanimated';
import { useTheme } from '../styles/theme';

interface NavigationButtonsProps {
  canGoForward: boolean;
  canGoBack: boolean;
  onForward: () => void;
  onBack: () => void;
}

export default function NavigationButtons({ canGoForward, canGoBack, onForward, onBack }: NavigationButtonsProps) {
  const { theme } = useTheme();
  const forwardScale = useSharedValue(1);
  const backScale = useSharedValue(1);
  const containerTranslateY = useSharedValue(20);
  const containerOpacity = useSharedValue(0);

  React.useEffect(() => {
    containerTranslateY.value = withSpring(0, { damping: 14, stiffness: 120 });
    containerOpacity.value = withTiming(1, { duration: 300 });
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: containerTranslateY.value }],
    opacity: containerOpacity.value
  }));

  const forwardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: forwardScale.value }]
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ scale: backScale.value }]
  }));

  const handleForwardPress = () => {
    if (canGoForward) {
      forwardScale.value = withTiming(0.92, { duration: 140 }, () => {
        forwardScale.value = withTiming(1, { duration: 140 });
      });
      onForward();
    }
  };

  const handleBackPress = () => {
    if (canGoBack) {
      backScale.value = withTiming(0.92, { duration: 140 }, () => {
        backScale.value = withTiming(1, { duration: 140 });
      });
      onBack();
    }
  };

  return (
    <Animated.View style={[{
      position: 'absolute',
      bottom: 100,
      right: 16,
      flexDirection: 'row',
      gap: 12
    }, containerStyle]}>
      <Animated.View style={backStyle}>
        <TouchableOpacity
          onPress={handleBackPress}
          disabled={!canGoBack}
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: canGoBack ? theme.colors.secondary : '#E5E7EB',
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 6
          }}
        >
          <Text style={{ color: canGoBack ? '#fff' : '#9CA3AF', fontSize: 20, fontWeight: 'bold' }}>‹</Text>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View style={forwardStyle}>
        <TouchableOpacity
          onPress={handleForwardPress}
          disabled={!canGoForward}
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: canGoForward ? theme.colors.secondary : '#E5E7EB',
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 6
          }}
        >
          <Text style={{ color: canGoForward ? '#fff' : '#9CA3AF', fontSize: 20, fontWeight: 'bold' }}>›</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

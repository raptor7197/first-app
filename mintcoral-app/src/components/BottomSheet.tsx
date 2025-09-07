import React from 'react';
import { View, Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

export default function BottomSheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  const translateY = useSharedValue(400);
  React.useEffect(() => {
    translateY.value = visible ? withSpring(0, { damping: 14, stiffness: 120 }) : withTiming(400, { duration: 200 });
  }, [visible]);
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  if (!visible) return null;
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' }}>
      <Pressable style={{ flex: 1 }} onPress={onClose} />
      <Animated.View style={[{ backgroundColor: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16 }, sheetStyle]}>
        {children}
      </Animated.View>
    </View>
  );
}

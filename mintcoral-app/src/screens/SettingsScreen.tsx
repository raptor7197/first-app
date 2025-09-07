import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../styles/theme';
import AnimatedPressable from '../components/AnimatedPressable';
import NavigationButtons from '../components/NavigationButtons';
import { logout } from '../services/auth';

export default function SettingsScreen({ navigation }: any) {
  const { theme, toggle, mode } = useTheme();

  const canGoForward = false; // Last screen
  const canGoBack = true; // Can go back to profile

  const handleForward = () => {
    // No next screen
  };

  const handleBack = () => {
    navigation.navigate('Profile');
  };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: theme.colors.background }}>
      <View style={{ backgroundColor: '#fff', borderRadius: theme.radius, padding: 16, marginBottom: 12 }}>
        <Text style={{ fontWeight: '700', marginBottom: 8, color: theme.colors.text }}>Theme</Text>
        <AnimatedPressable onPress={toggle} style={{ padding: 12, backgroundColor: theme.colors.accent, borderRadius: theme.radius }}>
          <Text style={{ textAlign: 'center', fontWeight: '700' }}>Switch to {mode === 'dark' ? 'Light' : 'Dark'}</Text>
        </AnimatedPressable>
      </View>

      <View style={{ backgroundColor: '#fff', borderRadius: theme.radius, padding: 16, marginBottom: 12 }}>
        <Text style={{ fontWeight: '700', marginBottom: 8, color: theme.colors.text }}>Notifications</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text>Push notifications</Text>
          <View style={{ width: 50, height: 30, backgroundColor: theme.colors.secondary, borderRadius: 15 }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text>Email notifications</Text>
          <View style={{ width: 50, height: 30, backgroundColor: '#E5E7EB', borderRadius: 15 }} />
        </View>
      </View>

      <View style={{ backgroundColor: '#fff', borderRadius: theme.radius, padding: 16 }}>
        <Text style={{ fontWeight: '700', marginBottom: 8, color: theme.colors.text }}>Account</Text>
        <AnimatedPressable
          onPress={async () => { await logout(); navigation.reset({ index: 0, routes: [{ name: 'Auth' }] }); }}
          style={{ padding: 12, backgroundColor: '#E08272', borderRadius: theme.radius }}
        >
          <Text style={{ textAlign: 'center', fontWeight: '700', color: '#fff' }}>Logout</Text>
        </AnimatedPressable>
      </View>

      <NavigationButtons
        canGoForward={canGoForward}
        canGoBack={canGoBack}
        onForward={handleForward}
        onBack={handleBack}
      />
    </View>
  );
}

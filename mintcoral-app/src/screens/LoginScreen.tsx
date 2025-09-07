import React, { useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, Switch } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useTheme } from '../styles/theme';
import AnimatedPressable from '../components/AnimatedPressable';
import { login } from '../services/auth';

export default function LoginScreen({ navigation }: any) {
  const { theme } = useTheme();
  const [email, setEmail] = useState('demo@mintcoral.app');
  const [password, setPassword] = useState('password');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const focusShadow = 'rgba(184,138,240,0.12)';
  const shakeX = useSharedValue(0);
  const cardRef = useRef<View>(null);

  const cardStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shakeX.value }] }));

  const onSubmit = async () => {
    setError('');
    try {
      await login(email.trim(), password);
      navigation.replace('Workspace');
    } catch (e: any) {
      setError('Invalid credentials');
      shakeX.value = withSequence(
        withTiming(8, { duration: 50 }),
        withTiming(-8, { duration: 50 }),
        withTiming(6, { duration: 40 }),
        withTiming(-6, { duration: 40 }),
        withTiming(0, { duration: 50 })
      );
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <LinearGradient
        colors={["rgba(71,58,90,0.08)", "rgba(184,138,240,0.02)"]}
        start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
        style={{ height: 180 }}
      />
      <View style={{ padding: 16, marginTop: -40 }}>
        <Animated.View ref={cardRef} style={[styles.card, { backgroundColor: theme.colors.surface, borderRadius: theme.radius }, cardStyle]}>
          <Text style={[styles.title, { color: theme.colors.primary }]}>Welcome to MintCoral</Text>
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={[styles.input, { borderColor: 'transparent', backgroundColor: '#fff' }]}
            onFocus={(e) => {}}
          />
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={[styles.input, { borderColor: 'transparent', backgroundColor: '#fff' }]}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ color: theme.colors.text }}>Remember me</Text>
            <Switch value={remember} onValueChange={setRemember} thumbColor={remember ? theme.colors.secondary : '#ccc'} />
          </View>
          {!!error && <Text style={{ color: theme.colors.error, marginBottom: 12 }}>{error}</Text>}
          <AnimatedPressable onPress={onSubmit} style={{ backgroundColor: theme.colors.primary, padding: 14, borderRadius: theme.radius }}>
            <Text style={{ color: '#fff', textAlign: 'center', fontWeight: '700' }}>Continue</Text>
          </AnimatedPressable>
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, elevation: 3 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  input: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12
  }
}); 
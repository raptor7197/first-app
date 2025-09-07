import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export type User = { id: string; email: string; name?: string };

export async function login(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password });
  const { accessToken, refreshToken, user } = data;
  await AsyncStorage.setItem('accessToken', accessToken);
  await SecureStore.setItemAsync('refreshToken', refreshToken);
  return user as User;
}

export async function logout() {
  try {
    const refreshToken = await SecureStore.getItemAsync('refreshToken');
    if (refreshToken) {
      await api.post('/auth/logout', { refreshToken }).catch(() => {});
    }
  } finally {
    await AsyncStorage.removeItem('accessToken');
    await SecureStore.deleteItemAsync('refreshToken');
  }
}

export async function getAccessToken() {
  return AsyncStorage.getItem('accessToken');
} 
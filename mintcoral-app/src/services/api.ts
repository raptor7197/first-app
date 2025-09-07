import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// For Android emulator, use 10.0.2.2 instead of localhost
const API_URL = (Constants.expoConfig?.extra as any)?.API_URL || 'http://10.0.2.2:4000';

console.log('API_URL:', API_URL);

export const api = axios.create({ baseURL: API_URL, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken');
  if (token) {
    config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` };
  }
  console.log('Making request to:', config.url, 'with data:', config.data);
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<[(value: any) => void, (reason?: any) => void]> = [];

api.interceptors.response.use(
  (res) => {
    console.log('Response received:', res.status, res.data);
    return res;
  },
  async (error) => {
    console.log('API Error:', error.response?.status, error.response?.data, error.message);
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push([resolve, reject]);
        })
          .then(() => api(original))
          .catch(Promise.reject);
      }
      original._retry = true;
      try {
        isRefreshing = true;
        const refreshToken = await SecureStore.getItemAsync('refreshToken');
        if (!refreshToken) throw error;
        const resp = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        const newAccess = resp.data?.accessToken;
        if (newAccess) {
          await AsyncStorage.setItem('accessToken', newAccess);
          pendingQueue.forEach(([resolve]) => resolve(null));
          pendingQueue = [];
          return api(original);
        }
        throw error;
      } catch (e) {
        pendingQueue.forEach(([, reject]) => reject(e));
        pendingQueue = [];
        await AsyncStorage.removeItem('accessToken');
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export default api;

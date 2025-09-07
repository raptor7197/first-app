import { io, Socket } from 'socket.io-client';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAccessToken } from './auth';

const SOCKET_URL: string = (Constants.expoConfig?.extra as any)?.SOCKET_URL || 'http://10.0.2.2:4000/chat';

let socket: Socket | null = null;

export async function getSocket(): Promise<Socket> {
  if (socket && socket.connected) return socket;
  const token = await getAccessToken();
  console.log('Connecting to socket:', SOCKET_URL, 'with token:', token ? 'present' : 'none');
  socket = io(SOCKET_URL, {
    transports: ['websocket'],
    auth: token ? { token: `Bearer ${token}` } : undefined,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 60000,
    randomizationFactor: 0.5
  });

  socket.on('connect', async () => {
    console.log('Socket connected successfully');
    await flushOutbox();
  });

  socket.on('connect_error', (error) => {
    console.log('Socket connection error:', error);
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}

export type OutboxItem = { channelId: string; text: string; tempId: string };

export async function queueMessage(item: OutboxItem) {
  const raw = (await AsyncStorage.getItem(OUTBOX_KEY)) || '[]';
  const arr: OutboxItem[] = JSON.parse(raw);
  arr.push(item);
  await AsyncStorage.setItem(OUTBOX_KEY, JSON.stringify(arr));
}

export async function flushOutbox() {
  const raw = (await AsyncStorage.getItem(OUTBOX_KEY)) || '[]';
  const arr: OutboxItem[] = JSON.parse(raw);
  if (!arr.length) return;
  const s = await getSocket();
  for (const m of arr) {
    s.emit('message:create', m);
  }
  await AsyncStorage.setItem(OUTBOX_KEY, JSON.stringify([]));
}

export async function sendMessage(payload: OutboxItem) {
  const s = await getSocket();
  if (s && s.connected) {
    s.emit('message:create', payload);
  } else {
    await queueMessage(payload);
  }
}

const OUTBOX_KEY = 'outbox_messages';

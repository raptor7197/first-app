import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, FlatList, TextInput, StyleSheet, ActivityIndicator, Image } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../styles/theme';
import AnimatedPressable from '../components/AnimatedPressable';
import NavigationButtons from '../components/NavigationButtons';
import { getSocket, sendMessage } from '../services/socket';
import { getMessages, addMessage } from '../services/database';

function TypingDots() {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', padding: 8 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.accent, marginHorizontal: 2 }} />
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.accent, marginHorizontal: 2 }} />
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.accent, marginHorizontal: 2 }} />
    </View>
  );
}

export default function ChatScreen({ route, navigation }: any) {
  const { theme } = useTheme();
  const { channelId, title } = route.params;
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    loadMessages();
    setupSocket();
  }, [channelId]);

  const loadMessages = async () => {
    try {
      const data = await getMessages(channelId);
      setMessages(data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const setupSocket = async () => {
    const socket = await getSocket();
    socket.emit('subscribe', { channelId });
    socket.on('message:created', (payload: any) => {
      setMessages(prev => {
        if (payload.tempId) {
          const idx = prev.findIndex(m => m.tempId === payload.tempId);
          if (idx !== -1) {
            const copy = [...prev];
            copy[idx] = { ...copy[idx], ...payload.message, pending: false };
            return copy;
          }
        }
        return [...prev, { ...payload.message, pending: false }];
      });
    });
    socket.on('typing:start', () => setTyping(true));
    socket.on('typing:stop', () => setTyping(false));
    return () => {
      socket.off('message:created');
      socket.off('typing:start');
      socket.off('typing:stop');
    };
  };

  const send = async () => {
    if (!text.trim()) return;
    const tempId = `${Date.now()}`;
    const optimistic = { id: tempId, tempId, text: text.trim(), pending: true, userId: 'u1', userName: 'You' };
    setMessages(prev => [...prev, optimistic]);
    setText('');
    
    try {
      await addMessage(channelId, 'u1', optimistic.text);
      await sendMessage({ channelId, text: optimistic.text, tempId });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
    
    listRef.current?.scrollToEnd({ animated: true });
  };

  const renderItem = ({ item }: any) => {
    const isMe = item.userId === 'u1';
    return (
      <Animated.View entering={FadeInDown.duration(280)} style={{ marginBottom: 10, alignItems: isMe ? 'flex-end' : 'flex-start' }}>
        <View style={[styles.bubble, {
          backgroundColor: isMe ? '#F2E9FE' : '#fff',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          borderBottomLeftRadius: isMe ? 16 : 4,
          borderBottomRightRadius: isMe ? 4 : 16
        }]}>
          {!isMe && (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Image 
                source={{ uri: item.avatar || 'https://picsum.photos/200/200?random=1' }}
                style={{ width: 20, height: 20, borderRadius: 10, marginRight: 6 }}
              />
              <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.text }}>{item.userName}</Text>
            </View>
          )}
          <Text style={{ color: '#111827' }}>{item.text}</Text>
          {item.image && (
            <Image 
              source={{ uri: item.image }}
              style={{ width: 200, height: 150, borderRadius: 8, marginTop: 8 }}
            />
          )}
          {item.pending && <ActivityIndicator size="small" color={theme.colors.secondary} style={{ marginTop: 4 }} />}
        </View>
      </Animated.View>
    );
  };

  const canGoForward = true; // Can go to profile
  const canGoBack = true; // Can go back to channels

  const handleForward = () => {
    navigation.navigate('Profile');
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ height: 56, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.primary }}>
        <Text style={{ color: '#fff', fontWeight: '700' }}>{title}</Text>
      </View>
      <FlatList
        ref={listRef}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
      {typing && (
        <View style={{ paddingHorizontal: 16 }}>
          <TypingDots />
        </View>
      )}
      <View style={[styles.composer, { backgroundColor: '#fff' }]}>        
        <TextInput
          placeholder="Message"
          value={text}
          onChangeText={setText}
          onFocus={async () => (await getSocket()).emit('typing:start', { channelId })}
          onBlur={async () => (await getSocket()).emit('typing:stop', { channelId })}
          style={{ flex: 1 }}
        />
        <AnimatedPressable onPress={send} style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
          <Text style={{ color: theme.colors.secondary, fontWeight: '700' }}>Send</Text>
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

const styles = StyleSheet.create({
  bubble: { padding: 12, maxWidth: '80%', borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 1 },
  composer: { position: 'absolute', left: 16, right: 16, bottom: 16, borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center' }
});

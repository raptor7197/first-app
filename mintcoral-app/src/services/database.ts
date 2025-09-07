import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  USERS: 'mintcoral_users',
  CHANNELS: 'mintcoral_channels', 
  MESSAGES: 'mintcoral_messages'
};

export const initDatabase = async () => {
  try {
    // Check if data already exists
    const existingUsers = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
    if (existingUsers) {
      console.log('Database already initialized');
      return;
    }

    // Insert demo data
    await insertDemoData();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
};

const insertDemoData = async () => {
  // Demo users
  const users = [
    { id: 'u1', name: 'Mint Coral', email: 'demo@mintcoral.app', avatar: 'https://picsum.photos/200/200?random=1' },
    { id: 'u2', name: 'Alice Johnson', email: 'alice@example.com', avatar: 'https://picsum.photos/200/200?random=2' },
    { id: 'u3', name: 'Bob Smith', email: 'bob@example.com', avatar: 'https://picsum.photos/200/200?random=3' }
  ];

  // Demo channels
  const channels = [
    { id: 'c1', name: 'general', messageCount: 3 },
    { id: 'c2', name: 'design', messageCount: 1 },
    { id: 'c3', name: 'engineering', messageCount: 1 }
  ];

  // Demo messages
  const messages = [
    { id: 'm1', channelId: 'c1', userId: 'u1', userName: 'Mint Coral', text: 'Welcome to MintCoral! 🎉', image: null, avatar: 'https://picsum.photos/200/200?random=1', createdAt: new Date().toISOString() },
    { id: 'm2', channelId: 'c1', userId: 'u2', userName: 'Alice Johnson', text: 'Thanks for the invite!', image: null, avatar: 'https://picsum.photos/200/200?random=2', createdAt: new Date().toISOString() },
    { id: 'm3', channelId: 'c1', userId: 'u3', userName: 'Bob Smith', text: 'This looks amazing!', image: 'https://picsum.photos/400/300?random=4', avatar: 'https://picsum.photos/200/200?random=3', createdAt: new Date().toISOString() },
    { id: 'm4', channelId: 'c2', userId: 'u2', userName: 'Alice Johnson', text: 'Check out this design', image: 'https://picsum.photos/400/300?random=5', avatar: 'https://picsum.photos/200/200?random=2', createdAt: new Date().toISOString() },
    { id: 'm5', channelId: 'c3', userId: 'u3', userName: 'Bob Smith', text: 'Code review needed', image: null, avatar: 'https://picsum.photos/200/200?random=3', createdAt: new Date().toISOString() }
  ];

  await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  await AsyncStorage.setItem(STORAGE_KEYS.CHANNELS, JSON.stringify(channels));
  await AsyncStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
};

export const getChannels = async (): Promise<any[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CHANNELS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get channels:', error);
    return [];
  }
};

export const getMessages = async (channelId: string): Promise<any[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MESSAGES);
    const allMessages = data ? JSON.parse(data) : [];
    return allMessages.filter((msg: any) => msg.channelId === channelId);
  } catch (error) {
    console.error('Failed to get messages:', error);
    return [];
  }
};

export const addMessage = async (channelId: string, userId: string, text: string, image?: string): Promise<void> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MESSAGES);
    const messages = data ? JSON.parse(data) : [];
    
    const newMessage = {
      id: `m_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      channelId,
      userId,
      userName: userId === 'u1' ? 'You' : 'Other User',
      text,
      image: image || null,
      avatar: userId === 'u1' ? 'https://picsum.photos/200/200?random=1' : 'https://picsum.photos/200/200?random=2',
      createdAt: new Date().toISOString()
    };
    
    messages.push(newMessage);
    await AsyncStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  } catch (error) {
    console.error('Failed to add message:', error);
  }
};

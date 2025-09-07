import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Image } from 'react-native';
import Animated, { FadeInDown, Layout, useSharedValue, withRepeat, withTiming, useAnimatedStyle } from 'react-native-reanimated';
import { useTheme } from '../styles/theme';
import BottomSheet from '../components/BottomSheet';
import NavigationButtons from '../components/NavigationButtons';
import { getChannels } from '../services/database';

export default function ChannelsScreen({ navigation }: any) {
  const { theme } = useTheme();
  const [query, setQuery] = useState('');
  const [sheetVisible, setSheetVisible] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [createVisible, setCreateVisible] = useState(false);
  const [channels, setChannels] = useState<any[]>([]);
  const pulse = useSharedValue(1);
  pulse.value = withRepeat(withTiming(1.06, { duration: 1000 }), -1, true);
  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  useEffect(() => {
    loadChannels();
  }, []);

  const loadChannels = async () => {
    try {
      const data = await getChannels();
      setChannels(data);
    } catch (error) {
      console.error('Failed to load channels:', error);
    }
  };

  const filtered = useMemo(() => 
    channels.filter(c => c.name.toLowerCase().includes(query.toLowerCase())), 
    [channels, query]
  );

  const canGoForward = true; // Can go to profile
  const canGoBack = false; // First screen

  const handleForward = () => {
    navigation.navigate('Profile');
  };

  const handleBack = () => {
    // No previous screen
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ height: 56, backgroundColor: theme.colors.primary, justifyContent: 'center', paddingHorizontal: 16 }}>
        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>Channels</Text>
      </View>
      <View style={{ padding: 16 }}>
        <TextInput
          placeholder="Search channels"
          value={query}
          onChangeText={setQuery}
          style={[styles.search, { backgroundColor: '#fff', borderRadius: theme.radius }]}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item, index }) => (
          <Animated.View
            entering={FadeInDown.delay(index * 60).duration(300)}
            layout={Layout.springify()}
            style={[styles.row, { backgroundColor: '#fff', borderRadius: theme.radius }]}
          >
            <TouchableOpacity
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
              onPress={() => navigation.navigate('Chat', { channelId: item.id, title: `# ${item.name}` })}
              onLongPress={() => { setSelected(item); setSheetVisible(true); }}
            >
              <Image 
                source={{ uri: `https://picsum.photos/100/100?random=${item.id}` }}
                style={{ width: 40, height: 40, borderRadius: 20, marginRight: 12 }}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: theme.colors.text }}># {item.name}</Text>
                <Text style={{ color: 'rgba(0,0,0,0.6)' }}>{item.messageCount} messages</Text>
              </View>
              {item.messageCount > 0 && (
                <Animated.View style={[{ backgroundColor: theme.colors.secondary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }, badgeStyle]}>
                  <Text style={{ color: '#fff', fontWeight: '700' }}>{item.messageCount}</Text>
                </Animated.View>
              )}
            </TouchableOpacity>
          </Animated.View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />

      <NavigationButtons
        canGoForward={canGoForward}
        canGoBack={canGoBack}
        onForward={handleForward}
        onBack={handleBack}
      />

      <BottomSheet visible={sheetVisible} onClose={() => setSheetVisible(false)}>
        <Text style={{ fontWeight: '700', marginBottom: 12 }}>#{selected?.name}</Text>
        <TouchableOpacity style={styles.action} onPress={() => setSheetVisible(false)}><Text>Mute</Text></TouchableOpacity>
        <TouchableOpacity style={styles.action} onPress={() => setSheetVisible(false)}><Text>Leave</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.action, { backgroundColor: theme.colors.accent, borderRadius: 12 }]} onPress={() => { setSheetVisible(false); setCreateVisible(true); }}>
          <Text style={{ color: '#fff', textAlign: 'center' }}>Create Channel</Text>
        </TouchableOpacity>
      </BottomSheet>

      <BottomSheet visible={createVisible} onClose={() => setCreateVisible(false)}>
        <Text style={{ fontWeight: '700', marginBottom: 12 }}>Create a channel</Text>
        <TextInput placeholder="Channel name" style={[styles.search, { backgroundColor: '#fff', marginBottom: 12 }]} />
        <TouchableOpacity style={[styles.action, { backgroundColor: theme.colors.secondary, borderRadius: 12 }]} onPress={() => setCreateVisible(false)}>
          <Text style={{ color: '#fff', textAlign: 'center' }}>Create</Text>
        </TouchableOpacity>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  search: { padding: 12 },
  row: { padding: 16, height: 72 },
  action: { padding: 12, marginBottom: 8, backgroundColor: '#F3F4F6' }
});

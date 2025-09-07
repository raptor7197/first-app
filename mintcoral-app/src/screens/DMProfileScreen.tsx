import React, { useState } from 'react';
import { View, Text, Switch, Image, TouchableOpacity, Alert } from 'react-native';
import Animated, { useSharedValue, withRepeat, withTiming, useAnimatedStyle } from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../styles/theme';
import NavigationButtons from '../components/NavigationButtons';

export default function DMProfileScreen({ navigation }: any) {
  const { theme } = useTheme();
  const [muted, setMuted] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const pulse = useSharedValue(1);
  pulse.value = withRepeat(withTiming(1.12, { duration: 1200 }), -1, true);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }], opacity: 0.6 + (pulse.value - 1) * 2 }));

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow photo access to update your avatar.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const canGoForward = true; // Can go to settings
  const canGoBack = true; // Can go back to channels

  const handleForward = () => {
    navigation.navigate('Settings');
  };

  const handleBack = () => {
    navigation.navigate('Channels');
  };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: theme.colors.background }}>
      <View style={{ alignItems: 'center', marginTop: 24 }}>
        <TouchableOpacity onPress={pickImage}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={{ width: 80, height: 80 }} />
            ) : (
              <Image 
                source={{ uri: 'https://picsum.photos/200/200?random=1' }}
                style={{ width: 80, height: 80 }}
              />
            )}
            <Animated.View style={[{ width: 16, height: 16, borderRadius: 8, backgroundColor: theme.colors.accent, position: 'absolute', right: 2, bottom: 2 }, style]} />
          </View>
        </TouchableOpacity>
        <Text style={{ marginTop: 12, fontWeight: '700', color: theme.colors.text }}>Mint Coral</Text>
        <Text style={{ color: 'rgba(0,0,0,0.6)', marginTop: 4 }}>Online</Text>
      </View>
      
      <View style={{ marginTop: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', padding: 16, borderRadius: theme.radius, marginBottom: 12 }}>
          <Text>Mute notifications</Text>
          <Switch value={muted} onValueChange={setMuted} />
        </View>
        
        <View style={{ backgroundColor: '#fff', padding: 16, borderRadius: theme.radius, marginBottom: 12 }}>
          <Text style={{ fontWeight: '700', marginBottom: 8 }}>Recent Activity</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Image source={{ uri: 'https://picsum.photos/400/300?random=4' }} style={{ width: 40, height: 40, borderRadius: 8, marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '600' }}>Shared a photo</Text>
              <Text style={{ color: 'rgba(0,0,0,0.6)', fontSize: 12 }}>2 hours ago</Text>
            </View>
          </View>
        </View>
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

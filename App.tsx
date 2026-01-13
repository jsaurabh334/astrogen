import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import screens - using relative paths from App.tsx
import WelcomeScreen from './src/screens/WelcomeScreen';
// Auth screen removed
import KundliCreationScreen from './src/screens/KundliCreationScreen';
import ChatScreen from './src/screens/ChatScreen';

type AppState = 'loading' | 'welcome' | 'create_kundli' | 'chat';

export default function App() {
  const [appState, setAppState] = useState<AppState>('loading');
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    checkUserStatus();
  }, []);

  const checkUserStatus = async () => {
    try {
      let storedUserId = await AsyncStorage.getItem('@user_id');
      const hasKundli = await AsyncStorage.getItem('@has_kundli');

      // GUEST MODE: If no user ID, generate one silently
      if (!storedUserId) {
        storedUserId = 'guest_' + Math.random().toString(36).substring(2, 15);
        await AsyncStorage.setItem('@user_id', storedUserId);
      }

      setUserId(storedUserId);

      if (hasKundli === 'true') {
        setAppState('chat');
      } else {
        // If they have ID but no kundli, show welcome -> create kundli
        setAppState('welcome');
      }
    } catch (error) {
      console.error('Error checking user status:', error);
      setAppState('welcome');
    }
  };

  const handleGetStarted = () => {
    // Skip Auth, go straight to Kundli Creation
    setAppState('create_kundli');
  };

  const handleKundliCreated = async (newUserId: string) => {
    // We already have a user ID, but the backend might return the same one or update it
    // For safety, ensure we store what the flow returns if needed, 
    // but primarily we just mark kundli as created.
    if (newUserId && newUserId !== userId) {
      await AsyncStorage.setItem('@user_id', newUserId);
      setUserId(newUserId);
    }

    await AsyncStorage.setItem('@has_kundli', 'true');
    setAppState('chat');
  };

  if (appState === 'loading') {
    return (
      <SafeAreaProvider>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#9d4edd" />
          <StatusBar style="light" />
        </View>
      </SafeAreaProvider>
    );
  }

  if (appState === 'welcome') {
    return (
      <SafeAreaProvider>
        <WelcomeScreen onGetStarted={handleGetStarted} />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  if (appState === 'create_kundli') {
    return (
      <SafeAreaProvider>
        <KundliCreationScreen onKundliCreated={handleKundliCreated} />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  // Auth screen removed

  return (
    <SafeAreaProvider>
      <ChatScreen userId={userId} />
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0f0f1e',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

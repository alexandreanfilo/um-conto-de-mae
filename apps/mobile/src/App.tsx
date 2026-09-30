import { useState } from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  NunitoSans_400Regular,
  NunitoSans_600SemiBold,
  NunitoSans_700Bold,
} from '@expo-google-fonts/nunito-sans';

import type { StoryDetailResponse } from '@story/contracts';

import { AppearanceProvider } from './theme/AppearanceContext';
import { LoginScreen } from './features/auth/LoginScreen';
import { StoryDetailScreen } from './features/catalog/detail/StoryDetailScreen';
import { CatalogScreen } from './features/catalog/list/CatalogScreen';
import { PlayerScreen } from './features/player/PlayerScreen';
import { usePlayback } from './features/player/usePlayback';

export function App() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    NunitoSans_400Regular,
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
  });
  const [screen, setScreen] = useState<
    'catalog' | 'login' | 'detail' | 'player'
  >('catalog');
  const [signedIn, setSignedIn] = useState(false);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [selectedStory, setSelectedStory] =
    useState<StoryDetailResponse | null>(null);
  const playback = usePlayback();

  if (!fontsLoaded && !fontError) return null;

  return (
    <AppearanceProvider>
      <SafeAreaView style={styles.safeArea}>
        <View style={screen === 'catalog' ? styles.visible : styles.hidden}>
          <CatalogScreen
            onAdultAccount={() => setScreen('login')}
            onOpenStory={(id) => {
              setSelectedStoryId(id);
              setScreen('detail');
            }}
            signedIn={signedIn}
          />
        </View>
        {screen === 'login' && (
          <LoginScreen
            onBack={() => setScreen('catalog')}
            onSignedIn={() => {
              setSignedIn(true);
              setScreen('catalog');
            }}
          />
        )}
        {screen === 'detail' && selectedStoryId && (
          <StoryDetailScreen
            id={selectedStoryId}
            onBack={() => setScreen('catalog')}
            onListen={(story) => {
              setSelectedStory(story);
              playback.select(story);
              setScreen('player');
            }}
          />
        )}
        {screen === 'player' && selectedStory && (
          <PlayerScreen
            story={selectedStory}
            status={playback.status}
            onBack={() => setScreen('detail')}
            onPlay={() => void playback.play()}
            onPause={playback.pause}
            onSeek={(position) => void playback.seek(position)}
            onRetry={playback.retry}
          />
        )}
      </SafeAreaView>
    </AppearanceProvider>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  safeArea: { backgroundColor: '#FAF7F2', flex: 1 },
  visible: { flex: 1 },
});

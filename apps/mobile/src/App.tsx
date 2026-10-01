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

import { AppearanceProvider, useAppearance } from './theme/AppearanceContext';
import { LoginScreen } from './features/auth/LoginScreen';
import { StoryDetailScreen } from './features/catalog/detail/StoryDetailScreen';
import { CatalogScreen } from './features/catalog/list/CatalogScreen';
import { PlaybackDock } from './features/player/PlaybackDock';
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
  if (!fontsLoaded && !fontError) return null;

  return (
    <AppearanceProvider>
      <AppContent />
    </AppearanceProvider>
  );
}

function AppContent() {
  const [screen, setScreen] = useState<
    'catalog' | 'login' | 'detail' | 'player'
  >('catalog');
  const [signedIn, setSignedIn] = useState(false);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [selectedStory, setSelectedStory] =
    useState<StoryDetailResponse | null>(null);
  const playback = usePlayback();
  const { tokens } = useAppearance();

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: tokens.background }]}
    >
      <View style={styles.appShell}>
        <View style={screen === 'catalog' ? styles.activeRoute : styles.hidden}>
          <CatalogScreen
            onAdultAccount={() => setScreen('login')}
            onOpenStory={(id) => {
              setSelectedStoryId(id);
              setScreen('detail');
            }}
            playingStoryId={
              playback.status.playing ? (selectedStory?.id ?? null) : null
            }
            signedIn={signedIn}
            visible={screen === 'catalog'}
          />
        </View>
        {screen === 'login' && (
          <View style={styles.activeRoute}>
            <LoginScreen
              onBack={() => setScreen('catalog')}
              onSignedIn={() => {
                setSignedIn(true);
                setScreen('catalog');
              }}
            />
          </View>
        )}
        {screen === 'detail' && selectedStoryId && (
          <View style={styles.activeRoute}>
            <StoryDetailScreen
              id={selectedStoryId}
              onBack={() => setScreen('catalog')}
              onListen={(story) => {
                setSelectedStory(story);
                playback.select(story);
                setScreen('player');
              }}
            />
          </View>
        )}
        {screen === 'player' && selectedStory && (
          <View style={styles.activeRoute}>
            <PlayerScreen
              story={selectedStory}
              status={playback.status}
              onBack={() => setScreen('detail')}
              onPlay={() => void playback.play()}
              onPause={playback.pause}
              onSeek={(position) => void playback.seek(position)}
              onRetry={playback.retry}
            />
          </View>
        )}
        {selectedStory && (screen === 'catalog' || screen === 'detail') && (
          <PlaybackDock
            story={selectedStory}
            status={playback.status}
            onPlay={() => void playback.play()}
            onPause={playback.pause}
            onRetry={playback.retry}
            onOpenPlayer={() => setScreen('player')}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  activeRoute: { flex: 1 },
  appShell: { flex: 1 },
  safeArea: { flex: 1 },
});

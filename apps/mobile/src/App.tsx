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

import type { StoryDetailResponse, StorySummary } from '@story/contracts';

import { AppearanceProvider, useAppearance } from './theme/AppearanceContext';
import { LoginScreen } from './features/auth/LoginScreen';
import { StoryDetailScreen } from './features/catalog/detail/StoryDetailScreen';
import { CatalogScreen } from './features/catalog/list/CatalogScreen';
import { PlaybackDock } from './features/player/PlaybackDock';
import { PlayerScreen } from './features/player/PlayerScreen';
import { usePlayback } from './features/player/usePlayback';
import { initialPlaybackStatus } from './features/player/playback-adapter';
import { catalogApi } from './services/api/client';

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
  const [featuredStory, setFeaturedStory] = useState<StorySummary | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const playback = usePlayback();
  const { tokens } = useAppearance();
  const dockStory =
    selectedStory ?? (screen === 'catalog' ? featuredStory : null);
  const dockVisible = Boolean(
    dockStory && (screen === 'catalog' || screen === 'detail'),
  );

  async function activatePreview(autoplay: boolean) {
    if (!featuredStory || previewLoading) return;
    setPreviewLoading(true);
    setPreviewError(false);
    try {
      const story = await catalogApi.story(featuredStory.id);
      setSelectedStory(story);
      setSelectedStoryId(story.id);
      playback.select(story, autoplay);
      if (!autoplay) setScreen('player');
    } catch {
      setPreviewError(true);
    } finally {
      setPreviewLoading(false);
    }
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: tokens.background }]}
    >
      <View style={styles.appShell}>
        <View
          style={
            screen === 'catalog'
              ? [styles.activeRoute, dockVisible && styles.routeWithDock]
              : styles.hidden
          }
        >
          <CatalogScreen
            onAdultAccount={() => setScreen('login')}
            onFeaturedStoryChange={setFeaturedStory}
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
          <View
            style={[styles.activeRoute, dockVisible && styles.routeWithDock]}
          >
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
        {dockStory && dockVisible && (
          <View style={styles.dockOverlay} pointerEvents="box-none">
            <PlaybackDock
              story={dockStory}
              status={selectedStory ? playback.status : initialPlaybackStatus}
              preview={!selectedStory}
              previewLoading={previewLoading}
              previewError={previewError}
              onPlay={() =>
                selectedStory
                  ? void playback.play()
                  : void activatePreview(true)
              }
              onPause={playback.pause}
              onRetry={playback.retry}
              onSeek={(position) => void playback.seek(position)}
              onOpenPlayer={() =>
                selectedStory
                  ? setScreen('player')
                  : void activatePreview(false)
              }
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  activeRoute: { flex: 1 },
  dockOverlay: { bottom: 12, left: 0, position: 'absolute', right: 0 },
  routeWithDock: { marginBottom: 164 },
  appShell: { flex: 1 },
  safeArea: { flex: 1 },
});

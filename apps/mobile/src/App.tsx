import { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useFonts } from 'expo-font';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka';
import {
  NunitoSans_400Regular,
  NunitoSans_600SemiBold,
  NunitoSans_700Bold,
} from '@expo-google-fonts/nunito-sans';
import type { StoryDetailResponse } from '@story/contracts';

import { AppHeader } from './components/AppHeader';
import { AppearanceProvider, useAppearance } from './theme/AppearanceContext';
import { LoginScreen } from './features/auth/LoginScreen';
import { StoryDetailScreen } from './features/catalog/detail/StoryDetailScreen';
import { CatalogScreen } from './features/catalog/list/CatalogScreen';
import { PlaybackDock } from './features/player/PlaybackDock';
import { PlayerScreen } from './features/player/PlayerScreen';
import { usePlayback } from './features/player/usePlayback';

export function App() {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_500Medium,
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
  const { width } = useWindowDimensions();
  const [screen, setScreen] = useState<
    'catalog' | 'login' | 'detail' | 'player'
  >('catalog');
  const [signedIn, setSignedIn] = useState(false);
  const [viewedStoryId, setViewedStoryId] = useState<string | null>(null);
  const [playingStory, setPlayingStory] = useState<StoryDetailResponse | null>(
    null,
  );
  const [dockHeight, setDockHeight] = useState(96);
  const playback = usePlayback();
  const { tokens } = useAppearance();
  const dockVisible = playingStory !== null && screen !== 'player';
  const bottomSpace = dockVisible ? dockHeight : 0;
  const openPlayingStory = () => {
    if (!playingStory) return;
    setViewedStoryId(playingStory.id);
    setScreen('detail');
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: tokens.background }]}
    >
      <View style={styles.shell}>
        {(screen === 'catalog' || width >= 1000) && (
          <AppHeader
            onCatalog={() => setScreen('catalog')}
            onAdultAccount={() => setScreen('login')}
          />
        )}
        <View
          style={
            screen === 'catalog'
              ? [styles.route, { marginBottom: bottomSpace }]
              : styles.hidden
          }
        >
          <CatalogScreen
            onOpenStory={(id) => {
              setViewedStoryId(id);
              setScreen('detail');
            }}
            playingStoryId={
              playback.status.playing ? (playingStory?.id ?? null) : null
            }
            playbackPosition={playback.status.position}
            signedIn={signedIn}
            visible={screen === 'catalog'}
          />
        </View>
        {screen === 'login' && (
          <View style={[styles.route, { marginBottom: bottomSpace }]}>
            <LoginScreen
              onBack={() => setScreen('catalog')}
              onSignedIn={() => {
                setSignedIn(true);
                setScreen('catalog');
              }}
            />
          </View>
        )}
        {screen === 'detail' && viewedStoryId && (
          <View style={[styles.route, { marginBottom: bottomSpace }]}>
            <StoryDetailScreen
              id={viewedStoryId}
              onBack={() => setScreen('catalog')}
              onListen={(story) => {
                setPlayingStory(story);
                playback.select(story);
                setScreen('player');
              }}
            />
          </View>
        )}
        {screen === 'player' && playingStory && (
          <View style={styles.route}>
            <PlayerScreen
              story={playingStory}
              status={playback.status}
              onBack={openPlayingStory}
              onExplore={() => setScreen('catalog')}
              onPlay={() => void playback.play()}
              onPause={playback.pause}
              onSeek={(position) => void playback.seek(position)}
              onRetry={playback.retry}
            />
          </View>
        )}
        {dockVisible && playingStory && (
          <View
            style={styles.dock}
            onLayout={(event) =>
              setDockHeight(Math.ceil(event.nativeEvent.layout.height))
            }
          >
            <PlaybackDock
              story={playingStory}
              status={playback.status}
              onPlay={() => void playback.play()}
              onPause={playback.pause}
              onRetry={playback.retry}
              onOpenPlayer={() => setScreen('player')}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  shell: { flex: 1 },
  route: { flex: 1 },
  hidden: { display: 'none' },
  dock: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});

import { useState } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { ViewStyle } from 'react-native';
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
import {
  Quicksand_500Medium,
  Quicksand_700Bold,
} from '@expo-google-fonts/quicksand';
import { Lora_400Regular_Italic } from '@expo-google-fonts/lora';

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
import { ptBR } from './locales/pt-BR';

export function App() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    NunitoSans_400Regular,
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
    Quicksand_700Bold,
    Quicksand_500Medium,
    Lora_400Regular_Italic,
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
  const mobile = width < 768;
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
  const { appearance, setAppearance, tokens } = useAppearance();
  const dockStory =
    selectedStory ?? (screen === 'catalog' ? featuredStory : null);
  const dockVisible = Boolean(
    dockStory && (screen === 'catalog' || screen === 'detail'),
  );
  const routeBottom = (dockVisible ? 164 : 0) + (mobile ? 72 : 0);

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
              ? [styles.activeRoute, { marginBottom: routeBottom }]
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
          <View style={[styles.activeRoute, mobile && styles.routeWithNav]}>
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
          <View style={[styles.activeRoute, { marginBottom: routeBottom }]}>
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
          <View style={[styles.activeRoute, mobile && styles.routeWithNav]}>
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
          <View
            style={[styles.dockOverlay, mobile && styles.dockAboveNav]}
            pointerEvents="box-none"
          >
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
        {mobile && (
          <View
            accessibilityLabel={ptBR.mobileNavigation}
            accessibilityRole="toolbar"
            style={[
              styles.mobileNav,
              {
                backgroundColor:
                  appearance === 'night'
                    ? 'rgba(12,22,42,0.95)'
                    : 'rgba(255,255,255,0.95)',
                borderColor: tokens.border,
              },
              Platform.OS === 'web' &&
                ({ backdropFilter: 'blur(24px)' } as ViewStyle),
            ]}
          >
            <NavButton
              active={screen === 'catalog' || screen === 'detail'}
              icon="⌂"
              label={ptBR.catalogNav}
              onPress={() => setScreen('catalog')}
              tokens={tokens}
            />
            {selectedStory && (
              <NavButton
                active={screen === 'player'}
                icon="♫"
                label={ptBR.playerNav}
                onPress={() => setScreen('player')}
                tokens={tokens}
              />
            )}
            <NavButton
              active={false}
              icon={appearance === 'night' ? '☀' : '☾'}
              label={appearance === 'night' ? ptBR.themeDay : ptBR.themeNight}
              onPress={() =>
                setAppearance(appearance === 'night' ? 'day' : 'night')
              }
              tokens={tokens}
            />
            <NavButton
              active={screen === 'login'}
              icon="◯"
              label={ptBR.adultAccountShort}
              onPress={() => setScreen('login')}
              tokens={tokens}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

function NavButton({
  active,
  icon,
  label,
  onPress,
  tokens,
}: {
  active: boolean;
  icon: string;
  label: string;
  onPress: () => void;
  tokens: ReturnType<typeof useAppearance>['tokens'];
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.navButton, active && { backgroundColor: tokens.chip }]}
    >
      <Text
        style={[
          styles.navIcon,
          { color: active ? tokens.accent : tokens.text },
        ]}
      >
        {icon}
      </Text>
      <Text
        style={[
          styles.navLabel,
          { color: tokens.text, fontFamily: tokens.labelFont },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  activeRoute: { flex: 1 },
  dockAboveNav: { bottom: 84 },
  dockOverlay: { bottom: 12, left: 0, position: 'absolute', right: 0 },
  mobileNav: {
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    bottom: 8,
    flexDirection: 'row',
    height: 60,
    justifyContent: 'space-around',
    left: 12,
    position: 'absolute',
    right: 12,
  },
  navButton: {
    alignItems: 'center',
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 48,
    minWidth: 72,
    paddingHorizontal: 8,
  },
  navIcon: { fontSize: 21, lineHeight: 24 },
  navLabel: { fontSize: 10 },
  routeWithNav: { marginBottom: 72 },
  appShell: { flex: 1 },
  safeArea: { flex: 1 },
});

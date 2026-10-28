import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { ViewStyle } from 'react-native';
import { useFonts } from 'expo-font';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka';
import {
  NunitoSans_400Regular,
  NunitoSans_600SemiBold,
  NunitoSans_700Bold,
} from '@expo-google-fonts/nunito-sans';
import type { StoryDetailResponse } from '@story/contracts';

import { AppHeader } from './components/AppHeader';
import { StorySky } from './components/StorySky';
import { useMotionEnvironment } from './components/useMotionEnvironment';
import { AppearanceProvider, useAppearance } from './theme/AppearanceContext';
import { LoginScreen } from './features/auth/LoginScreen';
import { StoryDetailScreen } from './features/catalog/detail/StoryDetailScreen';
import { CatalogScreen } from './features/catalog/list/CatalogScreen';
import { PlaybackDock } from './features/player/PlaybackDock';
import { usePlayback } from './features/player/usePlayback';

type Screen = 'catalog' | 'login' | 'detail';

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
  const [screen, setScreen] = useState<Screen>('catalog');
  const [signedIn, setSignedIn] = useState(false);
  const [viewedStoryId, setViewedStoryId] = useState<string | null>(null);
  const [playingStory, setPlayingStory] = useState<StoryDetailResponse | null>(
    null,
  );
  const [dockHeight, setDockHeight] = useState(96);
  const [headerHeight, setHeaderHeight] = useState(96);
  const [scrollbarWidth, setScrollbarWidth] = useState(0);
  const scroll = useRef<ScrollView>(null);
  const header = useRef<View>(null);
  const dock = useRef<View>(null);
  const positions = useRef<Partial<Record<Screen, number>>>({});
  const offset = useRef(0);
  const restoring = useRef(false);
  const playback = usePlayback();
  const { tokens } = useAppearance();
  const dockVisible = playingStory !== null;
  const entrance = useRef(new Animated.Value(0)).current;
  const { reduced, foreground } = useMotionEnvironment();

  useLayoutEffect(() => {
    entrance.stopAnimation();
    if (!dockVisible) {
      entrance.setValue(0);
      return;
    }
    if (reduced || !foreground) {
      entrance.setValue(1);
      return;
    }
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [dockVisible, entrance, foreground, reduced]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const chrome = [header.current, dock.current].filter(
      Boolean,
    ) as unknown as HTMLElement[];
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))
        return;
      const node = scroll.current?.getScrollableNode() as
        HTMLElement | undefined;
      if (!node) return;
      const previous = node.scrollTop;
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? node.clientHeight
            : 1;
      node.scrollTop += event.deltaY * unit;
      if (node.scrollTop !== previous) event.preventDefault();
    };
    const keydown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (event.target as HTMLElement | null)?.closest(
          'input, textarea, select, [role="slider"]',
        )
      )
        return;
      const node = scroll.current?.getScrollableNode() as
        HTMLElement | undefined;
      if (!node) return;
      const targets: Record<string, number> = {
        PageDown: node.scrollTop + node.clientHeight * 0.8,
        PageUp: node.scrollTop - node.clientHeight * 0.8,
        Home: 0,
        End: node.scrollHeight,
      };
      if (event.key in targets) {
        node.scrollTop = targets[event.key]!;
        event.preventDefault();
      }
    };
    chrome.forEach((node) => {
      node.addEventListener('wheel', wheel, { passive: false });
      node.addEventListener('keydown', keydown);
    });
    return () =>
      chrome.forEach((node) => {
        node.removeEventListener('wheel', wheel);
        node.removeEventListener('keydown', keydown);
      });
  }, [dockVisible]);

  function measureScrollbar() {
    if (Platform.OS !== 'web') return;
    const node = scroll.current?.getScrollableNode() as HTMLElement | undefined;
    if (node && typeof node.clientWidth === 'number')
      setScrollbarWidth(Math.max(0, node.offsetWidth - node.clientWidth));
  }

  function navigate(next: Screen, reset = false) {
    positions.current[screen] = offset.current;
    if (reset || next !== 'catalog') positions.current[next] = 0;
    restoring.current = true;
    if (next === screen) {
      scroll.current?.scrollTo({
        y: positions.current[next] ?? 0,
        animated: false,
      });
      requestAnimationFrame(() => {
        restoring.current = false;
      });
    } else setScreen(next);
  }

  useLayoutEffect(() => {
    restoring.current = true;
    let release = 0;
    const frame = requestAnimationFrame(() => {
      scroll.current?.scrollTo({
        y: positions.current[screen] ?? 0,
        animated: false,
      });
      release = requestAnimationFrame(() => {
        restoring.current = false;
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(release);
    };
  }, [screen]);

  const openPlayingStory = () => {
    if (
      !playingStory ||
      (screen === 'detail' && viewedStoryId === playingStory.id)
    )
      return;
    setViewedStoryId(playingStory.id);
    navigate('detail');
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: tokens.background }]}
    >
      <View style={styles.shell}>
        <StorySky quiet={playback.status.playing} />
        <View
          ref={header}
          testID="app-header"
          style={[
            styles.header,
            {
              right: scrollbarWidth,
              backgroundColor: tokens.background,
              borderColor: tokens.border,
            },
          ]}
          onLayout={(event) =>
            setHeaderHeight(Math.ceil(event.nativeEvent.layout.height))
          }
        >
          <AppHeader
            onCatalog={() => navigate('catalog', true)}
            onAdultAccount={() => navigate('login')}
          />
        </View>
        <ScrollView
          ref={scroll}
          testID="app-scroll"
          showsVerticalScrollIndicator
          style={[
            styles.scroll,
            Platform.OS === 'web' &&
              ({
                overflowY: 'scroll',
                scrollPaddingTop: headerHeight + 12,
                scrollPaddingBottom: (dockVisible ? dockHeight : 0) + 12,
              } as ViewStyle),
          ]}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: headerHeight,
              paddingBottom: dockVisible ? dockHeight : 0,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          onLayout={measureScrollbar}
          onContentSizeChange={measureScrollbar}
          scrollEventThrottle={16}
          onScroll={(event) => {
            offset.current = event.nativeEvent.contentOffset.y;
            if (!restoring.current) positions.current[screen] = offset.current;
          }}
        >
          <View style={screen === 'catalog' ? styles.route : styles.hidden}>
            <CatalogScreen
              onOpenStory={(id) => {
                setViewedStoryId(id);
                navigate('detail');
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
            <View style={styles.route}>
              <LoginScreen
                onBack={() => navigate('catalog')}
                onSignedIn={() => {
                  setSignedIn(true);
                  navigate('catalog');
                }}
              />
            </View>
          )}
          {screen === 'detail' && viewedStoryId && (
            <View style={styles.route}>
              <StoryDetailScreen
                id={viewedStoryId}
                onBack={() => navigate('catalog')}
                playbackStatus={
                  playingStory?.id === viewedStoryId ? playback.status : null
                }
                onListen={(story) => {
                  if (playingStory?.id === story.id && playback.status.playing)
                    playback.pause();
                  else if (
                    playingStory?.id === story.id &&
                    playback.status.error
                  )
                    playback.retry();
                  else {
                    setPlayingStory(story);
                    playback.select(story);
                  }
                }}
              />
            </View>
          )}
        </ScrollView>
        {dockVisible && playingStory && (
          <Animated.View
            ref={dock}
            testID="app-dock"
            style={[
              styles.dock,
              {
                right: scrollbarWidth,
                opacity: entrance,
                transform: [
                  {
                    translateY: entrance.interpolate({
                      inputRange: [0, 1],
                      outputRange: [dockHeight + 16, 0],
                    }),
                  },
                ],
              },
            ]}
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
              onSeek={(position) => void playback.seek(position)}
              onOpenStory={openPlayingStory}
            />
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  shell: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  route: { flexGrow: 1, width: '100%' },
  hidden: { display: 'none' },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 20,
    borderBottomWidth: 1,
  },
  dock: { position: 'absolute', bottom: 0, left: 0, zIndex: 20 },
});

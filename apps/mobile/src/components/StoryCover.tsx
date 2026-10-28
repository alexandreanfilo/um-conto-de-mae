import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';
import type { StorySummary } from '@story/contracts';

import picnicConcept from '../../assets/story-art/picnic-concept.png';
import antonioConcept from '../../assets/story-art/antonio-concept.png';
import { ptBR } from '../locales/pt-BR';
import { useAppearance } from '../theme/AppearanceContext';
import { StoryArtwork } from '../features/catalog/list/StoryArtwork';
import { useMotionEnvironment } from './useMotionEnvironment';

// These local concept assets do not change the editorial record or publication state.
function conceptFor(title: string): ImageSourcePropType | undefined {
  switch (
    title
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .trim()
  ) {
    case 'piquenique':
      return picnicConcept;
    case 'antonio':
      return antonioConcept;
    default:
      return undefined;
  }
}

interface StoryCoverProps {
  story: StorySummary;
  active?: boolean;
  thumbnail?: boolean;
  playheadSeconds?: number;
  hovered?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function StoryCover({
  story,
  active = false,
  thumbnail = false,
  playheadSeconds,
  hovered = false,
  style,
}: StoryCoverProps) {
  const { appearance, tokens } = useAppearance();
  const host = useRef<View>(null);
  const camera = useRef(new Animated.Value(0)).current;
  const { reduced, foreground, finePointer } = useMotionEnvironment();
  const hover = useRef(new Animated.Value(0)).current;
  const [localHover, setLocalHover] = useState(false);
  const [visible, setVisible] = useState(true);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const source =
    story.artworkUrl && failedSource !== story.artworkUrl
      ? { uri: story.artworkUrl }
      : conceptFor(story.title);

  useEffect(() => {
    if (reduced || !foreground || !finePointer) {
      hover.setValue(0);
      return;
    }
    const animation = Animated.timing(hover, {
      toValue: hovered || localHover ? 1 : 0,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [finePointer, foreground, hover, hovered, localHover, reduced]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof IntersectionObserver === 'undefined')
      return;
    const element = host.current as unknown as Element | null;
    if (!element) return;
    const observer = new IntersectionObserver((entries) =>
      setVisible(entries[0]?.isIntersecting ?? false),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || thumbnail) {
      camera.setValue(0);
      return;
    }
    if (!foreground || !visible || playheadSeconds === undefined) return;
    const elapsed = Number.isFinite(playheadSeconds)
      ? Math.max(0, playheadSeconds)
      : 0;
    const target = (1 - Math.cos((elapsed / 32) * Math.PI * 2)) / 2;
    if (!active) {
      camera.setValue(target);
      return;
    }
    const animation = Animated.timing(camera, {
      toValue: target,
      duration: 450,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [
    active,
    camera,
    foreground,
    playheadSeconds,
    reduced,
    thumbnail,
    visible,
  ]);

  return (
    <View
      ref={host}
      onPointerEnter={() => setLocalHover(true)}
      onPointerLeave={() => setLocalHover(false)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={ptBR.artworkFor(story.title)}
      style={[
        styles.frame,
        thumbnail && styles.thumbnail,
        { backgroundColor: tokens.chip },
        style,
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [
              {
                scale: Animated.add(
                  camera.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.04],
                  }),
                  hover.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 0.04],
                  }),
                ),
              },
              {
                rotate: hover.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '-1deg'],
                }),
              },
              {
                translateY: hover.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -3],
                }),
              },
            ],
          },
        ]}
      >
        {source ? (
          <Image
            source={source}
            resizeMode="cover"
            style={styles.image}
            onError={() => {
              if (story.artworkUrl) setFailedSource(story.artworkUrl);
            }}
          />
        ) : (
          <View
            aria-hidden={true}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={StyleSheet.absoluteFill}
          >
            <StoryArtwork
              appearance={appearance}
              artworkUrl={null}
              label={ptBR.artworkFor(story.title)}
              style={styles.fallback}
            />
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    height: 260,
    overflow: 'hidden',
    borderTopLeftRadius: 150,
    borderTopRightRadius: 150,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  thumbnail: {
    width: 104,
    height: 104,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  image: { width: '100%', height: '100%' },
  fallback: { width: '100%', height: '100%', borderRadius: 0 },
});

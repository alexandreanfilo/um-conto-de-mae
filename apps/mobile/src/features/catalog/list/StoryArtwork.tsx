import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  AppState,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';

import type { Appearance } from '../../../theme/AppearanceContext';

interface StoryArtworkProps {
  appearance: Appearance;
  artworkUrl: string | null;
  label: string;
  style?: StyleProp<ViewStyle>;
  float?: boolean;
  active?: boolean;
}

export function StoryArtwork({
  appearance,
  artworkUrl,
  label,
  style,
  float = false,
  active = false,
}: StoryArtworkProps) {
  const motionAllowed = useMotionAllowed(float || active);
  const floatValue = useRef(new Animated.Value(0)).current;
  const waveValue = useRef(new Animated.Value(0)).current;
  const night = appearance === 'night';

  useEffect(() => {
    if (!float || !motionAllowed) {
      floatValue.stopAnimation();
      floatValue.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatValue, {
          toValue: 1,
          duration: 3500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(floatValue, {
          toValue: 0,
          duration: 3500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [float, floatValue, motionAllowed]);

  useEffect(() => {
    if (!active || !motionAllowed) {
      waveValue.stopAnimation();
      waveValue.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(waveValue, {
          toValue: 1,
          duration: 420,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(waveValue, {
          toValue: 0,
          duration: 420,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [active, motionAllowed, waveValue]);

  return (
    <Animated.View
      accessible
      accessibilityLabel={label}
      style={[
        styles.frame,
        style,
        {
          transform: [
            {
              translateY: floatValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -7],
              }),
            },
          ],
        },
      ]}
    >
      {artworkUrl ? (
        <Image
          resizeMode="cover"
          source={{ uri: artworkUrl } as ImageSourcePropType}
          style={styles.image}
        />
      ) : (
        <View
          style={[
            styles.scene,
            { backgroundColor: night ? '#101B34' : '#DDEAF0' },
          ]}
        >
          <View
            style={[
              styles.moon,
              { backgroundColor: night ? '#F3C969' : '#E88D67' },
            ]}
          />
          <Text
            style={[styles.sparkle, styles.sparkleOne, night && styles.gold]}
          >
            ✦
          </Text>
          <Text
            style={[styles.sparkle, styles.sparkleTwo, night && styles.gold]}
          >
            ✧
          </Text>
          <View style={[styles.cloud, styles.cloudLeft]} />
          <View style={[styles.cloud, styles.cloudRight]} />
          <View
            style={[styles.hill, styles.hillBack, night && styles.nightHill]}
          />
          <View
            style={[
              styles.hill,
              styles.hillFront,
              night && styles.nightHillFront,
            ]}
          />
          <View style={styles.boatMast} />
          <View style={[styles.sail, night && styles.nightSail]} />
          <View style={styles.boat} />
          <View
            style={[styles.wave, styles.waveOne, night && styles.nightWave]}
          />
          <View
            style={[styles.wave, styles.waveTwo, night && styles.nightWaveTwo]}
          />
        </View>
      )}
      {active && (
        <View
          pointerEvents="none"
          style={styles.soundwave}
          testID="story-soundwave"
        >
          {[12, 22, 16, 26, 14].map((height, index) => (
            <Animated.View
              key={height + index}
              style={[
                styles.soundwaveBar,
                {
                  height,
                  transform: [
                    {
                      scaleY: waveValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: index % 2 === 0 ? [0.6, 1.2] : [1.1, 0.5],
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}
        </View>
      )}
    </Animated.View>
  );
}

function useMotionAllowed(enabled: boolean): boolean {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    if (Platform.OS === 'web') {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      const sync = () => setAllowed(!media.matches && !document.hidden);
      media.addEventListener('change', sync);
      document.addEventListener('visibilitychange', sync);
      sync();
      return () => {
        media.removeEventListener('change', sync);
        document.removeEventListener('visibilitychange', sync);
      };
    }
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (mounted) setAllowed(!reduced && AppState.currentState === 'active');
    });
    const motion = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (reduced) => setAllowed(!reduced && AppState.currentState === 'active'),
    );
    const app = AppState.addEventListener('change', (state) => {
      if (state !== 'active') setAllowed(false);
      else
        void AccessibilityInfo.isReduceMotionEnabled().then((reduced) =>
          setAllowed(!reduced),
        );
    });
    return () => {
      mounted = false;
      motion.remove();
      app.remove();
    };
  }, [enabled]);
  return enabled && allowed;
}

const styles = StyleSheet.create({
  boat: {
    backgroundColor: '#E88D67',
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    bottom: '21%',
    height: 18,
    position: 'absolute',
    right: '38%',
    width: '27%',
  },
  boatMast: {
    backgroundColor: '#F7F3E8',
    bottom: '25%',
    height: '22%',
    position: 'absolute',
    right: '51%',
    width: 3,
  },
  cloud: {
    backgroundColor: 'rgba(255,255,255,0.56)',
    borderRadius: 40,
    height: 34,
    position: 'absolute',
    width: '32%',
  },
  cloudLeft: { left: '-3%', top: '31%' },
  cloudRight: { right: '-2%', top: '42%', transform: [{ scale: 1.2 }] },
  frame: { borderRadius: 32, height: 240, overflow: 'hidden', width: '100%' },
  image: { ...StyleSheet.absoluteFill, height: '100%', width: '100%' },
  gold: { color: '#F3C969' },
  hill: {
    borderTopLeftRadius: 180,
    borderTopRightRadius: 180,
    bottom: '10%',
    height: '28%',
    position: 'absolute',
    width: '94%',
  },
  hillBack: {
    backgroundColor: '#A5C7C2',
    left: '-18%',
    transform: [{ rotate: '-8deg' }],
  },
  hillFront: {
    backgroundColor: '#789E9A',
    right: '-20%',
    transform: [{ rotate: '9deg' }],
  },
  moon: {
    borderRadius: 50,
    height: 42,
    opacity: 0.95,
    position: 'absolute',
    right: '16%',
    top: '13%',
    width: 42,
  },
  nightHill: { backgroundColor: '#344866' },
  nightHillFront: { backgroundColor: '#233650' },
  nightSail: { borderBottomColor: '#F3C969' },
  nightWave: { backgroundColor: '#52658C' },
  nightWaveTwo: { backgroundColor: '#30466A' },
  scene: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soundwave: {
    alignItems: 'center',
    backgroundColor: 'rgba(24,43,72,0.62)',
    borderRadius: 18,
    bottom: 14,
    flexDirection: 'row',
    gap: 3,
    height: 38,
    justifyContent: 'center',
    position: 'absolute',
    right: 14,
    width: 64,
  },
  soundwaveBar: { backgroundColor: '#F3C969', borderRadius: 3, width: 4 },
  sail: {
    backgroundColor: 'transparent',
    borderBottomColor: '#F7F3E8',
    borderBottomWidth: 52,
    borderLeftColor: 'transparent',
    borderLeftWidth: 17,
    bottom: '25%',
    height: 0,
    position: 'absolute',
    right: '52%',
    width: 0,
  },
  sparkle: { color: '#FFFFFF', fontSize: 18, position: 'absolute' },
  sparkleOne: { left: '18%', top: '19%' },
  sparkleTwo: { right: '29%', top: '34%' },
  wave: {
    borderRadius: 50,
    height: 12,
    position: 'absolute',
    width: '30%',
  },
  waveOne: { backgroundColor: '#9BC9C4', bottom: '13%', left: '10%' },
  waveTwo: { backgroundColor: '#6FA6A3', bottom: '9%', right: '7%' },
});

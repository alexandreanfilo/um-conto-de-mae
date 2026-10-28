import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Cloud, Moon, Sparkles, Sun } from 'lucide-react-native';
import { useAppearance } from '../theme/AppearanceContext';
import { useMotionEnvironment } from './useMotionEnvironment';

export function StorySky({ quiet = false }: { quiet?: boolean }) {
  const { appearance } = useAppearance();
  const { reduced, foreground } = useMotionEnvironment();
  const { width, height } = useWindowDimensions();
  const pulse = useRef(new Animated.Value(0)).current;
  const night = appearance === 'night';
  useEffect(() => {
    if (reduced || !foreground) {
      pulse.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [foreground, pulse, reduced]);
  const Celestial = night ? Moon : Sun;
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <View
        style={[
          styles.glow,
          {
            backgroundColor: night ? '#586C9F' : '#F0CE8D',
            right: -100,
            top: 40,
          },
        ]}
      />
      <View
        style={[
          styles.glow,
          {
            backgroundColor: night ? '#8F6F9E' : '#E5AD9B',
            left: -160,
            bottom: 0,
          },
        ]}
      />
      <Animated.View
        style={{
          position: 'absolute',
          right: 22,
          top: height * 0.18,
          opacity: quiet ? 0.16 : 0.55,
          transform: [
            {
              translateY: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -6],
              }),
            },
          ],
        }}
      >
        <Celestial
          width={58}
          height={58}
          color={night ? '#DCC895' : '#E5B75E'}
          fill={night ? '#DCC895' : '#EDC575'}
          strokeWidth={1.4}
        />
      </Animated.View>
      {Array.from({ length: night ? 20 : 9 }, (_, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: (((i * 73 + 13) % 101) / 101) * width,
            top: (((i * 47 + 9) % 97) / 97) * height,
            opacity: quiet
              ? 0.12
              : pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: i % 2 ? [0.15, 0.4] : [0.4, 0.15],
                }),
          }}
        >
          <Sparkles
            width={i % 4 ? 6 : 12}
            height={i % 4 ? 6 : 12}
            color={night ? '#DCC895' : '#BFA58C'}
          />
        </Animated.View>
      ))}
      <Cloud
        width={100}
        height={44}
        color={night ? '#8493B1' : '#FFFFFF'}
        fill={night ? '#8493B1' : '#FFFFFF'}
        style={{
          position: 'absolute',
          left: 18,
          top: height * 0.3,
          opacity: quiet ? 0.06 : 0.2,
        }}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    opacity: 0.09,
  },
});

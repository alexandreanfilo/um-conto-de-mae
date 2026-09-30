import { StyleSheet, View } from 'react-native';

import type { Appearance } from '../../../theme/AppearanceContext';

const stars = [
  [8, 14],
  [21, 35],
  [32, 9],
  [43, 64],
  [56, 26],
  [68, 52],
  [79, 16],
  [91, 43],
  [13, 78],
  [35, 88],
  [72, 83],
  [95, 71],
];

export function AmbientScene({ appearance }: { appearance: Appearance }) {
  const night = appearance === 'night';
  return (
    <View pointerEvents="none" style={styles.layer}>
      <View
        style={[
          styles.glow,
          styles.topGlow,
          { backgroundColor: night ? '#263252' : '#F8E7CC' },
        ]}
      />
      <View
        style={[
          styles.glow,
          styles.bottomGlow,
          { backgroundColor: night ? '#182D4A' : '#F9DDD1' },
        ]}
      />
      {stars.map(([left, top]) => (
        <View
          key={`${left}-${top}`}
          style={[
            styles.star,
            {
              left: `${left}%`,
              top: `${top}%`,
              backgroundColor: night ? '#F3C969' : '#C49176',
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  glow: { position: 'absolute', borderRadius: 999, opacity: 0.35 },
  topGlow: { width: 330, height: 330, top: -170, left: '18%' },
  bottomGlow: { width: 250, height: 250, bottom: -120, left: '-15%' },
  star: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
    opacity: 0.45,
  },
});

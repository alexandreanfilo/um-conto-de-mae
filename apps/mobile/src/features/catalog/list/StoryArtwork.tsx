import { Image, StyleSheet, Text, View } from 'react-native';
import type { ImageSourcePropType, ImageStyle, StyleProp } from 'react-native';

import type { Appearance } from '../../../theme/AppearanceContext';

interface StoryArtworkProps {
  appearance: Appearance;
  artworkUrl: string | null;
  label: string;
  style?: StyleProp<ImageStyle>;
}

export function StoryArtwork({
  appearance,
  artworkUrl,
  label,
  style,
}: StoryArtworkProps) {
  if (artworkUrl) {
    const source: ImageSourcePropType = { uri: artworkUrl };
    return (
      <Image
        accessibilityLabel={label}
        source={source}
        style={[styles.frame, style]}
      />
    );
  }

  const night = appearance === 'night';
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[
        styles.frame,
        styles.scene,
        { backgroundColor: night ? '#101B34' : '#DDEAF0' },
        style,
      ]}
    >
      <View
        style={[
          styles.moon,
          { backgroundColor: night ? '#F3C969' : '#E88D67' },
        ]}
      />
      <Text style={[styles.sparkle, styles.sparkleOne, night && styles.gold]}>
        ✦
      </Text>
      <Text style={[styles.sparkle, styles.sparkleTwo, night && styles.gold]}>
        ✧
      </Text>
      <View style={[styles.cloud, styles.cloudLeft]} />
      <View style={[styles.cloud, styles.cloudRight]} />
      <View style={[styles.hill, styles.hillBack, night && styles.nightHill]} />
      <View style={[styles.hill, styles.hillFront, night && styles.nightHillFront]} />
      <View style={styles.boatMast} />
      <View style={[styles.sail, night && styles.nightSail]} />
      <View style={styles.boat} />
      <View style={[styles.wave, styles.waveOne, night && styles.nightWave]} />
      <View style={[styles.wave, styles.waveTwo, night && styles.nightWaveTwo]} />
    </View>
  );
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
  gold: { color: '#F3C969' },
  hill: {
    borderTopLeftRadius: 180,
    borderTopRightRadius: 180,
    bottom: '10%',
    height: '28%',
    position: 'absolute',
    width: '94%',
  },
  hillBack: { backgroundColor: '#A5C7C2', left: '-18%', transform: [{ rotate: '-8deg' }] },
  hillFront: { backgroundColor: '#789E9A', right: '-20%', transform: [{ rotate: '9deg' }] },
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
  scene: { alignItems: 'center', justifyContent: 'center' },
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

import Slider from '@react-native-community/slider';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import type { StoryDetailResponse } from '@story/contracts';

import { ptBR } from '../../locales/pt-BR';
import type { PlaybackStatus } from './playback-adapter';

interface PlayerScreenProps {
  story: StoryDetailResponse;
  status: PlaybackStatus;
  onBack: () => void;
  onPlay: () => void;
  onPause: () => void;
  onSeek: (position: number) => void;
  onRetry: () => void;
}

function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function PlayerScreen({
  story,
  status,
  onBack,
  onPlay,
  onPause,
  onSeek,
  onRetry,
}: PlayerScreenProps) {
  const { width } = useWindowDimensions();
  const duration = status.duration;
  const canSeek = duration !== null && !status.error;
  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={[styles.content, width >= 720 && styles.wideContent]}>
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={styles.back}
        >
          <Text style={styles.backText}>{ptBR.backToStory}</Text>
        </Pressable>
        <View
          accessible
          accessibilityLabel={ptBR.nightIllustration}
          style={styles.scene}
        >
          <Text style={styles.stars}>✦ · ✧ · ✦</Text>
          <Text style={styles.moon}>☾</Text>
          <Text style={styles.horizon}>⌁ ⌁ ⌁</Text>
        </View>
        <Text style={styles.eyebrow}>{ptBR.nowPlaying}</Text>
        <Text accessibilityRole="header" style={styles.title}>
          {story.title}
        </Text>
        <Text style={styles.author}>{ptBR.authorCredit(story.author)}</Text>
        {status.loading && !status.error && (
          <Text accessibilityLiveRegion="polite" style={styles.state}>
            {ptBR.audioLoading}
          </Text>
        )}
        {status.error && (
          <View style={styles.error}>
            <Text accessibilityRole="alert" style={styles.state}>
              {ptBR.audioError}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onRetry}
              style={styles.retry}
            >
              <Text style={styles.controlText}>{ptBR.retryAudio}</Text>
            </Pressable>
          </View>
        )}
        <View style={styles.timeline}>
          <Slider
            accessibilityLabel={ptBR.seekAudio}
            disabled={!canSeek}
            maximumValue={duration ?? 1}
            minimumValue={0}
            minimumTrackTintColor="#F2C879"
            maximumTrackTintColor="#66728C"
            onSlidingComplete={onSeek}
            step={1}
            style={styles.slider}
            thumbTintColor="#F2C879"
            value={Math.min(status.position, duration ?? 1)}
          />
          <View style={styles.times}>
            <Text style={styles.time}>{clock(status.position)}</Text>
            <Text style={styles.time}>
              {duration === null ? ptBR.unknownDuration : clock(duration)}
            </Text>
          </View>
        </View>
        <View style={styles.controls}>
          <Pressable
            accessibilityLabel={ptBR.skipBack}
            accessibilityRole="button"
            disabled={!canSeek}
            onPress={() => onSeek(Math.max(0, status.position - 15))}
            style={[styles.skip, !canSeek && styles.disabled]}
          >
            <Text style={styles.controlText}>↶ 15</Text>
          </Pressable>
          <Pressable
            accessibilityLabel={
              status.playing ? ptBR.pauseAudio : ptBR.playAudio
            }
            accessibilityRole="button"
            onPress={status.playing ? onPause : onPlay}
            style={styles.mainControl}
          >
            <Text style={styles.mainControlText}>
              {status.playing ? 'Ⅱ' : '▶'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityLabel={ptBR.skipForward}
            accessibilityRole="button"
            disabled={!canSeek}
            onPress={() =>
              onSeek(Math.min(duration ?? 0, status.position + 15))
            }
            style={[styles.skip, !canSeek && styles.disabled]}
          >
            <Text style={styles.controlText}>15 ↷</Text>
          </Pressable>
        </View>
        <Text accessibilityLiveRegion="polite" style={styles.playbackState}>
          {status.error
            ? ptBR.audioUnavailable
            : status.loading
              ? ptBR.audioLoading
              : status.playing
                ? ptBR.audioPlaying
                : ptBR.audioPaused}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  author: { color: '#BCC9DC', fontSize: 15, textAlign: 'center' },
  back: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 44 },
  backText: { color: '#F2C879', fontSize: 16, fontWeight: '700' },
  content: { alignItems: 'center', flex: 1, gap: 12, width: '100%' },
  controlText: { color: '#F7F3E8', fontSize: 17, fontWeight: '700' },
  controls: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 24,
    justifyContent: 'center',
    marginTop: 8,
  },
  disabled: { opacity: 0.45 },
  error: { alignItems: 'center', gap: 8 },
  eyebrow: {
    color: '#F2C879',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  horizon: { color: '#52658C', fontSize: 36, marginTop: 24 },
  mainControl: {
    alignItems: 'center',
    backgroundColor: '#F2C879',
    borderRadius: 40,
    height: 72,
    justifyContent: 'center',
    width: 72,
  },
  mainControlText: { color: '#14213B', fontSize: 28, fontWeight: '700' },
  moon: { color: '#F9DE9C', fontSize: 100, lineHeight: 120 },
  playbackState: {
    color: '#D5DDEE',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  retry: {
    alignItems: 'center',
    backgroundColor: '#354A6E',
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 18,
  },
  scene: {
    alignItems: 'center',
    backgroundColor: '#192A49',
    borderRadius: 160,
    height: 260,
    justifyContent: 'center',
    marginVertical: 12,
    overflow: 'hidden',
    width: 260,
  },
  screen: {
    alignItems: 'center',
    backgroundColor: '#0A1326',
    flexGrow: 1,
    padding: 24,
  },
  skip: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    minWidth: 64,
  },
  slider: { height: 44, width: '100%' },
  stars: { color: '#F2C879', fontSize: 22 },
  state: { color: '#F7B7AD', fontSize: 14, textAlign: 'center' },
  time: { color: '#D5DDEE', fontSize: 14 },
  timeline: { marginTop: 12, maxWidth: 560, width: '100%' },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  title: {
    color: '#F7F3E8',
    fontSize: 29,
    fontWeight: '700',
    textAlign: 'center',
  },
  wideContent: { maxWidth: 640 },
});

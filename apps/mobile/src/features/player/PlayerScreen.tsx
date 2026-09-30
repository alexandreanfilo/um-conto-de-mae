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
import { useAppearance } from '../../theme/AppearanceContext';
import { StoryArtwork } from '../catalog/list/StoryArtwork';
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
  const wide = width >= 768;
  const { appearance, tokens } = useAppearance();
  const duration = status.duration;
  const canSeek = duration !== null && !status.error;

  return (
    <ScrollView
      style={[styles.page, { backgroundColor: tokens.background }]}
      contentContainerStyle={styles.pageContent}
    >
      <View style={[styles.shell, wide && styles.wideShell]}>
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={[
            styles.back,
            { backgroundColor: tokens.surface, borderColor: tokens.border },
          ]}
        >
          <Text style={[styles.backIcon, { color: tokens.accent }]}>←</Text>
          <Text
            style={[
              styles.backText,
              { color: tokens.text, fontFamily: tokens.labelFont },
            ]}
          >
            {ptBR.backToStory}
          </Text>
        </Pressable>

        <View
          style={[
            styles.player,
            {
              backgroundColor: tokens.surfaceRaised,
              borderColor: tokens.border,
            },
            wide && styles.widePlayer,
          ]}
        >
          <StoryArtwork
            appearance={appearance}
            artworkUrl={story.artworkUrl}
            label={ptBR.artworkFor(story.title)}
            style={styles.artwork}
          />

          <View style={styles.controlsPanel}>
            <View style={styles.storyHeading}>
              <Text style={[styles.eyebrow, { color: tokens.accent }]}>
                {ptBR.nowPlaying}
              </Text>
              <Text
                accessibilityRole="header"
                style={[
                  styles.title,
                  { color: tokens.text, fontFamily: tokens.headingFont },
                ]}
              >
                {story.title}
              </Text>
              <Text
                style={[
                  styles.author,
                  { color: tokens.textMuted, fontFamily: tokens.bodyFont },
                ]}
              >
                {ptBR.authorCredit(story.author)}
              </Text>
            </View>

            {status.loading && !status.error && (
              <Text
                accessibilityLiveRegion="polite"
                style={[styles.state, { color: tokens.textMuted }]}
              >
                {ptBR.audioLoading}
              </Text>
            )}
            {status.error && (
              <View
                style={[
                  styles.error,
                  {
                    backgroundColor: tokens.background,
                    borderColor: tokens.border,
                  },
                ]}
              >
                <Text accessibilityRole="alert" style={{ color: tokens.text }}>
                  {ptBR.audioError}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={onRetry}
                  style={[styles.retry, { backgroundColor: tokens.accent }]}
                >
                  <Text
                    style={[
                      styles.controlText,
                      {
                        color: tokens.accentText,
                        fontFamily: tokens.labelFont,
                      },
                    ]}
                  >
                    {ptBR.retryAudio}
                  </Text>
                </Pressable>
              </View>
            )}

            <View style={styles.timeline}>
              <Slider
                accessibilityLabel={ptBR.seekAudio}
                disabled={!canSeek}
                maximumValue={duration ?? 1}
                minimumValue={0}
                minimumTrackTintColor={tokens.accent}
                maximumTrackTintColor={tokens.border}
                onSlidingComplete={onSeek}
                step={1}
                style={styles.slider}
                thumbTintColor={tokens.accent}
                value={Math.min(status.position, duration ?? 1)}
              />
              <View style={styles.times}>
                <Text style={[styles.time, { color: tokens.textMuted }]}>
                  {clock(status.position)}
                </Text>
                <Text style={[styles.time, { color: tokens.textMuted }]}>
                  {duration === null ? ptBR.unknownDuration : clock(duration)}
                </Text>
              </View>
            </View>

            <View style={styles.controls}>
              <ControlButton
                accessibilityLabel={ptBR.skipBack}
                disabled={!canSeek}
                label="↶ 15"
                tokens={tokens}
                onPress={() => onSeek(Math.max(0, status.position - 15))}
              />
              <Pressable
                accessibilityLabel={
                  status.playing ? ptBR.pauseAudio : ptBR.playAudio
                }
                accessibilityRole="button"
                onPress={status.playing ? onPause : onPlay}
                style={[styles.mainControl, { backgroundColor: tokens.accent }]}
              >
                <Text
                  style={[styles.mainControlText, { color: tokens.accentText }]}
                >
                  {status.playing ? 'Ⅱ' : '▶'}
                </Text>
              </Pressable>
              <ControlButton
                accessibilityLabel={ptBR.skipForward}
                disabled={!canSeek}
                label="15 ↷"
                tokens={tokens}
                onPress={() =>
                  onSeek(Math.min(duration ?? 0, status.position + 15))
                }
              />
            </View>

            <Text
              accessibilityLiveRegion="polite"
              style={[
                styles.playbackState,
                { color: status.error ? tokens.accent : tokens.textMuted },
              ]}
            >
              {status.error
                ? ptBR.audioUnavailable
                : status.loading
                  ? ptBR.audioLoading
                  : status.playing
                    ? ptBR.audioPlaying
                    : ptBR.audioPaused}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function ControlButton({
  accessibilityLabel,
  disabled,
  label,
  tokens,
  onPress,
}: {
  accessibilityLabel: string;
  disabled: boolean;
  label: string;
  tokens: ReturnType<typeof useAppearance>['tokens'];
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.skip,
        { backgroundColor: tokens.background, borderColor: tokens.border },
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.controlText,
          { color: tokens.text, fontFamily: tokens.labelFont },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  artwork: { height: 320, maxWidth: 420 },
  author: { fontSize: 15, textAlign: 'center' },
  back: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 16,
  },
  backIcon: { fontSize: 20 },
  backText: { fontSize: 14 },
  controlText: { fontSize: 15, fontWeight: '600' },
  controls: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 18,
    justifyContent: 'center',
    marginTop: 8,
  },
  controlsPanel: { flex: 1, gap: 18, justifyContent: 'center', width: '100%' },
  disabled: { opacity: 0.45 },
  error: {
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    gap: 12,
    padding: 16,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  mainControl: {
    alignItems: 'center',
    borderRadius: 36,
    height: 72,
    justifyContent: 'center',
    width: 72,
  },
  mainControlText: { fontSize: 27, fontWeight: '700' },
  page: { flex: 1 },
  pageContent: { paddingHorizontal: 16, paddingVertical: 24 },
  playbackState: { fontSize: 14, textAlign: 'center' },
  player: {
    alignItems: 'center',
    borderRadius: 32,
    borderWidth: 1,
    gap: 22,
    padding: 20,
  },
  retry: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 18,
  },
  shell: { alignSelf: 'center', gap: 24, width: '100%' },
  skip: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 48,
    minWidth: 76,
    paddingHorizontal: 12,
  },
  slider: { height: 44, width: '100%' },
  storyHeading: { alignItems: 'center', gap: 6 },
  state: { fontSize: 14, textAlign: 'center' },
  time: { fontSize: 14 },
  timeline: { marginTop: 4, width: '100%' },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { fontSize: 32, fontWeight: '700', textAlign: 'center' },
  widePlayer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 40,
    padding: 40,
  },
  wideShell: { maxWidth: 1120 },
});

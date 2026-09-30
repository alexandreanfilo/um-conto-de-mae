import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { StoryDetailResponse } from '@story/contracts';

import { ptBR } from '../../locales/pt-BR';
import { useAppearance } from '../../theme/AppearanceContext';
import { StoryArtwork } from '../catalog/list/StoryArtwork';
import type { PlaybackStatus } from './playback-adapter';

interface PlaybackDockProps {
  story: StoryDetailResponse;
  status: PlaybackStatus;
  onPlay: () => void;
  onPause: () => void;
  onRetry: () => void;
  onOpenPlayer: () => void;
}

function clock(seconds: number | null) {
  if (seconds === null || !Number.isFinite(seconds))
    return ptBR.unknownDuration;
  const value = Math.max(0, Math.floor(seconds));
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}

export function PlaybackDock({
  story,
  status,
  onPlay,
  onPause,
  onRetry,
  onOpenPlayer,
}: PlaybackDockProps) {
  const { appearance, tokens } = useAppearance();
  const [focusedControl, setFocusedControl] = useState<
    'playback' | 'open' | null
  >(null);
  const progress =
    status.duration && status.duration > 0
      ? Math.min(1, Math.max(0, status.position / status.duration))
      : 0;
  const stateLabel = status.error
    ? ptBR.audioUnavailable
    : status.loading
      ? ptBR.audioLoading
      : status.playing
        ? ptBR.audioPlaying
        : ptBR.audioPaused;
  const playbackLabel = status.error
    ? ptBR.retryAudio
    : status.playing
      ? ptBR.pauseAudio
      : ptBR.playAudio;
  const onPlaybackPress = status.error
    ? onRetry
    : status.playing
      ? onPause
      : onPlay;

  return (
    <View style={[styles.area, { borderColor: tokens.border }]}>
      <View
        style={[
          styles.dock,
          { backgroundColor: tokens.surfaceRaised, borderColor: tokens.border },
        ]}
      >
        <StoryArtwork
          appearance={appearance}
          artworkUrl={story.artworkUrl}
          label={ptBR.artworkFor(story.title)}
          style={styles.artwork}
        />
        <View style={styles.identity}>
          <Text
            numberOfLines={1}
            style={[
              styles.title,
              { color: tokens.text, fontFamily: tokens.headingFont },
            ]}
          >
            {story.title}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.state, { color: tokens.textMuted }]}
          >
            {stateLabel}
          </Text>
          <View
            accessibilityLabel={ptBR.playbackProgress(
              clock(status.position),
              clock(status.duration),
            )}
            accessibilityRole="progressbar"
            accessibilityValue={{
              min: 0,
              max: 100,
              now: Math.round(progress * 100),
            }}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            style={[styles.progressTrack, { backgroundColor: tokens.border }]}
          >
            <View
              style={[
                styles.progress,
                { backgroundColor: tokens.accent, width: `${progress * 100}%` },
              ]}
            />
          </View>
        </View>
        <Pressable
          accessibilityLabel={playbackLabel}
          accessibilityRole="button"
          onBlur={() => setFocusedControl(null)}
          onFocus={() => setFocusedControl('playback')}
          onPress={onPlaybackPress}
          style={[
            styles.playButton,
            { backgroundColor: tokens.accent },
            focusedControl === 'playback' && {
              borderColor: tokens.text,
              borderWidth: 3,
            },
          ]}
        >
          <Text style={[styles.playIcon, { color: tokens.accentText }]}>
            {status.playing ? 'Ⅱ' : status.error ? '↻' : '▶'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel={ptBR.openPlayer}
          accessibilityRole="button"
          onBlur={() => setFocusedControl(null)}
          onFocus={() => setFocusedControl('open')}
          onPress={onOpenPlayer}
          style={[
            styles.openButton,
            { backgroundColor: tokens.background, borderColor: tokens.border },
            focusedControl === 'open' && {
              borderColor: tokens.accent,
              borderWidth: 3,
            },
          ]}
        >
          <Text style={[styles.openIcon, { color: tokens.text }]}>⌃</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { borderTopWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  artwork: { borderRadius: 14, height: 52, width: 52 },
  dock: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    maxWidth: 1200,
    minHeight: 76,
    padding: 10,
    width: '100%',
  },
  identity: { flex: 1, gap: 3, minWidth: 0 },
  openButton: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  openIcon: { fontSize: 22, fontWeight: '700' },
  playButton: {
    alignItems: 'center',
    borderRadius: 999,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  playIcon: { fontSize: 18, fontWeight: '700' },
  progress: { borderRadius: 99, height: '100%' },
  progressTrack: {
    borderRadius: 99,
    height: 4,
    marginTop: 2,
    overflow: 'hidden',
  },
  state: { fontSize: 12 },
  title: { fontSize: 14, fontWeight: '700' },
});

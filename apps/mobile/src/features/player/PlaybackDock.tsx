import { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { ViewStyle } from 'react-native';

import type { StorySummary } from '@story/contracts';

import { ptBR } from '../../locales/pt-BR';
import { useAppearance } from '../../theme/AppearanceContext';
import { StoryArtwork } from '../catalog/list/StoryArtwork';
import type { PlaybackStatus } from './playback-adapter';

interface PlaybackDockProps {
  story: StorySummary;
  status: PlaybackStatus;
  preview: boolean;
  previewLoading: boolean;
  previewError: boolean;
  onPlay: () => void;
  onPause: () => void;
  onRetry: () => void;
  onSeek: (position: number) => void;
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
  preview,
  previewLoading,
  previewError,
  onPlay,
  onPause,
  onRetry,
  onSeek,
  onOpenPlayer,
}: PlaybackDockProps) {
  const { appearance, tokens } = useAppearance();
  const { width } = useWindowDimensions();
  const [focusedControl, setFocusedControl] = useState<string | null>(null);
  const duration = status.duration ?? story.durationMs / 1000;
  const position = preview ? 0 : status.position;
  const progress =
    duration > 0 ? Math.min(1, Math.max(0, position / duration)) : 0;
  const stateLabel = preview
    ? previewError
      ? ptBR.previewUnavailable
      : previewLoading
        ? ptBR.storyLoading
        : ptBR.previewReady
    : status.error
      ? ptBR.audioUnavailable
      : status.loading
        ? ptBR.audioLoading
        : status.playing
          ? ptBR.audioPlaying
          : ptBR.audioPaused;
  const playbackLabel =
    previewError || status.error
      ? ptBR.retryAudio
      : status.playing && !preview
        ? ptBR.pauseAudio
        : ptBR.playAudio;
  const onPlaybackPress = preview
    ? onPlay
    : status.error
      ? onRetry
      : status.playing
        ? onPause
        : onPlay;
  const seekDisabled = preview || status.loading || status.error;

  function control(label: string, action: () => void, disabled = false) {
    return (
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onBlur={() => setFocusedControl(null)}
        onFocus={() => setFocusedControl(label)}
        onPress={action}
        style={[
          styles.control,
          { backgroundColor: tokens.surface, borderColor: tokens.border },
          disabled && styles.disabled,
          focusedControl === label && {
            borderColor: tokens.accent,
            borderWidth: 3,
          },
        ]}
      >
        <Text style={[styles.controlIcon, { color: tokens.text }]}>
          {label === ptBR.skipBack
            ? '↶'
            : label === ptBR.skipForward
              ? '↷'
              : '⌃'}
        </Text>
      </Pressable>
    );
  }

  return (
    <View
      style={[
        styles.dock,
        {
          backgroundColor:
            appearance === 'night'
              ? 'rgba(12,22,42,0.94)'
              : 'rgba(255,255,255,0.94)',
          borderColor: tokens.border,
          shadowColor: tokens.glow,
        },
        Platform.OS === 'web' &&
          ({ backdropFilter: 'blur(24px)' } as ViewStyle),
      ]}
    >
      <View style={styles.identityRow}>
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
              {
                color: tokens.text,
                fontFamily:
                  width >= 768 ? 'Quicksand_700Bold' : tokens.headingFont,
              },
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
        </View>
        {control(ptBR.openPlayer, onOpenPlayer, previewLoading)}
      </View>
      <View style={styles.timeline}>
        <Text style={[styles.time, { color: tokens.textMuted }]}>
          {clock(position)}
        </Text>
        <View
          accessibilityLabel={ptBR.playbackProgress(
            clock(position),
            clock(duration),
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
        <Text style={[styles.time, { color: tokens.textMuted }]}>
          {clock(duration)}
        </Text>
      </View>
      <View style={styles.controls}>
        {control(
          ptBR.skipBack,
          () => onSeek(Math.max(0, position - 15)),
          seekDisabled,
        )}
        <Pressable
          accessibilityLabel={playbackLabel}
          accessibilityRole="button"
          accessibilityState={{ disabled: previewLoading }}
          disabled={previewLoading}
          onBlur={() => setFocusedControl(null)}
          onFocus={() => setFocusedControl('playback')}
          onPress={onPlaybackPress}
          style={[
            styles.playButton,
            { backgroundColor: tokens.accent },
            previewLoading && styles.disabled,
            focusedControl === 'playback' && {
              borderColor: tokens.text,
              borderWidth: 3,
            },
          ]}
        >
          <Text style={[styles.playIcon, { color: tokens.accentText }]}>
            {previewError || status.error
              ? '↻'
              : status.playing && !preview
                ? 'Ⅱ'
                : '▶'}
          </Text>
        </Pressable>
        {control(
          ptBR.skipForward,
          () => onSeek(Math.min(duration, position + 15)),
          seekDisabled,
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  artwork: { borderRadius: 14, height: 52, width: 52 },
  control: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  controlIcon: { fontSize: 22, fontWeight: '700' },
  controls: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'center',
  },
  disabled: { opacity: 0.45 },
  dock: {
    alignSelf: 'center',
    borderRadius: 25,
    borderWidth: 1,
    gap: 7,
    maxWidth: 768,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 30,
    width: '94%',
  },
  identity: { flex: 1, gap: 2, minWidth: 0 },
  identityRow: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  playButton: {
    alignItems: 'center',
    borderRadius: 999,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  playIcon: { fontSize: 18, fontWeight: '700' },
  progress: { borderRadius: 99, height: '100%' },
  progressTrack: { borderRadius: 99, flex: 1, height: 4, overflow: 'hidden' },
  state: { fontSize: 12 },
  time: { fontSize: 11, minWidth: 34, textAlign: 'center' },
  timeline: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  title: { fontSize: 15, fontWeight: '700' },
});

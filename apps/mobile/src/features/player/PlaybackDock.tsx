import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StorySummary } from '@story/contracts';

import { ActionButton } from '../../components/StoryControls';
import { StoryCover } from '../../components/StoryCover';
import { ptBR } from '../../locales/pt-BR';
import { useAppearance } from '../../theme/AppearanceContext';
import type { PlaybackStatus } from './playback-adapter';
import { playbackClock, playbackLabel } from './playback-presentation';

interface PlaybackDockProps {
  story: StorySummary;
  status: PlaybackStatus;
  onPlay: () => void;
  onPause: () => void;
  onRetry: () => void;
  onOpenPlayer: () => void;
}

export function PlaybackDock({
  story,
  status,
  onPlay,
  onPause,
  onRetry,
  onOpenPlayer,
}: PlaybackDockProps) {
  const { tokens } = useAppearance();
  const [focused, setFocused] = useState(false);
  const duration = status.duration ?? story.durationMs / 1000;
  const label = status.error
    ? ptBR.retryAudio
    : status.ended
      ? ptBR.replayStory
      : status.playing
        ? ptBR.pauseAudio
        : ptBR.playAudio;
  return (
    <View
      style={[
        styles.outer,
        { backgroundColor: tokens.surface, borderColor: tokens.border },
      ]}
    >
      <View style={styles.dock}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={ptBR.openPlayer}
          onPress={onOpenPlayer}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.open,
            { borderColor: focused ? tokens.focus : 'transparent' },
          ]}
        >
          <StoryCover story={story} thumbnail style={styles.cover} />
          <View style={styles.copy}>
            <Text
              style={[
                styles.title,
                { color: tokens.text, fontFamily: tokens.labelFont },
              ]}
            >
              {story.title}
            </Text>
            <Text
              style={[
                styles.state,
                { color: tokens.textMuted, fontFamily: tokens.bodyFont },
              ]}
            >
              {ptBR.dockProgress(
                playbackLabel(status),
                playbackClock(status.position),
                playbackClock(duration),
              )}
            </Text>
          </View>
        </Pressable>
        <ActionButton
          compact
          label={status.error ? '↻' : status.playing ? 'Ⅱ' : '▶'}
          labelSize={20}
          accessibilityLabel={label}
          disabled={status.loading && !status.playing}
          onPress={status.error ? onRetry : status.playing ? onPause : onPlay}
          style={styles.control}
        />
        <ActionButton
          compact
          variant="soft"
          label="⌃"
          labelSize={24}
          accessibilityLabel={ptBR.openPlayer}
          onPress={onOpenPlayer}
          style={styles.control}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { borderTopWidth: 1, paddingHorizontal: 20, paddingVertical: 12 },
  dock: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  open: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    borderWidth: 2,
    borderRadius: 12,
  },
  cover: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  title: { fontSize: 16 },
  state: { fontSize: 12, lineHeight: 18 },
  control: { width: 48, minHeight: 48, paddingHorizontal: 0 },
});

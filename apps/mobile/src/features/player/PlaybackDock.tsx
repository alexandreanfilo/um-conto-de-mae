import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { StorySummary } from '@story/contracts';

import { ActionButton } from '../../components/StoryControls';
import { StoryCover } from '../../components/StoryCover';
import { ptBR } from '../../locales/pt-BR';
import { useAppearance } from '../../theme/AppearanceContext';
import type { PlaybackStatus } from './playback-adapter';
import {
  playbackAction,
  playbackClock,
  playbackLabel,
} from './playback-presentation';
import { SeekControl } from './SeekControl';

interface PlaybackDockProps {
  story: StorySummary;
  status: PlaybackStatus;
  onPlay: () => void;
  onPause: () => void;
  onRetry: () => void;
  onSeek: (position: number) => void;
  onOpenStory: () => void;
}

export function PlaybackDock({
  story,
  status,
  onPlay,
  onPause,
  onRetry,
  onSeek,
  onOpenStory,
}: PlaybackDockProps) {
  const { tokens } = useAppearance();
  const { width } = useWindowDimensions();
  const wide = width >= 768;
  const [focused, setFocused] = useState(false);
  const duration = status.duration ?? story.durationMs / 1000;
  const action = playbackAction(status);
  const canSeek =
    status.duration !== null &&
    duration > 0 &&
    !status.error &&
    !status.loading;
  const secondary = { color: tokens.textMuted, fontFamily: tokens.bodyFont };

  return (
    <View
      style={[
        styles.outer,
        { backgroundColor: tokens.surface, borderColor: tokens.border },
      ]}
    >
      <View style={styles.shell}>
        <View style={[styles.row, !wide && styles.stackedRow]}>
          <View style={[styles.identity, !wide && styles.stackedIdentity]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${ptBR.openPlayingStory}: ${story.title}`}
              onPress={onOpenStory}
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
                  numberOfLines={1}
                  style={[
                    styles.title,
                    { color: tokens.text, fontFamily: tokens.labelFont },
                  ]}
                >
                  {story.title}
                </Text>
                <Text
                  numberOfLines={1}
                  accessibilityLiveRegion="polite"
                  accessibilityRole={status.error ? 'alert' : undefined}
                  style={[styles.state, secondary]}
                >
                  {playbackLabel(status)}
                </Text>
              </View>
            </Pressable>
          </View>
          <View testID="dock-controls" style={styles.controls}>
            <ActionButton
              compact
              variant="soft"
              label={ptBR.skipBack}
              icon="rotate-ccw"
              iconOnly
              disabled={!canSeek}
              onPress={() => onSeek(Math.max(0, status.position - 15))}
              style={styles.skip}
            />
            <ActionButton
              compact
              label={action.label}
              icon={action.icon}
              iconOnly
              disabled={action.disabled}
              onPress={
                status.error ? onRetry : status.playing ? onPause : onPlay
              }
              style={styles.control}
            />
            <ActionButton
              compact
              variant="soft"
              label={ptBR.skipForward}
              icon="rotate-cw"
              iconOnly
              disabled={!canSeek}
              onPress={() => onSeek(Math.min(duration, status.position + 15))}
              style={styles.skip}
            />
          </View>
          {wide && (
            <View
              aria-hidden
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={styles.balance}
            />
          )}
        </View>
        <View style={styles.progress}>
          <Text style={[styles.time, secondary]}>
            {playbackClock(status.position)}
          </Text>
          <View style={styles.seek}>
            <SeekControl
              position={status.position}
              duration={duration}
              disabled={!canSeek}
              onSeek={onSeek}
            />
          </View>
          <Text style={[styles.time, secondary]}>
            {playbackClock(duration)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { borderTopWidth: 1, paddingHorizontal: 16, paddingVertical: 8 },
  shell: { width: '100%', maxWidth: 1240, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stackedRow: { flexDirection: 'column', gap: 0 },
  identity: { flex: 1, minWidth: 0 },
  stackedIdentity: { flex: 0, alignSelf: 'stretch' },
  balance: { flex: 1, minWidth: 0 },
  open: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    borderWidth: 2,
    borderRadius: 12,
  },
  cover: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontSize: 16 },
  state: { fontSize: 12, lineHeight: 18 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  control: { width: 48, minHeight: 48, paddingHorizontal: 0 },
  skip: { width: 44, minHeight: 44, paddingHorizontal: 0 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  seek: { flex: 1, minWidth: 44 },
  time: { fontSize: 12, lineHeight: 18 },
});

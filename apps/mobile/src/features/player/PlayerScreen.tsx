import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { StoryDetailResponse } from '@story/contracts';

import { ActionButton } from '../../components/StoryControls';
import { StoryCover } from '../../components/StoryCover';
import { ptBR } from '../../locales/pt-BR';
import { useAppearance } from '../../theme/AppearanceContext';
import type { PlaybackStatus } from './playback-adapter';
import { playbackClock, playbackLabel } from './playback-presentation';
import { SeekControl } from './SeekControl';

interface PlayerScreenProps {
  story: StoryDetailResponse;
  status: PlaybackStatus;
  onBack: () => void;
  onExplore: () => void;
  onPlay: () => void;
  onPause: () => void;
  onSeek: (position: number) => void;
  onRetry: () => void;
}

export function PlayerScreen({
  story,
  status,
  onBack,
  onExplore,
  onPlay,
  onPause,
  onSeek,
  onRetry,
}: PlayerScreenProps) {
  const { width } = useWindowDimensions();
  const wide = width >= 1000;
  const { tokens } = useAppearance();
  const duration = status.duration ?? story.durationMs / 1000;
  const completed = status.ended && !status.error;
  const canSeek = status.duration !== null && !status.error && !status.loading;
  const stateLabel = playbackLabel(status);
  const secondary = { color: tokens.textMuted, fontFamily: tokens.bodyFont };

  return (
    <View style={styles.page}>
      <View style={styles.shell}>
        <ActionButton
          compact
          variant="soft"
          label={ptBR.backToStory}
          icon="arrow-left"
          onPress={onBack}
          style={styles.back}
        />
        <View style={[styles.composition, wide && styles.wideComposition]}>
          <StoryCover
            story={story}
            active={status.playing && !status.loading && !status.error}
            playheadSeconds={completed ? undefined : status.position}
            style={[styles.artwork, wide && styles.wideArtwork]}
          />
          <View style={styles.controlsPanel}>
            <Text
              style={[
                styles.eyebrow,
                { color: tokens.accent, fontFamily: tokens.labelFont },
              ]}
            >
              {completed ? ptBR.completedHeading : ptBR.nowPlaying}
            </Text>
            <Text
              accessibilityRole="header"
              style={[
                styles.title,
                wide && styles.wideTitle,
                { color: tokens.text, fontFamily: tokens.headingFont },
              ]}
            >
              {story.title}
            </Text>
            <Text style={[styles.description, secondary]}>
              {completed
                ? ptBR.storySharingMessage
                : ptBR.authorCredit(story.author)}
            </Text>
            {status.error ? (
              <View style={[styles.feedback, { backgroundColor: tokens.chip }]}>
                <Text
                  accessibilityRole="alert"
                  style={[
                    styles.description,
                    { color: tokens.error, fontFamily: tokens.bodyFont },
                  ]}
                >
                  {ptBR.audioError}
                </Text>
                <ActionButton label={ptBR.retryAudio} onPress={onRetry} />
              </View>
            ) : (
              <>
                <View>
                  <SeekControl
                    position={status.position}
                    duration={duration}
                    disabled={!canSeek}
                    onSeek={onSeek}
                  />
                  <View style={styles.times}>
                    <Text style={[styles.time, secondary]}>
                      {playbackClock(status.position)}
                    </Text>
                    <Text style={[styles.time, secondary]}>
                      {playbackClock(duration)}
                    </Text>
                  </View>
                </View>
                {completed ? (
                  <ActionButton
                    label={ptBR.replayStory}
                    icon="rotate-ccw"
                    onPress={onPlay}
                  />
                ) : (
                  <View style={styles.controls}>
                    <ActionButton
                      variant="soft"
                      compact
                      label="15 s"
                      icon="rotate-ccw"
                      stacked
                      accessibilityLabel={ptBR.skipBack}
                      disabled={!canSeek}
                      onPress={() => onSeek(Math.max(0, status.position - 15))}
                      style={styles.skip}
                    />
                    <ActionButton
                      label={status.playing ? ptBR.pauseAudio : ptBR.playAudio}
                      icon={status.playing ? 'pause' : 'play'}
                      iconOnly
                      labelSize={30}
                      accessibilityLabel={
                        status.playing ? ptBR.pauseAudio : ptBR.playAudio
                      }
                      disabled={status.loading && !status.playing}
                      onPress={status.playing ? onPause : onPlay}
                      style={styles.mainControl}
                    />
                    <ActionButton
                      variant="soft"
                      compact
                      label="15 s"
                      icon="rotate-cw"
                      stacked
                      accessibilityLabel={ptBR.skipForward}
                      disabled={!canSeek}
                      onPress={() =>
                        onSeek(Math.min(duration, status.position + 15))
                      }
                      style={styles.skip}
                    />
                  </View>
                )}
              </>
            )}
            <Text
              accessibilityLiveRegion="polite"
              style={[styles.state, secondary]}
            >
              {stateLabel}
            </Text>
            <Text style={[styles.description, secondary]}>
              {completed
                ? ptBR.storyFinishedMessage
                : ptBR.storyListeningMessage}
            </Text>
            <ActionButton
              variant="soft"
              label={completed ? ptBR.backToCatalog : ptBR.exploreStories}
              icon="book"
              onPress={onExplore}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 24, paddingBottom: 40 },
  shell: { width: '100%', maxWidth: 1200, alignSelf: 'center', gap: 28 },
  back: { alignSelf: 'flex-start' },
  composition: { gap: 28 },
  wideComposition: {
    flexDirection: 'row',
    gap: 80,
    alignItems: 'center',
    paddingTop: 16,
  },
  artwork: {
    height: 300,
    borderTopLeftRadius: 160,
    borderTopRightRadius: 160,
    borderBottomLeftRadius: 38,
    borderBottomRightRadius: 38,
  },
  wideArtwork: {
    width: '46%',
    height: 550,
    borderTopLeftRadius: 240,
    borderTopRightRadius: 240,
  },
  controlsPanel: { flex: 1, minWidth: 0, gap: 20 },
  eyebrow: { fontSize: 12, letterSpacing: 1.3, textTransform: 'uppercase' },
  title: { fontSize: 36, lineHeight: 42 },
  wideTitle: { fontSize: 46, lineHeight: 52 },
  description: { fontSize: 15, lineHeight: 23 },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  time: { fontSize: 14 },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  mainControl: {
    width: 88,
    height: 88,
    borderRadius: 44,
    paddingHorizontal: 0,
  },
  skip: { minWidth: 64, paddingHorizontal: 4 },
  state: { fontSize: 14, textAlign: 'center' },
  feedback: { padding: 20, borderRadius: 24, gap: 16 },
});

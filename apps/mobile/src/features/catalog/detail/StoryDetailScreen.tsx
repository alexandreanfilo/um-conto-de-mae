import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { StoryDetailResponse } from '@story/contracts';

import { ActionButton } from '../../../components/StoryControls';
import { StoryCover } from '../../../components/StoryCover';
import { ptBR } from '../../../locales/pt-BR';
import { ApiClientError, catalogApi } from '../../../services/api/client';
import { useAppearance } from '../../../theme/AppearanceContext';
import type { PlaybackStatus } from '../../player/playback-adapter';
import { playbackAction } from '../../player/playback-presentation';

interface StoryDetailScreenProps {
  id: string;
  playbackStatus: PlaybackStatus | null;
  onBack: () => void;
  onListen: (story: StoryDetailResponse) => void;
}

export function StoryDetailScreen({
  id,
  playbackStatus,
  onBack,
  onListen,
}: StoryDetailScreenProps) {
  const { width } = useWindowDimensions();
  const wide = width >= 1000;
  const { tokens } = useAppearance();
  const [story, setStory] = useState<StoryDetailResponse | null>(null);
  const [status, setStatus] = useState<
    'loading' | 'ready' | 'missing' | 'error'
  >('loading');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    void catalogApi.story(id).then(
      (value) => {
        if (active) {
          setStory(value);
          setStatus('ready');
        }
      },
      (cause) => {
        if (active)
          setStatus(
            cause instanceof ApiClientError && cause.status === 404
              ? 'missing'
              : 'error',
          );
      },
    );
    return () => {
      active = false;
    };
  }, [id, reload]);

  const body = { color: tokens.textMuted, fontFamily: tokens.bodyFont };
  const action = playbackAction(playbackStatus);
  return (
    <View testID="story-detail" style={styles.page}>
      <View style={styles.shell}>
        <ActionButton
          compact
          variant="soft"
          label={ptBR.backToCatalog}
          icon="arrow-left"
          onPress={onBack}
          style={styles.back}
        />
        {status === 'loading' && (
          <Text accessibilityLiveRegion="polite" style={[styles.body, body]}>
            {ptBR.storyLoading}
          </Text>
        )}
        {status === 'missing' && (
          <Text accessibilityRole="alert" style={[styles.body, body]}>
            {ptBR.storyMissing}
          </Text>
        )}
        {status === 'error' && (
          <View style={styles.feedback}>
            <Text accessibilityRole="alert" style={[styles.body, body]}>
              {ptBR.storyError}
            </Text>
            <ActionButton
              label={ptBR.retry}
              onPress={() => setReload((value) => value + 1)}
            />
          </View>
        )}
        {status === 'ready' && story && (
          <>
            <View style={[styles.detail, wide && styles.wideDetail]}>
              <StoryCover
                story={story}
                style={[styles.artwork, wide && styles.wideArtwork]}
              />
              <View style={styles.copy}>
                <Text
                  style={[
                    styles.eyebrow,
                    { color: tokens.accent, fontFamily: tokens.labelFont },
                  ]}
                >
                  {ptBR.storyInvitation}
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
                <View style={styles.categories}>
                  <View style={[styles.tag, { backgroundColor: tokens.chip }]}>
                    <Text
                      style={[
                        styles.tagText,
                        { color: tokens.text, fontFamily: tokens.labelFont },
                      ]}
                    >
                      {ptBR.durationClock(story.durationMs)}
                    </Text>
                  </View>
                  {story.categories.map((category) => (
                    <View
                      key={category.id}
                      style={[styles.tag, { backgroundColor: tokens.chip }]}
                    >
                      <Text
                        style={[
                          styles.tagText,
                          { color: tokens.text, fontFamily: tokens.labelFont },
                        ]}
                      >
                        {ptBR.categoryLabel(
                          category.dimension,
                          category.slug,
                          category.name,
                        )}
                      </Text>
                    </View>
                  ))}
                </View>
                <Text style={[styles.synopsis, body]}>{story.synopsis}</Text>
                <Text style={[styles.body, body]}>
                  {ptBR.authorCredit(story.author)}
                </Text>
                <ActionButton
                  label={action.label}
                  icon={action.icon}
                  disabled={action.disabled}
                  onPress={() => onListen(story)}
                />
              </View>
            </View>
            <View style={[styles.credits, { borderColor: tokens.border }]}>
              <Text
                style={[
                  styles.creditTitle,
                  { color: tokens.text, fontFamily: tokens.labelFont },
                ]}
              >
                {ptBR.creditsHeading}
              </Text>
              <Text style={[styles.body, body]}>
                {ptBR.sourceCredit(story.sourceCredit)}
              </Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 24, paddingBottom: 40 },
  shell: { width: '100%', maxWidth: 1240, alignSelf: 'center', gap: 24 },
  back: { alignSelf: 'flex-start' },
  detail: { gap: 28 },
  wideDetail: { flexDirection: 'row', alignItems: 'center', gap: 64 },
  artwork: {
    height: 300,
    borderTopLeftRadius: 160,
    borderTopRightRadius: 160,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  wideArtwork: {
    height: 560,
    width: '48%',
    borderTopLeftRadius: 240,
    borderTopRightRadius: 240,
  },
  copy: { flex: 1, minWidth: 0, gap: 22 },
  title: { fontSize: 36, lineHeight: 42 },
  wideTitle: { fontSize: 48, lineHeight: 54 },
  eyebrow: { fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { borderRadius: 24, paddingVertical: 10, paddingHorizontal: 14 },
  tagText: { fontSize: 14 },
  synopsis: { fontSize: 18, lineHeight: 28 },
  body: { fontSize: 15, lineHeight: 23 },
  credits: { borderTopWidth: 1, paddingTop: 24, gap: 10 },
  creditTitle: { fontSize: 16 },
  feedback: { gap: 16, paddingVertical: 24 },
});

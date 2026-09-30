import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import type { StoryDetailResponse } from '@story/contracts';

import { ptBR } from '../../../locales/pt-BR';
import { ApiClientError, catalogApi } from '../../../services/api/client';
import { useAppearance } from '../../../theme/AppearanceContext';
import { StoryArtwork } from '../list/StoryArtwork';

interface StoryDetailScreenProps {
  id: string;
  onBack: () => void;
  onListen: (story: StoryDetailResponse) => void;
}

export function StoryDetailScreen({
  id,
  onBack,
  onListen,
}: StoryDetailScreenProps) {
  const { width } = useWindowDimensions();
  const wide = width >= 768;
  const { appearance, tokens } = useAppearance();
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

  return (
    <ScrollView
      style={[styles.page, { backgroundColor: tokens.background }]}
      contentContainerStyle={styles.pageContent}
    >
      <View style={[styles.shell, wide && styles.wideShell]}>
        <Pressable
          accessibilityLabel={ptBR.backToCatalog}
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
            {ptBR.backToCatalog}
          </Text>
        </Pressable>

        {status === 'loading' && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.messageText, { color: tokens.textMuted }]}
          >
            {ptBR.storyLoading}
          </Text>
        )}
        {status === 'missing' && (
          <Text
            accessibilityRole="alert"
            style={[styles.messageText, { color: tokens.text }]}
          >
            {ptBR.storyMissing}
          </Text>
        )}
        {status === 'error' && (
          <View
            style={[
              styles.message,
              { backgroundColor: tokens.surface, borderColor: tokens.border },
            ]}
          >
            <Text accessibilityRole="alert" style={{ color: tokens.text }}>
              {ptBR.storyError}
            </Text>
            <ActionButton
              label={ptBR.retry}
              tokens={tokens}
              onPress={() => setReload((value) => value + 1)}
            />
          </View>
        )}
        {status === 'ready' && story && (
          <View
            style={[
              styles.detail,
              {
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
              },
              wide && styles.wideDetail,
            ]}
          >
            <StoryArtwork
              appearance={appearance}
              artworkUrl={story.artworkUrl}
              label={ptBR.artworkFor(story.title)}
              style={[styles.artwork, wide && styles.wideArtwork]}
            />
            <View style={[styles.copy, wide && styles.wideCopy]}>
              <Text style={[styles.eyebrow, { color: tokens.accent }]}>
                {ptBR.storyDetails}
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
              <View style={styles.metadata}>
                <Text
                  style={[
                    styles.meta,
                    { color: tokens.text, fontFamily: tokens.labelFont },
                  ]}
                >
                  {ptBR.durationMinutes(Math.ceil(story.durationMs / 60_000))}
                </Text>
                <Text style={{ color: tokens.textMuted }}>·</Text>
                <Text style={[styles.meta, { color: tokens.textMuted }]}>
                  {ptBR.authorCredit(story.author)}
                </Text>
              </View>
              <Text
                style={[
                  styles.synopsis,
                  { color: tokens.textMuted, fontFamily: tokens.bodyFont },
                ]}
              >
                {story.synopsis}
              </Text>
              <Text
                style={[
                  styles.source,
                  { color: tokens.textMuted, fontFamily: tokens.bodyFont },
                ]}
              >
                {ptBR.sourceCredit(story.sourceCredit)}
              </Text>
              <View style={styles.categories}>
                {story.categories.map((category) => (
                  <View
                    key={category.id}
                    style={[
                      styles.category,
                      {
                        backgroundColor: tokens.chip,
                        borderColor: tokens.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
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
              <ActionButton
                label={ptBR.listenToStory}
                tokens={tokens}
                onPress={() => onListen(story)}
              />
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function ActionButton({
  label,
  tokens,
  onPress,
}: {
  label: string;
  tokens: ReturnType<typeof useAppearance>['tokens'];
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.actionButton, { backgroundColor: tokens.accent }]}
    >
      <Text
        style={[
          styles.actionText,
          { color: tokens.accentText, fontFamily: tokens.labelFont },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 24,
  },
  actionText: { fontSize: 15, fontWeight: '600' },
  artwork: { height: 250 },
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
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  category: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  categoryText: { fontSize: 13 },
  copy: { gap: 16 },
  detail: { borderRadius: 32, borderWidth: 1, gap: 24, padding: 16 },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1.2 },
  message: { borderRadius: 24, borderWidth: 1, gap: 16, padding: 24 },
  messageText: { fontSize: 16, paddingVertical: 20 },
  meta: { fontSize: 14 },
  metadata: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  page: { flex: 1 },
  pageContent: { paddingHorizontal: 16, paddingVertical: 24 },
  shell: { alignSelf: 'center', gap: 24, width: '100%' },
  source: { fontSize: 13, lineHeight: 20 },
  synopsis: { fontSize: 17, lineHeight: 27 },
  title: { fontSize: 34, fontWeight: '700', lineHeight: 42 },
  wideArtwork: { height: 500, width: '45%' },
  wideCopy: { flex: 1, justifyContent: 'center', padding: 20 },
  wideDetail: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    padding: 20,
  },
  wideShell: { maxWidth: 1200 },
});

import { useEffect, useState } from 'react';
import {
  Image,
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
    <ScrollView contentContainerStyle={styles.screen}>
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={styles.back}
      >
        <Text style={styles.backText}>{ptBR.backToCatalog}</Text>
      </Pressable>
      {status === 'loading' && <Text>{ptBR.storyLoading}</Text>}
      {status === 'missing' && (
        <Text accessibilityRole="alert">{ptBR.storyMissing}</Text>
      )}
      {status === 'error' && (
        <View style={styles.message}>
          <Text accessibilityRole="alert">{ptBR.storyError}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setReload((value) => value + 1)}
            style={styles.back}
          >
            <Text style={styles.backText}>{ptBR.retry}</Text>
          </Pressable>
        </View>
      )}
      {status === 'ready' && story && (
        <View style={[styles.detail, width >= 720 && styles.wideDetail]}>
          {story.artworkUrl ? (
            <Image
              accessibilityLabel={ptBR.artworkFor(story.title)}
              source={{ uri: story.artworkUrl }}
              style={[styles.artwork, width >= 720 && styles.wideArtwork]}
            />
          ) : (
            <View
              accessibilityLabel={ptBR.artworkFor(story.title)}
              style={[styles.placeholder, width >= 720 && styles.wideArtwork]}
            >
              <Text style={styles.moon}>☾</Text>
            </View>
          )}
          <View style={[styles.copy, width >= 720 && styles.wideCopy]}>
            <Text accessibilityRole="header" style={styles.title}>
              {story.title}
            </Text>
            <Text style={styles.meta}>
              {ptBR.durationMinutes(Math.ceil(story.durationMs / 60_000))}
            </Text>
            <Text style={styles.synopsis}>{story.synopsis}</Text>
            <Text>{ptBR.authorCredit(story.author)}</Text>
            <Text>{ptBR.sourceCredit(story.sourceCredit)}</Text>
            <View style={styles.categories}>
              {story.categories.map((category) => (
                <Text key={category.id} style={styles.category}>
                  {ptBR.categoryLabel(
                    category.dimension,
                    category.slug,
                    category.name,
                  )}
                </Text>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => onListen(story)}
              style={styles.listen}
            >
              <Text style={styles.listenText}>{ptBR.listenToStory}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  artwork: { borderRadius: 16, height: 260, width: '100%' },
  back: { justifyContent: 'center', minHeight: 44 },
  backText: { color: '#243E63', fontSize: 16, fontWeight: '700' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  category: {
    backgroundColor: '#F3C969',
    borderRadius: 12,
    color: '#243E63',
    padding: 10,
  },
  copy: { flex: 1, gap: 16 },
  detail: { gap: 24 },
  listen: {
    alignItems: 'center',
    backgroundColor: '#243E63',
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 48,
  },
  listenText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  message: { gap: 12 },
  meta: { color: '#45576F' },
  moon: { color: '#243E63', fontSize: 100 },
  placeholder: {
    alignItems: 'center',
    backgroundColor: '#DCE6EE',
    borderRadius: 16,
    height: 260,
    justifyContent: 'center',
  },
  screen: { backgroundColor: '#FAF7F2', gap: 24, padding: 24 },
  synopsis: { color: '#243E63', fontSize: 17, lineHeight: 26 },
  title: { color: '#243E63', fontSize: 30, fontWeight: '700' },
  wideArtwork: { width: 320 },
  wideCopy: { maxWidth: 600 },
  wideDetail: { flexDirection: 'row' },
});

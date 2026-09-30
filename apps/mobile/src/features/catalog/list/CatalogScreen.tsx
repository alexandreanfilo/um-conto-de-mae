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

import type {
  CategoryDimension,
  PublicCategoriesResponse,
  StoryListResponse,
  StorySummary,
} from '@story/contracts';

import { ptBR } from '../../../locales/pt-BR';
import { catalogApi } from '../../../services/api/client';

type Filters = Record<CategoryDimension, string | null>;
const dimensions: CategoryDimension[] = [
  'EMOTION',
  'TIME_OF_DAY',
  'CLASSIC_CHARACTER',
];
const emptyFilters: Filters = {
  EMOTION: null,
  TIME_OF_DAY: null,
  CLASSIC_CHARACTER: null,
};

interface CatalogScreenProps {
  onAdultAccount: () => void;
  onOpenStory: (id: string) => void;
  signedIn: boolean;
}

export function CatalogScreen({
  onAdultAccount,
  onOpenStory,
  signedIn,
}: CatalogScreenProps) {
  const { width } = useWindowDimensions();
  const [categories, setCategories] = useState<PublicCategoriesResponse | null>(
    null,
  );
  const [categoryError, setCategoryError] = useState(false);
  const [categoryReload, setCategoryReload] = useState(0);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<StoryListResponse | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [storyReload, setStoryReload] = useState(0);

  useEffect(() => {
    let active = true;
    setCategoryError(false);
    void catalogApi.categories().then(
      (value) => {
        if (active) setCategories(value);
      },
      () => {
        if (active) setCategoryError(true);
      },
    );
    return () => {
      active = false;
    };
  }, [categoryReload]);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    void catalogApi
      .stories({
        page,
        emotion: filters.EMOTION ?? undefined,
        timeOfDay: filters.TIME_OF_DAY ?? undefined,
        classicCharacter: filters.CLASSIC_CHARACTER ?? undefined,
      })
      .then(
        (value) => {
          if (active) {
            setResult(value);
            setStatus('ready');
          }
        },
        () => {
          if (active) setStatus('error');
        },
      );
    return () => {
      active = false;
    };
  }, [filters, page, storyReload]);

  function selectFilter(dimension: CategoryDimension, slug: string | null) {
    setFilters((current) => ({ ...current, [dimension]: slug }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(emptyFilters);
    setPage(1);
  }

  const pageCount = result
    ? Math.max(1, Math.ceil(result.total / result.pageSize))
    : 1;

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          {ptBR.applicationTitle}
        </Text>
        <ActionButton label={ptBR.adultAccount} onPress={onAdultAccount} />
      </View>
      {signedIn && <Text>{ptBR.signedIn}</Text>}
      <Text accessibilityRole="header" style={styles.heading}>
        {ptBR.findStory}
      </Text>
      {categoryError && (
        <View>
          <Text accessibilityRole="alert">{ptBR.catalogError}</Text>
          <ActionButton
            label={ptBR.retry}
            onPress={() => setCategoryReload((value) => value + 1)}
          />
        </View>
      )}
      {!categories && !categoryError && <Text>{ptBR.filtersLoading}</Text>}
      {categories && (
        <View style={styles.filters}>
          {dimensions.map((dimension) => (
            <View key={dimension} style={styles.filterGroup}>
              <Text style={styles.filterLabel}>
                {ptBR.dimensions[dimension]}
              </Text>
              <View style={styles.choices}>
                <FilterButton
                  accessibilityLabel={`${ptBR.dimensions[dimension]}: ${ptBR.allCategories}`}
                  label={ptBR.allCategories}
                  selected={filters[dimension] === null}
                  onPress={() => selectFilter(dimension, null)}
                />
                {categories[dimension].map((category) => (
                  <FilterButton
                    accessibilityLabel={`${ptBR.dimensions[dimension]}: ${ptBR.categoryLabel(dimension, category.slug, category.name)}`}
                    key={category.id}
                    label={ptBR.categoryLabel(
                      dimension,
                      category.slug,
                      category.name,
                    )}
                    selected={filters[dimension] === category.slug}
                    onPress={() => selectFilter(dimension, category.slug)}
                  />
                ))}
              </View>
            </View>
          ))}
          <ActionButton label={ptBR.clearFilters} onPress={clearFilters} />
        </View>
      )}
      {status === 'loading' && <Text>{ptBR.catalogLoading}</Text>}
      {status === 'error' && (
        <View>
          <Text accessibilityRole="alert">{ptBR.catalogError}</Text>
          <ActionButton
            label={ptBR.retry}
            onPress={() => setStoryReload((value) => value + 1)}
          />
        </View>
      )}
      {status === 'ready' && result && result.items.length === 0 && (
        <View style={styles.empty}>
          <Text>{ptBR.catalogEmpty}</Text>
          <ActionButton label={ptBR.clearFilters} onPress={clearFilters} />
        </View>
      )}
      {status === 'ready' && result && result.items.length > 0 && (
        <>
          <View style={styles.cards}>
            {result.items.map((story) => (
              <StoryCard
                key={story.id}
                onPress={() => onOpenStory(story.id)}
                story={story}
                wide={width >= 720}
              />
            ))}
          </View>
          <View style={styles.pagination}>
            <ActionButton
              disabled={page <= 1}
              label={ptBR.previousPage}
              onPress={() => setPage((value) => value - 1)}
            />
            <Text>{ptBR.pageLabel(page, pageCount)}</Text>
            <ActionButton
              disabled={page >= pageCount}
              label={ptBR.nextPage}
              onPress={() => setPage((value) => value + 1)}
            />
          </View>
        </>
      )}
    </ScrollView>
  );
}

function StoryCard({
  story,
  wide,
  onPress,
}: {
  story: StorySummary;
  wide: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={ptBR.openStory(story.title)}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.card, wide && styles.wideCard]}
    >
      {story.artworkUrl ? (
        <Image
          accessibilityLabel={ptBR.artworkFor(story.title)}
          source={{ uri: story.artworkUrl }}
          style={styles.artwork}
        />
      ) : (
        <View
          accessibilityLabel={ptBR.artworkFor(story.title)}
          style={styles.artworkPlaceholder}
        >
          <Text style={styles.moon}>☾</Text>
        </View>
      )}
      <Text style={styles.cardTitle}>{story.title}</Text>
      <Text>{story.author}</Text>
      <Text>{ptBR.durationMinutes(Math.ceil(story.durationMs / 60_000))}</Text>
    </Pressable>
  );
}

function ActionButton({
  disabled = false,
  label,
  onPress,
}: {
  disabled?: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.actionButton, disabled && styles.disabled]}
    >
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

function FilterButton({
  accessibilityLabel,
  label,
  onPress,
  selected,
}: {
  accessibilityLabel: string;
  label: string;
  onPress: () => void;
  selected: boolean;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.filterButton, selected && styles.filterSelected]}
    >
      <Text style={styles.filterText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  actionButton: {
    borderColor: '#243E63',
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 14,
  },
  actionText: { color: '#243E63', fontWeight: '600' },
  artwork: { borderRadius: 12, height: 130, width: '100%' },
  artworkPlaceholder: {
    alignItems: 'center',
    backgroundColor: '#DCE6EE',
    borderRadius: 12,
    height: 130,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    gap: 8,
    padding: 14,
    width: '100%',
  },
  cardTitle: { color: '#243E63', fontSize: 20, fontWeight: '700' },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  disabled: { opacity: 0.45 },
  empty: { gap: 12 },
  filterButton: {
    borderColor: '#A2ADB7',
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 14,
  },
  filterGroup: { gap: 8 },
  filterLabel: { color: '#243E63', fontSize: 16, fontWeight: '700' },
  filterSelected: { backgroundColor: '#F3C969', borderColor: '#243E63' },
  filterText: { color: '#243E63' },
  filters: { gap: 16 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heading: { color: '#243E63', fontSize: 28, fontWeight: '700' },
  moon: { color: '#243E63', fontSize: 64 },
  pagination: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  screen: { backgroundColor: '#FAF7F2', gap: 24, padding: 24 },
  title: { color: '#243E63', fontSize: 24, fontWeight: '700' },
  wideCard: { width: '48%' },
});

import { useEffect, useState } from 'react';
import {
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
import { useAppearance } from '../../../theme/AppearanceContext';
import { catalogApi } from '../../../services/api/client';
import { StoryArtwork } from './StoryArtwork';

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
  const wide = width >= 768;
  const { appearance, setAppearance, tokens } = useAppearance();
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
  const featuredStory = result?.items[0];
  const supportingStories = result?.items.slice(1) ?? [];
  const welcome = appearance === 'night' ? ptBR.nightWelcome : ptBR.dayWelcome;
  const welcomeParts = welcome.split(ptBR.welcomeHighlight);

  return (
    <ScrollView
      style={[styles.page, { backgroundColor: tokens.background }]}
      contentContainerStyle={styles.pageContent}
    >
      <View style={[styles.shell, wide && styles.wideShell]}>
        <View
          style={[
            styles.header,
            wide ? styles.wideHeader : styles.mobileHeader,
          ]}
        >
          <View style={styles.brand}>
            <View
              style={[styles.brandMark, { backgroundColor: tokens.surface }]}
            >
              <Text style={[styles.brandMarkText, { color: tokens.accent }]}>
                ✦
              </Text>
            </View>
            <Text
              accessibilityRole="header"
              style={[
                styles.brandTitle,
                { color: tokens.text, fontFamily: tokens.headingFont },
              ]}
            >
              {ptBR.applicationTitle}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <View
              accessibilityLabel={ptBR.appearanceLabel}
              accessibilityRole="radiogroup"
              style={styles.themeOptions}
            >
              <ThemeOption
                accessibilityLabel={ptBR.themeDay}
                visibleLabel={wide ? ptBR.themeDay : ptBR.themeDayShort}
                selected={appearance === 'day'}
                tokens={tokens}
                onPress={() => setAppearance('day')}
              />
              <ThemeOption
                accessibilityLabel={ptBR.themeNight}
                visibleLabel={wide ? ptBR.themeNight : ptBR.themeNightShort}
                selected={appearance === 'night'}
                tokens={tokens}
                onPress={() => setAppearance('night')}
              />
            </View>
            <ActionButton
              accessibilityLabel={ptBR.adultAccount}
              compact={!wide}
              label={wide ? ptBR.adultAccount : ptBR.adultAccountShort}
              tokens={tokens}
              onPress={onAdultAccount}
            />
          </View>
        </View>

        {signedIn && (
          <Text style={[styles.signedIn, { color: tokens.textMuted }]}>
            {ptBR.signedIn}
          </Text>
        )}

        <View style={styles.welcome}>
          <Text style={[styles.welcomeEyebrow, { color: tokens.accent }]}>
            {ptBR.findStory}
          </Text>
          <Text
            accessibilityRole="header"
            style={[
              styles.welcomeTitle,
              wide && styles.wideWelcomeTitle,
              { color: tokens.text, fontFamily: tokens.headingFont },
            ]}
          >
            {welcomeParts[0]}
            <Text style={{ color: tokens.accent }}>
              {ptBR.welcomeHighlight}
            </Text>
            {welcomeParts[1]}
          </Text>
          <Text
            style={[
              styles.welcomeDescription,
              { color: tokens.textMuted, fontFamily: tokens.bodyFont },
            ]}
          >
            {appearance === 'night'
              ? ptBR.nightDescription
              : ptBR.dayDescription}
          </Text>
        </View>

        {categoryError && (
          <View style={styles.message}>
            <Text accessibilityRole="alert" style={{ color: tokens.text }}>
              {ptBR.catalogError}
            </Text>
            <ActionButton
              label={ptBR.retry}
              tokens={tokens}
              onPress={() => setCategoryReload((value) => value + 1)}
            />
          </View>
        )}
        {!categories && !categoryError && (
          <Text style={{ color: tokens.textMuted }}>{ptBR.filtersLoading}</Text>
        )}
        {categories && (
          <View style={[styles.filters, wide && styles.wideFilters]}>
            {dimensions.map((dimension) => (
              <View key={dimension} style={styles.filterGroup}>
                <Text
                  style={[
                    styles.filterLabel,
                    { color: tokens.text, fontFamily: tokens.labelFont },
                  ]}
                >
                  {ptBR.dimensions[dimension]}
                </Text>
                <ScrollView
                  horizontal={!wide}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.choices}
                >
                  <FilterButton
                    accessibilityLabel={`${ptBR.dimensions[dimension]}: ${ptBR.allCategories}`}
                    label={ptBR.allCategories}
                    selected={filters[dimension] === null}
                    tokens={tokens}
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
                      tokens={tokens}
                      onPress={() => selectFilter(dimension, category.slug)}
                    />
                  ))}
                </ScrollView>
              </View>
            ))}
            <ActionButton
              label={ptBR.clearFilters}
              tokens={tokens}
              onPress={clearFilters}
            />
          </View>
        )}

        {status === 'loading' && (
          <Text
            accessibilityLiveRegion="polite"
            style={{ color: tokens.textMuted }}
          >
            {ptBR.catalogLoading}
          </Text>
        )}
        {status === 'error' && (
          <View style={styles.message}>
            <Text accessibilityRole="alert" style={{ color: tokens.text }}>
              {ptBR.catalogError}
            </Text>
            <ActionButton
              label={ptBR.retry}
              tokens={tokens}
              onPress={() => setStoryReload((value) => value + 1)}
            />
          </View>
        )}
        {status === 'ready' && result && result.items.length === 0 && (
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: tokens.text }]}>
              {ptBR.catalogEmpty}
            </Text>
            <ActionButton
              label={ptBR.clearFilters}
              tokens={tokens}
              onPress={clearFilters}
            />
          </View>
        )}

        {status === 'ready' && featuredStory && (
          <>
            <FeaturedStory
              appearance={appearance}
              story={featuredStory}
              wide={wide}
              tokens={tokens}
              onPress={() => onOpenStory(featuredStory.id)}
            />
            {supportingStories.length > 0 && (
              <View style={styles.supportingSection}>
                <Text
                  accessibilityRole="header"
                  style={[
                    styles.supportingTitle,
                    { color: tokens.text, fontFamily: tokens.headingFont },
                  ]}
                >
                  {ptBR.moreStories}
                </Text>
                <View style={[styles.cards, wide && styles.wideCards]}>
                  {supportingStories.map((story) => (
                    <StoryCard
                      appearance={appearance}
                      key={story.id}
                      story={story}
                      wide={wide}
                      tokens={tokens}
                      onPress={() => onOpenStory(story.id)}
                    />
                  ))}
                </View>
              </View>
            )}
            <View style={styles.pagination}>
              <ActionButton
                disabled={page <= 1}
                label={ptBR.previousPage}
                tokens={tokens}
                onPress={() => setPage((value) => value - 1)}
              />
              <Text style={{ color: tokens.textMuted }}>
                {ptBR.pageLabel(page, pageCount)}
              </Text>
              <ActionButton
                disabled={page >= pageCount}
                label={ptBR.nextPage}
                tokens={tokens}
                onPress={() => setPage((value) => value + 1)}
              />
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

function FeaturedStory({
  appearance,
  story,
  wide,
  tokens,
  onPress,
}: {
  appearance: 'day' | 'night';
  story: StorySummary;
  wide: boolean;
  tokens: ReturnType<typeof useAppearance>['tokens'];
  onPress: () => void;
}) {
  return (
    <View
      style={[
        styles.featuredCard,
        wide && styles.wideFeaturedCard,
        {
          backgroundColor: tokens.surface,
          borderColor: tokens.border,
        },
      ]}
    >
      <StoryArtwork
        appearance={appearance}
        artworkUrl={story.artworkUrl}
        label={ptBR.artworkFor(story.title)}
        style={[styles.featuredArtwork, wide && styles.wideFeaturedArtwork]}
      />
      <View style={styles.featuredCopy}>
        <Text style={[styles.eyebrow, { color: tokens.accent }]}>
          {ptBR.featuredStory}
        </Text>
        <Text
          accessibilityRole="header"
          style={[
            styles.featuredTitle,
            { color: tokens.text, fontFamily: tokens.headingFont },
          ]}
        >
          {story.title}
        </Text>
        <View style={styles.metadata}>
          <Text style={[styles.duration, { color: tokens.text }]}>
            {ptBR.durationMinutes(Math.ceil(story.durationMs / 60_000))}
          </Text>
          <Text style={{ color: tokens.textMuted }}>·</Text>
          <Text
            numberOfLines={1}
            style={[
              styles.author,
              { color: tokens.textMuted, fontFamily: tokens.bodyFont },
            ]}
          >
            {story.author}
          </Text>
        </View>
        <Text
          style={[
            styles.featuredDescription,
            { color: tokens.textMuted, fontFamily: tokens.bodyFont },
          ]}
        >
          {ptBR.featuredDescription}
        </Text>
        <ActionButton
          label={ptBR.storyDetails}
          tokens={tokens}
          onPress={onPress}
        />
      </View>
    </View>
  );
}

function StoryCard({
  appearance,
  story,
  wide,
  tokens,
  onPress,
}: {
  appearance: 'day' | 'night';
  story: StorySummary;
  wide: boolean;
  tokens: ReturnType<typeof useAppearance>['tokens'];
  onPress: () => void;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityLabel={ptBR.openStory(story.title)}
      accessibilityRole="button"
      onBlur={() => setFocused(false)}
      onFocus={() => setFocused(true)}
      onPress={onPress}
      style={[
        styles.card,
        wide && styles.wideCard,
        { backgroundColor: tokens.surface, borderColor: tokens.border },
        focused && { borderColor: tokens.accent, borderWidth: 3, padding: 12 },
      ]}
    >
      <StoryArtwork
        appearance={appearance}
        artworkUrl={story.artworkUrl}
        label={ptBR.artworkFor(story.title)}
        style={styles.cardArtwork}
      />
      <Text
        accessibilityRole="header"
        style={[
          styles.cardTitle,
          { color: tokens.text, fontFamily: tokens.headingFont },
        ]}
      >
        {story.title}
      </Text>
      <View style={styles.metadata}>
        <Text style={[styles.cardMeta, { color: tokens.textMuted }]}>
          {story.author}
        </Text>
        <Text style={{ color: tokens.textMuted }}>·</Text>
        <Text style={[styles.cardMeta, { color: tokens.textMuted }]}>
          {ptBR.durationMinutes(Math.ceil(story.durationMs / 60_000))}
        </Text>
      </View>
    </Pressable>
  );
}

function ThemeOption({
  accessibilityLabel,
  visibleLabel,
  selected,
  tokens,
  onPress,
}: {
  accessibilityLabel: string;
  visibleLabel: string;
  selected: boolean;
  tokens: ReturnType<typeof useAppearance>['tokens'];
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      style={[
        styles.themeOption,
        selected && { backgroundColor: tokens.accent },
      ]}
    >
      <Text
        style={[
          styles.themeOptionText,
          {
            color: selected ? tokens.accentText : tokens.textMuted,
            fontFamily: tokens.labelFont,
          },
        ]}
      >
        {visibleLabel}
      </Text>
    </Pressable>
  );
}

function ActionButton({
  accessibilityLabel,
  compact = false,
  disabled = false,
  label,
  tokens,
  onPress,
}: {
  accessibilityLabel?: string;
  compact?: boolean;
  disabled?: boolean;
  label: string;
  tokens: ReturnType<typeof useAppearance>['tokens'];
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.actionButton,
        compact && styles.compactActionButton,
        { backgroundColor: tokens.accent, borderColor: tokens.accent },
        disabled && styles.disabled,
      ]}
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

function FilterButton({
  accessibilityLabel,
  label,
  onPress,
  selected,
  tokens,
}: {
  accessibilityLabel: string;
  label: string;
  onPress: () => void;
  selected: boolean;
  tokens: ReturnType<typeof useAppearance>['tokens'];
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={[
        styles.filterButton,
        {
          backgroundColor: selected ? tokens.accent : tokens.surface,
          borderColor: selected ? tokens.accent : tokens.border,
        },
      ]}
    >
      <Text
        style={[
          styles.filterText,
          {
            color: selected ? tokens.accentText : tokens.text,
            fontFamily: tokens.labelFont,
          },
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
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 22,
  },
  actionText: { fontSize: 14, fontWeight: '600' },
  author: { flexShrink: 1, fontSize: 15 },
  brand: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  brandMark: {
    alignItems: 'center',
    borderRadius: 18,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  brandMarkText: { fontSize: 23 },
  brandTitle: { fontSize: 18, fontWeight: '700' },
  card: {
    borderRadius: 28,
    borderWidth: 1,
    gap: 12,
    padding: 14,
    width: '100%',
  },
  cardArtwork: { height: 172 },
  cardMeta: { fontSize: 14 },
  cardTitle: { fontSize: 19, fontWeight: '700' },
  cards: { gap: 16 },
  choices: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingRight: 16,
  },
  disabled: { opacity: 0.45 },
  duration: { fontSize: 14, fontWeight: '700' },
  empty: { alignItems: 'center', gap: 16, paddingVertical: 32 },
  emptyTitle: { fontSize: 18, textAlign: 'center' },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  featuredCard: { borderRadius: 32, borderWidth: 1, overflow: 'hidden' },
  featuredCopy: { gap: 14, padding: 24 },
  featuredDescription: { fontSize: 16, lineHeight: 24 },
  featuredTitle: { fontSize: 28, fontWeight: '700', lineHeight: 36 },
  featuredArtwork: { height: 232 },
  filterButton: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 16,
  },
  filterGroup: { gap: 8 },
  filterLabel: { fontSize: 13, fontWeight: '600' },
  filterText: { fontSize: 13, fontWeight: '600' },
  filters: { gap: 14 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerActions: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  metadata: { alignItems: 'center', flexDirection: 'row', gap: 9 },
  message: { alignItems: 'center', gap: 12, paddingVertical: 12 },
  page: { flex: 1 },
  pageContent: {
    alignItems: 'center',
    flexGrow: 1,
    paddingBottom: 120,
    paddingHorizontal: 16,
  },
  pagination: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  signedIn: { fontSize: 13, textAlign: 'right' },
  shell: {
    alignSelf: 'center',
    gap: 24,
    maxWidth: 1200,
    paddingTop: 16,
    width: '100%',
  },
  supportingSection: { gap: 18 },
  supportingTitle: { fontSize: 23, fontWeight: '700' },
  themeOption: {
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  themeOptionText: { fontSize: 12, fontWeight: '600' },
  themeOptions: {
    alignItems: 'center',
    backgroundColor: 'rgba(128,128,128,0.08)',
    borderRadius: 999,
    flexDirection: 'row',
    padding: 3,
  },
  welcome: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  welcomeDescription: {
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 660,
    textAlign: 'center',
  },
  welcomeEyebrow: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
    maxWidth: 740,
    textAlign: 'center',
  },
  wideCards: { flexDirection: 'row', flexWrap: 'wrap' },
  wideCard: { width: '32%' },
  wideFeaturedArtwork: { height: 360, width: '47%' },
  wideFeaturedCard: { alignItems: 'center', flexDirection: 'row' },
  wideFilters: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
  },
  wideHeader: { paddingHorizontal: 12 },
  wideShell: { gap: 30, paddingTop: 24 },
  wideWelcomeTitle: { fontSize: 44, lineHeight: 54 },
  mobileHeader: { alignItems: 'stretch', flexDirection: 'column', gap: 12 },
  compactActionButton: { paddingHorizontal: 12 },
});

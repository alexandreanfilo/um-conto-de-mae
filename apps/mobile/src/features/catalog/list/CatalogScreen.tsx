import { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import type { ViewStyle } from 'react-native';

import type {
  CategoryDimension,
  PublicCategoriesResponse,
  StoryListResponse,
  StorySummary,
} from '@story/contracts';

import { ptBR } from '../../../locales/pt-BR';
import { useAppearance } from '../../../theme/AppearanceContext';
import { catalogApi } from '../../../services/api/client';
import { AmbientScene } from '../ambient/AmbientScene';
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
  onFeaturedStoryChange: (story: StorySummary | null) => void;
  playingStoryId: string | null;
  signedIn: boolean;
  visible: boolean;
}

export function CatalogScreen({
  onAdultAccount,
  onOpenStory,
  onFeaturedStoryChange,
  playingStoryId,
  signedIn,
  visible,
}: CatalogScreenProps) {
  const { width } = useWindowDimensions();
  const wide = width >= 768;
  const { appearance, setAppearance, tokens } = useAppearance();
  const editorialHeadingFont = wide ? 'Quicksand_700Bold' : tokens.headingFont;
  const editorialBodyFont = wide ? 'Lora_400Regular_Italic' : tokens.bodyFont;
  const [categories, setCategories] = useState<PublicCategoriesResponse | null>(
    null,
  );
  const [categoryError, setCategoryError] = useState(false);
  const [categoryReload, setCategoryReload] = useState(0);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [result, setResult] = useState<StoryListResponse | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [storyReload, setStoryReload] = useState(0);
  const [searchFocused, setSearchFocused] = useState(false);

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
        q: search || undefined,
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
  }, [filters, page, search, storyReload]);

  useEffect(() => {
    onFeaturedStoryChange(
      status === 'ready' ? (result?.items[0] ?? null) : null,
    );
  }, [onFeaturedStoryChange, result, status]);

  function submitSearch() {
    const normalized = searchInput.trim().replace(/\s+/gu, ' ');
    setSearchInput(normalized);
    setSearch(normalized);
    setPage(1);
  }

  function clearSearch() {
    setSearchInput('');
    setSearch('');
    setPage(1);
  }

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
    <View style={[styles.sceneRoot, { backgroundColor: tokens.background }]}>
      <AmbientScene appearance={appearance} />
      <ScrollView
        style={styles.page}
        contentContainerStyle={styles.pageContent}
      >
        <View style={[styles.shell, wide && styles.wideShell]}>
          <View
            style={[
              styles.header,
              wide ? styles.wideHeader : styles.mobileHeader,
            ]}
          >
            <View style={[styles.brand, !wide && styles.mobileBrand]}>
              <View
                style={[
                  styles.brandMark,
                  !wide && styles.mobileBrandMark,
                  {
                    backgroundColor: tokens.surfaceRaised,
                    borderColor: tokens.border,
                  },
                ]}
              >
                <Text style={[styles.brandMarkText, { color: tokens.accent }]}>
                  ✦
                </Text>
              </View>
              <Text
                accessibilityRole="header"
                style={[
                  styles.brandTitle,
                  !wide && styles.mobileBrandTitle,
                  { color: tokens.text, fontFamily: editorialHeadingFont },
                ]}
              >
                {ptBR.applicationTitle}
              </Text>
            </View>
            <View
              style={[
                styles.headerActions,
                !wide && styles.mobileHeaderActions,
              ]}
            >
              <View
                accessibilityLabel={ptBR.appearanceLabel}
                accessibilityRole="radiogroup"
                style={styles.themeOptions}
              >
                <ThemeOption
                  accessibilityLabel={ptBR.themeDay}
                  icon="☀"
                  visibleLabel={wide ? ptBR.themeDay : ptBR.themeDayShort}
                  selected={appearance === 'day'}
                  tokens={tokens}
                  onPress={() => setAppearance('day')}
                />
                <ThemeOption
                  accessibilityLabel={ptBR.themeNight}
                  icon="☾"
                  visibleLabel={wide ? ptBR.themeNight : ptBR.themeNightShort}
                  selected={appearance === 'night'}
                  tokens={tokens}
                  onPress={() => setAppearance('night')}
                />
              </View>
            </View>
          </View>

          <View style={[styles.editorial, wide && styles.wideEditorial]}>
            {signedIn && (
              <Text style={[styles.signedIn, { color: tokens.textMuted }]}>
                {ptBR.signedIn}
              </Text>
            )}

            <View style={[styles.welcome, wide && styles.wideWelcome]}>
              <View
                style={[
                  styles.welcomeEyebrowFrame,
                  { borderColor: tokens.border },
                ]}
              >
                <Text style={[styles.welcomeEyebrow, { color: tokens.accent }]}>
                  {ptBR.findStory}
                </Text>
              </View>
              <Text
                accessibilityRole="header"
                style={[
                  styles.welcomeTitle,
                  wide && styles.wideWelcomeTitle,
                  { color: tokens.text, fontFamily: editorialHeadingFont },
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
                  !wide && styles.mobileWelcomeDescription,
                  { color: tokens.textMuted, fontFamily: editorialBodyFont },
                ]}
              >
                {appearance === 'night'
                  ? ptBR.nightDescription
                  : ptBR.dayDescription}
              </Text>
            </View>

            <View
              style={[
                styles.prompt,
                {
                  backgroundColor: tokens.surfaceRaised,
                  borderColor: tokens.border,
                },
              ]}
            >
              <View
                accessible={false}
                pointerEvents="none"
                testID="search-microphone"
                style={[
                  styles.promptMicrophone,
                  { backgroundColor: '#FFC85E' },
                  Platform.OS === 'web' &&
                    ({
                      backgroundImage:
                        'linear-gradient(135deg, #FFF2A8 0%, #FFD15E 52%, #F3A746 100%)',
                    } as ViewStyle),
                ]}
              >
                <View style={styles.microphoneHead} />
                <View style={styles.microphoneArc} />
                <View style={styles.microphoneStem} />
                <View style={styles.microphoneBase} />
              </View>
              <TextInput
                accessibilityLabel={ptBR.searchStories}
                enterKeyHint="search"
                onChangeText={(value) =>
                  setSearchInput(Array.from(value).slice(0, 100).join(''))
                }
                onSubmitEditing={submitSearch}
                placeholder={ptBR.searchPlaceholder}
                placeholderTextColor={tokens.textMuted}
                returnKeyType="search"
                style={[
                  styles.promptText,
                  {
                    color: tokens.text,
                    fontFamily: wide ? 'Quicksand_500Medium' : tokens.bodyFont,
                  },
                ]}
                value={searchInput}
              />
              <Pressable
                accessibilityLabel={ptBR.searchStories}
                accessibilityRole="button"
                onBlur={() => setSearchFocused(false)}
                onFocus={() => setSearchFocused(true)}
                onPress={submitSearch}
                style={[
                  styles.searchButton,
                  {
                    backgroundColor: tokens.surface,
                    borderColor: searchFocused ? tokens.accent : tokens.border,
                    borderWidth: searchFocused ? 3 : 1,
                  },
                ]}
              >
                <View
                  accessible={false}
                  style={[styles.searchLens, { borderColor: tokens.accent }]}
                />
                <View
                  accessible={false}
                  style={[
                    styles.searchHandle,
                    { backgroundColor: tokens.accent },
                  ]}
                />
              </Pressable>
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
              <Text style={{ color: tokens.textMuted }}>
                {ptBR.filtersLoading}
              </Text>
            )}
            {categories && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.quickFilters}
                contentContainerStyle={styles.choices}
              >
                {dimensions.flatMap((dimension) =>
                  categories[dimension].map((category) => (
                    <FilterButton
                      key={`${dimension}:${category.slug}`}
                      accessibilityLabel={`${ptBR.dimensions[dimension]}: ${ptBR.categoryLabel(dimension, category.slug, category.name)}`}
                      label={ptBR.categoryLabel(
                        dimension,
                        category.slug,
                        category.name,
                      )}
                      selected={filters[dimension] === category.slug}
                      tokens={tokens}
                      onPress={() =>
                        selectFilter(
                          dimension,
                          filters[dimension] === category.slug
                            ? null
                            : category.slug,
                        )
                      }
                    />
                  )),
                )}
              </ScrollView>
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
                {search.length > 0 && (
                  <ActionButton
                    label={ptBR.clearSearch}
                    tokens={tokens}
                    onPress={clearSearch}
                  />
                )}
              </View>
            )}

            {status === 'ready' && featuredStory && (
              <>
                <FeaturedStory
                  active={visible && featuredStory.id === playingStoryId}
                  appearance={appearance}
                  float={visible}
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
                        {
                          color: tokens.text,
                          fontFamily: editorialHeadingFont,
                        },
                      ]}
                    >
                      {ptBR.moreStories}
                    </Text>
                    <View style={[styles.cards, wide && styles.wideCards]}>
                      {supportingStories.map((story) => (
                        <StoryCard
                          active={visible && story.id === playingStoryId}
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
            {wide && (
              <Pressable
                accessibilityRole="link"
                onPress={onAdultAccount}
                style={styles.accountFooter}
              >
                <Text
                  style={[
                    styles.accountFooterText,
                    { color: tokens.textMuted, fontFamily: tokens.labelFont },
                  ]}
                >
                  {ptBR.adultAccount}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function FeaturedStory({
  active,
  appearance,
  float,
  story,
  wide,
  tokens,
  onPress,
}: {
  active: boolean;
  appearance: 'day' | 'night';
  float: boolean;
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
          shadowColor: tokens.glow,
          shadowOpacity: appearance === 'night' ? 0.16 : 0.08,
        },
      ]}
    >
      <StoryArtwork
        active={active}
        appearance={appearance}
        artworkUrl={story.artworkUrl}
        float={float}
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
            {
              color: tokens.text,
              fontFamily: wide ? 'Quicksand_700Bold' : tokens.headingFont,
            },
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
            {
              color: tokens.textMuted,
              fontFamily: wide ? 'Lora_400Regular_Italic' : tokens.bodyFont,
            },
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
  active,
  appearance,
  story,
  wide,
  tokens,
  onPress,
}: {
  active: boolean;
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
        {
          backgroundColor: tokens.surface,
          borderColor: tokens.border,
          shadowColor: tokens.glow,
          shadowOpacity: appearance === 'night' ? 0.14 : 0.07,
        },
        focused && { borderColor: tokens.accent, borderWidth: 3, padding: 12 },
      ]}
    >
      <StoryArtwork
        active={active}
        appearance={appearance}
        artworkUrl={story.artworkUrl}
        label={ptBR.artworkFor(story.title)}
        style={styles.cardArtwork}
      />
      <Text
        accessibilityRole="header"
        style={[
          styles.cardTitle,
          {
            color: tokens.text,
            fontFamily: wide ? 'Quicksand_700Bold' : tokens.headingFont,
          },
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
  icon,
  visibleLabel,
  selected,
  tokens,
  onPress,
}: {
  accessibilityLabel: string;
  icon: string;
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
        { borderColor: selected ? tokens.accent : tokens.border },
      ]}
    >
      <Text
        accessible={false}
        style={[
          styles.themeOptionIcon,
          { color: selected ? tokens.accent : tokens.textMuted },
        ]}
      >
        {icon}
      </Text>
      <Text
        style={[
          styles.themeOptionText,
          {
            color: selected ? tokens.accent : tokens.textMuted,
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
  icon = false,
  label,
  tokens,
  onPress,
}: {
  accessibilityLabel?: string;
  compact?: boolean;
  disabled?: boolean;
  icon?: boolean;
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
          icon && styles.actionIcon,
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
          borderColor: selected ? tokens.accent : tokens.border,
        },
      ]}
    >
      <Text
        style={[
          styles.filterText,
          {
            color: selected ? tokens.accent : tokens.text,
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
  actionIcon: { fontSize: 24, lineHeight: 28 },
  accountFooter: {
    alignSelf: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  accountFooterText: { fontSize: 12, textDecorationLine: 'underline' },
  author: { flexShrink: 1, fontSize: 15 },
  brand: { alignItems: 'center', flexDirection: 'row', gap: 12, flexShrink: 1 },
  brandMark: {
    alignItems: 'center',
    borderWidth: 1,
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
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 24,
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
  featuredCard: {
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 28,
  },
  featuredCopy: { flex: 1, gap: 10, minWidth: 0, padding: 18 },
  featuredDescription: { fontSize: 16, lineHeight: 24 },
  featuredTitle: { fontSize: 24, fontWeight: '700', lineHeight: 31 },
  featuredArtwork: { height: 184 },
  filterButton: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 16,
  },
  filterText: { fontSize: 13, fontWeight: '600' },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerActions: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  metadata: { alignItems: 'center', flexDirection: 'row', gap: 9 },
  message: { alignItems: 'center', gap: 12, paddingVertical: 12 },
  page: { flex: 1 },
  sceneRoot: { flex: 1 },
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
    gap: 18,
    maxWidth: 1200,
    paddingTop: 8,
    width: '100%',
  },
  editorial: { alignSelf: 'center', gap: 18, width: '100%' },
  wideEditorial: { maxWidth: 672 },
  prompt: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 14,
    shadowColor: '#704724',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.09,
    shadowRadius: 20,
  },
  promptMicrophone: {
    alignItems: 'center',
    borderRadius: 12,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  promptText: { flex: 1, fontSize: 14, minWidth: 0 },
  microphoneHead: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    height: 12,
    width: 7,
  },
  microphoneArc: {
    borderBottomWidth: 2,
    borderColor: '#FFFFFF',
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    height: 8,
    marginTop: -2,
    width: 15,
  },
  microphoneStem: { backgroundColor: '#FFFFFF', height: 4, width: 2 },
  microphoneBase: { backgroundColor: '#FFFFFF', height: 2, width: 10 },
  searchButton: {
    alignItems: 'center',
    borderRadius: 12,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  searchLens: { borderRadius: 8, borderWidth: 2, height: 15, width: 15 },
  searchHandle: {
    borderRadius: 2,
    height: 8,
    marginLeft: 16,
    marginTop: -2,
    transform: [{ rotate: '-45deg' }],
    width: 2,
  },
  supportingSection: { gap: 18 },
  supportingTitle: { fontSize: 23, fontWeight: '700' },
  themeOption: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 12,
  },
  themeOptionIcon: { fontSize: 16, lineHeight: 20 },
  themeOptionText: { fontSize: 12, fontWeight: '600' },
  themeOptions: {
    alignItems: 'center',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 8,
  },
  welcome: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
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
  welcomeEyebrowFrame: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 16,
  },
  welcomeTitle: {
    fontSize: 25,
    fontWeight: '700',
    lineHeight: 32,
    maxWidth: 740,
    textAlign: 'center',
  },
  wideCards: { flexDirection: 'row', flexWrap: 'wrap' },
  wideCard: { width: '31.5%' },
  wideFeaturedArtwork: { height: 250, width: '47%' },
  wideFeaturedCard: { alignItems: 'center', flexDirection: 'row' },
  wideHeader: { paddingHorizontal: 12 },
  wideShell: { gap: 28, paddingTop: 24 },
  wideWelcome: { gap: 12, paddingTop: 36, paddingBottom: 8 },
  wideWelcomeTitle: { fontSize: 40, lineHeight: 49 },
  mobileHeader: { minHeight: 64 },
  mobileBrand: { gap: 6 },
  mobileBrandMark: { borderRadius: 10, height: 32, width: 32 },
  mobileBrandTitle: { flexShrink: 1, fontSize: 12 },
  mobileHeaderActions: { gap: 5 },
  mobileWelcomeDescription: { fontSize: 13, lineHeight: 19 },
  quickFilters: { width: '100%' },
  compactActionButton: { minWidth: 44, paddingHorizontal: 8 },
});

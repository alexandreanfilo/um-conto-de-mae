import { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import type {
  CategoryDimension,
  PublicCategoriesResponse,
  StoryListResponse,
  StorySummary,
} from '@story/contracts';

import { ActionButton } from '../../../components/StoryControls';
import { StoryCover } from '../../../components/StoryCover';
import { ptBR } from '../../../locales/pt-BR';
import { catalogApi } from '../../../services/api/client';
import { useAppearance } from '../../../theme/AppearanceContext';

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
  onOpenStory: (id: string) => void;
  playbackPosition: number;
  playingStoryId: string | null;
  signedIn: boolean;
  visible: boolean;
}

export function CatalogScreen({
  onOpenStory,
  playbackPosition,
  playingStoryId,
  signedIn,
  visible,
}: CatalogScreenProps) {
  const { width } = useWindowDimensions();
  const wide = width >= 1100;
  const { tokens } = useAppearance();
  const [categories, setCategories] = useState<PublicCategoriesResponse | null>(
    null,
  );
  const [categoryError, setCategoryError] = useState(false);
  const [categoryReload, setCategoryReload] = useState(0);
  const [openDimension, setOpenDimension] = useState<CategoryDimension | null>(
    null,
  );
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [result, setResult] = useState<StoryListResponse | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [storyReload, setStoryReload] = useState(0);
  const [searchFocused, setSearchFocused] = useState(false);
  const [featuredHovered, setFeaturedHovered] = useState(false);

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
        page: 1,
        pageSize: 7,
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
  }, [filters, search, storyReload]);

  function submitSearch() {
    const normalized = searchInput.trim().replace(/\s+/gu, ' ');
    setSearchInput(normalized);
    setSearch(normalized);
  }

  function resetDiscovery() {
    setSearch('');
    setSearchInput('');
    setFilters(emptyFilters);
  }

  const filtered = Boolean(
    search || dimensions.some((dimension) => filters[dimension]),
  );
  const featured = status === 'ready' ? result?.items[0] : undefined;
  const supporting =
    status === 'ready' ? (result?.items.slice(1, 7) ?? []) : [];
  const headingStyle = { color: tokens.text, fontFamily: tokens.headingFont };
  const bodyStyle = { color: tokens.textMuted, fontFamily: tokens.bodyFont };

  const supportingSection = supporting.length > 0 && (
    <View style={styles.supporting}>
      <Text
        accessibilityRole="header"
        style={[styles.sectionTitle, headingStyle]}
      >
        {ptBR.finalMoreStories}
      </Text>
      {supporting.map((story) => (
        <SupportingStory
          key={story.id}
          story={story}
          active={visible && story.id === playingStoryId}
          onPress={() => onOpenStory(story.id)}
        />
      ))}
    </View>
  );

  const introduction = (
    <View style={styles.introduction}>
      {signedIn && <Text style={bodyStyle}>{ptBR.signedIn}</Text>}
      <Text
        accessibilityRole="header"
        style={[
          styles.welcomeTitle,
          wide && styles.wideWelcomeTitle,
          headingStyle,
        ]}
      >
        {ptBR.finalWelcome}
      </Text>
      <Text style={[styles.description, bodyStyle]}>
        {ptBR.finalDescription}
      </Text>
      <View
        style={[
          styles.search,
          {
            backgroundColor: tokens.surface,
            borderColor: searchFocused ? tokens.focus : 'transparent',
          },
        ]}
      >
        <TextInput
          accessibilityLabel={ptBR.searchStories}
          placeholder={ptBR.finalSearchPlaceholder}
          placeholderTextColor={tokens.textMuted}
          enterKeyHint="search"
          returnKeyType="search"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          onChangeText={(value) =>
            setSearchInput(Array.from(value).slice(0, 100).join(''))
          }
          onSubmitEditing={submitSearch}
          value={searchInput}
          style={[
            styles.searchInput,
            { color: tokens.text, fontFamily: tokens.bodyFont },
          ]}
        />
        <ActionButton
          label={ptBR.searchStories}
          icon="search"
          accessibilityLabel={ptBR.searchStories}
          onPress={submitSearch}
          compact
          variant="soft"
        />
      </View>
      {categoryError ? (
        <View style={styles.message}>
          <Text accessibilityRole="alert" style={bodyStyle}>
            {ptBR.catalogError}
          </Text>
          <ActionButton
            compact
            label={ptBR.retry}
            onPress={() => setCategoryReload((value) => value + 1)}
          />
        </View>
      ) : !categories ? (
        <Text accessibilityLiveRegion="polite" style={bodyStyle}>
          {ptBR.filtersLoading}
        </Text>
      ) : (
        <View style={styles.filterSection}>
          <View style={styles.filterGroups}>
            {dimensions.map((dimension, index) => (
              <ActionButton
                key={dimension}
                compact
                variant={index === 0 ? 'lilac' : 'soft'}
                label={`${ptBR.filterGroup[dimension]}${filters[dimension] ? ' ✓' : ''}`}
                icon={
                  dimension === 'EMOTION'
                    ? 'heart'
                    : dimension === 'TIME_OF_DAY'
                      ? 'moment'
                      : 'sparkles'
                }
                stacked
                accessibilityLabel={ptBR.filterToggle(
                  ptBR.filterGroup[dimension],
                )}
                expanded={openDimension === dimension}
                onPress={() =>
                  setOpenDimension((current) =>
                    current === dimension ? null : dimension,
                  )
                }
                style={styles.groupButton}
              />
            ))}
          </View>
          {openDimension && (
            <View
              style={[
                styles.filterPanel,
                { backgroundColor: tokens.surface, borderColor: tokens.border },
              ]}
            >
              <Text
                accessibilityRole="header"
                style={[styles.filterTitle, headingStyle]}
              >
                {ptBR.dimensions[openDimension]}
              </Text>
              <View style={styles.categoryChoices}>
                {categories[openDimension].map((category) => (
                  <ActionButton
                    compact
                    key={category.id}
                    variant="soft"
                    label={ptBR.categoryLabel(
                      openDimension,
                      category.slug,
                      category.name,
                    )}
                    accessibilityLabel={`${ptBR.dimensions[openDimension]}: ${ptBR.categoryLabel(openDimension, category.slug, category.name)}`}
                    selected={filters[openDimension] === category.slug}
                    onPress={() =>
                      setFilters((current) => ({
                        ...current,
                        [openDimension]:
                          current[openDimension] === category.slug
                            ? null
                            : category.slug,
                      }))
                    }
                  />
                ))}
              </View>
              <ActionButton
                compact
                variant="soft"
                label={ptBR.closeFilters}
                onPress={() => setOpenDimension(null)}
              />
            </View>
          )}
          {filtered && (
            <View style={styles.message}>
              <Text accessibilityLiveRegion="polite" style={bodyStyle}>
                {dimensions
                  .flatMap((dimension) => {
                    const category = categories[dimension].find(
                      (item) => item.slug === filters[dimension],
                    );
                    return category
                      ? [
                          ptBR.categoryLabel(
                            dimension,
                            category.slug,
                            category.name,
                          ),
                        ]
                      : [];
                  })
                  .join(' · ')}
                {status === 'ready' && result
                  ? `${dimensions.some((dimension) => filters[dimension]) ? ' · ' : ''}${ptBR.resultCount(result.total)}`
                  : ''}
              </Text>
              <ActionButton
                compact
                variant="soft"
                label={ptBR.clearAll}
                onPress={resetDiscovery}
              />
            </View>
          )}
        </View>
      )}
      {wide && supportingSection}
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={styles.pageContent}>
        <View style={styles.shell}>
          <View style={[styles.discovery, wide && styles.wideDiscovery]}>
            {introduction}
            <View style={[styles.storyRegion, wide && styles.wideStoryRegion]}>
              {status === 'loading' && (
                <View
                  style={[styles.statusPanel, { backgroundColor: tokens.chip }]}
                  accessibilityLiveRegion="polite"
                >
                  <Text style={[styles.sectionTitle, headingStyle]}>
                    {ptBR.catalogLoading}
                  </Text>
                  <View
                    style={[
                      styles.skeleton,
                      { backgroundColor: tokens.surface },
                    ]}
                  />
                  <View
                    style={[
                      styles.skeletonLine,
                      { backgroundColor: tokens.surface },
                    ]}
                  />
                </View>
              )}
              {status === 'error' && (
                <View
                  style={[styles.statusPanel, { backgroundColor: tokens.chip }]}
                >
                  <Text
                    accessibilityRole="header"
                    style={[styles.sectionTitle, headingStyle]}
                  >
                    {ptBR.connectionTitle}
                  </Text>
                  <Text
                    accessibilityRole="alert"
                    style={[styles.description, bodyStyle]}
                  >
                    {ptBR.catalogError}
                  </Text>
                  <ActionButton
                    label={ptBR.retry}
                    onPress={() => setStoryReload((value) => value + 1)}
                  />
                </View>
              )}
              {status === 'ready' && result?.items.length === 0 && (
                <View
                  style={[styles.statusPanel, { backgroundColor: tokens.chip }]}
                >
                  <Text
                    accessibilityRole="header"
                    style={[styles.sectionTitle, headingStyle]}
                  >
                    {filtered ? ptBR.noMatchesTitle : ptBR.emptyLibraryTitle}
                  </Text>
                  <Text
                    accessibilityLiveRegion="polite"
                    style={[styles.description, bodyStyle]}
                  >
                    {filtered
                      ? ptBR.noMatchesDescription
                      : ptBR.emptyLibraryDescription}
                  </Text>
                  <ActionButton
                    label={filtered ? ptBR.clearAll : ptBR.retry}
                    onPress={
                      filtered
                        ? resetDiscovery
                        : () => setStoryReload((value) => value + 1)
                    }
                  />
                </View>
              )}
              {featured && (
                <View
                  onPointerEnter={() => setFeaturedHovered(true)}
                  onPointerLeave={() => setFeaturedHovered(false)}
                  style={[styles.featured, { backgroundColor: tokens.chip }]}
                >
                  <StoryCover
                    story={featured}
                    hovered={featuredHovered}
                    active={visible && featured.id === playingStoryId}
                    playheadSeconds={
                      featured.id === playingStoryId
                        ? playbackPosition
                        : undefined
                    }
                    style={wide ? styles.wideArtwork : styles.mobileArtwork}
                  />
                  <View style={styles.featuredCopy}>
                    <Text
                      style={[
                        styles.eyebrow,
                        {
                          color: tokens.textMuted,
                          fontFamily: tokens.labelFont,
                        },
                      ]}
                    >
                      {ptBR.finalFeatured}
                    </Text>
                    <Text
                      accessibilityRole="header"
                      style={[
                        styles.featuredTitle,
                        wide && styles.wideFeaturedTitle,
                        headingStyle,
                      ]}
                    >
                      {featured.title}
                    </Text>
                    <Text
                      style={[styles.metadata, bodyStyle]}
                      accessibilityLabel={ptBR.durationSpoken(
                        featured.durationMs,
                      )}
                    >
                      {ptBR.durationClock(featured.durationMs)}
                    </Text>
                    <ActionButton
                      label={ptBR.finalStoryDetails}
                      icon="book"
                      accessibilityLabel={ptBR.openStory(featured.title)}
                      onPress={() => onOpenStory(featured.id)}
                    />
                  </View>
                </View>
              )}
            </View>
          </View>
          {!wide && supportingSection}
        </View>
      </View>
    </View>
  );
}

function SupportingStory({
  story,
  active,
  onPress,
}: {
  story: StorySummary;
  active: boolean;
  onPress: () => void;
}) {
  const { tokens } = useAppearance();
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${ptBR.openStory(story.title)}, ${ptBR.durationSpoken(story.durationMs)}`}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        styles.supportingStory,
        {
          borderColor: focused ? tokens.focus : 'transparent',
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <StoryCover
        story={story}
        active={active}
        hovered={hovered || focused}
        thumbnail
      />
      <View style={styles.supportingCopy}>
        <Text
          style={[
            styles.supportingTitle,
            { color: tokens.text, fontFamily: tokens.headingFont },
          ]}
        >
          {story.title}
        </Text>
        <Text
          style={[
            styles.metadata,
            { color: tokens.textMuted, fontFamily: tokens.bodyFont },
          ]}
        >
          {ptBR.durationClock(story.durationMs)}
        </Text>
        <Text
          style={[
            styles.metadata,
            { color: tokens.textMuted, fontFamily: tokens.bodyFont },
          ]}
        >
          {story.author}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pageContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  shell: { width: '100%', maxWidth: 1240, gap: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
    paddingVertical: 20,
  },
  brand: { flexDirection: 'row', gap: 8, alignItems: 'center', flexShrink: 1 },
  brandMark: { width: 34, height: 40, resizeMode: 'contain' },
  brandTitle: { fontSize: 18, flexShrink: 1, maxWidth: 140 },
  mobileBrandTitle: { fontSize: 16, maxWidth: 110 },
  headerActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  discovery: { gap: 24 },
  wideDiscovery: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 64,
    paddingTop: 24,
  },
  introduction: { flex: 1, gap: 20, minWidth: 0 },
  welcomeTitle: { fontSize: 36, lineHeight: 40 },
  wideWelcomeTitle: { fontSize: 56, lineHeight: 60 },
  description: { fontSize: 16, lineHeight: 24 },
  search: {
    borderRadius: 30,
    borderWidth: 2,
    minHeight: 56,
    padding: 4,
    paddingLeft: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    minWidth: 0,
    minHeight: 44,
    borderWidth: 0,
    outlineWidth: 0,
    backgroundColor: 'transparent',
  },
  filterSection: { gap: 12 },
  filterGroups: { flexDirection: 'row', gap: 6 },
  groupButton: { flex: 1, paddingHorizontal: 6 },
  filterPanel: { padding: 16, gap: 16, borderRadius: 24, borderWidth: 1 },
  filterTitle: { fontSize: 22 },
  categoryChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  storyRegion: { width: '100%' },
  wideStoryRegion: { flex: 1.1, width: undefined, minWidth: 0 },
  featured: {
    borderTopLeftRadius: 180,
    borderTopRightRadius: 180,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    padding: 12,
    gap: 12,
  },
  mobileArtwork: { height: 240 },
  wideArtwork: {
    height: 350,
    borderTopLeftRadius: 170,
    borderTopRightRadius: 170,
  },
  featuredCopy: { padding: 12, gap: 14 },
  eyebrow: { fontSize: 12, letterSpacing: 1.1, textTransform: 'uppercase' },
  featuredTitle: { fontSize: 32, lineHeight: 38 },
  wideFeaturedTitle: { fontSize: 40, lineHeight: 46 },
  metadata: { fontSize: 14, lineHeight: 20 },
  supporting: { gap: 16 },
  sectionTitle: { fontSize: 26, lineHeight: 32 },
  supportingStory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 2,
    borderRadius: 24,
    padding: 2,
    minHeight: 108,
  },
  supportingCopy: { flex: 1, minWidth: 0, gap: 4 },
  supportingTitle: { fontSize: 24, lineHeight: 29 },
  statusPanel: { padding: 24, borderRadius: 32, gap: 20 },
  message: { gap: 12 },
  skeleton: { height: 180, borderRadius: 80 },
  skeletonLine: { height: 24, borderRadius: 12, width: '70%' },
});

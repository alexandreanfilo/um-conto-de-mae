import type {
  CatalogErrorResponse,
  PublicCategoriesResponse,
  StoryDetailResponse,
  StoryListResponse,
} from '../src';

export const categories: PublicCategoriesResponse = {
  EMOTION: [{ id: 'emotion-id', name: 'Calm', slug: 'calm' }],
  TIME_OF_DAY: [],
  CLASSIC_CHARACTER: [],
};

export const list: StoryListResponse = {
  items: [{
    id: 'story-id', title: 'A story', author: 'Author', durationMs: 60000,
    artworkUrl: null, publishedAt: '2026-09-28T00:00:00.000Z',
  }],
  page: 1, pageSize: 12, total: 1,
};

export const detail: StoryDetailResponse = {
  ...list.items[0]!, synopsis: 'A short story', language: 'en',
  sourceCredit: 'Original work',
  categories: [{ ...categories.EMOTION[0]!, dimension: 'EMOTION' }],
  finalMediaId: 'media-id',
};

export const error: CatalogErrorResponse = {
  code: 'NOT_FOUND', message: 'Story not found.',
};

export const invalidDimension: PublicCategoriesResponse = {
  ...categories,
  // @ts-expect-error A translated category dimension is not a public field.
  EMOCAO: [],
};

export const invalidDetail: StoryDetailResponse = {
  ...detail,
  // @ts-expect-error Detail must expose selected final media, not a storage key.
  storageKey: 'private/file.mp3',
};

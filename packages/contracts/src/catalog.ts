export type CategoryDimension = 'EMOTION' | 'TIME_OF_DAY' | 'CLASSIC_CHARACTER';

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
}

export type PublicCategoriesResponse = Record<
  CategoryDimension,
  PublicCategory[]
>;

export interface StorySummary {
  id: string;
  title: string;
  author: string;
  durationMs: number;
  artworkUrl: string | null;
  publishedAt: string;
}

export interface StoryListResponse {
  items: StorySummary[];
  page: number;
  pageSize: number;
  total: number;
}

export interface StoryListQueryParams {
  page?: number;
  pageSize?: number;
  emotion?: string;
  timeOfDay?: string;
  classicCharacter?: string;
  q?: string;
}

export interface StoryCategory extends PublicCategory {
  dimension: CategoryDimension;
}

export interface StoryDetailResponse extends StorySummary {
  synopsis: string;
  language: string;
  sourceCredit: string;
  categories: StoryCategory[];
  finalMediaId: string;
}

export interface CatalogErrorResponse {
  code: 'VALIDATION_ERROR' | 'NOT_FOUND' | 'INTERNAL_ERROR';
  message: string;
}

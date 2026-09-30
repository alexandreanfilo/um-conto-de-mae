export type StarterCategoryDimension =
  'EMOTION' | 'TIME_OF_DAY' | 'CLASSIC_CHARACTER';

export interface StarterManifestItem {
  importId: string;
  title: string;
  synopsis: string;
  author: string;
  language: string;
  sourceUrl: string;
  rightsNote: string;
  categories: { dimension: StarterCategoryDimension; slug: string }[];
  audio: { file: string; mimeType: string };
  artwork: { file: string; alt: string };
  review: {
    status: 'PENDING' | 'APPROVED';
    reviewedById?: string;
    reviewedAt?: string;
  };
}

export interface StarterManifest {
  collectionMode: 'DEVELOPMENT_ONLY' | 'PUBLICATION';
  items: StarterManifestItem[];
}

export class ManifestValidationError extends Error {
  constructor(
    readonly importId: string,
    readonly field: string,
  ) {
    super(`Manifest item ${importId}: invalid ${field}.`);
  }
}

const dimensions = new Set<StarterCategoryDimension>([
  'EMOTION',
  'TIME_OF_DAY',
  'CLASSIC_CHARACTER',
]);

export function validateStarterManifest(input: unknown): StarterManifest {
  if (
    !isRecord(input) ||
    !['DEVELOPMENT_ONLY', 'PUBLICATION'].includes(String(input.collectionMode))
  ) {
    throw new ManifestValidationError('manifest', 'collectionMode');
  }
  const minimumItems = input.collectionMode === 'DEVELOPMENT_ONLY' ? 2 : 3;
  if (
    !Array.isArray(input.items) ||
    input.items.length < minimumItems ||
    input.items.length > 5
  ) {
    throw new ManifestValidationError('manifest', 'items');
  }
  const seen = new Set<string>();
  for (const value of input.items) {
    const item = isRecord(value) ? value : {};
    const importId =
      typeof item.importId === 'string' && /^[a-z0-9-]+$/.test(item.importId)
        ? item.importId
        : 'unknown';
    if (importId === 'unknown' || seen.has(importId)) {
      throw new ManifestValidationError(importId, 'importId');
    }
    seen.add(importId);
    for (const field of [
      'title',
      'synopsis',
      'author',
      'language',
      'sourceUrl',
      'rightsNote',
    ] as const) {
      if (typeof item[field] !== 'string' || !item[field].trim()) {
        throw new ManifestValidationError(importId, field);
      }
    }
    if (
      !Array.isArray(item.categories) ||
      item.categories.length === 0 ||
      item.categories.some(
        (category) =>
          !isRecord(category) ||
          !dimensions.has(category.dimension as StarterCategoryDimension) ||
          typeof category.slug !== 'string' ||
          !/^[a-z0-9-]+$/.test(category.slug),
      )
    ) {
      throw new ManifestValidationError(importId, 'categories');
    }
    for (const [field, required] of [
      ['audio', ['file', 'mimeType']],
      ['artwork', ['file', 'alt']],
    ] as const) {
      const asset = item[field];
      if (
        !isRecord(asset) ||
        required.some(
          (key) => typeof asset[key] !== 'string' || !asset[key].trim(),
        ) ||
        !isSafeAssetName(asset.file)
      ) {
        throw new ManifestValidationError(importId, field);
      }
    }
    if (
      !isRecord(item.review) ||
      !['PENDING', 'APPROVED'].includes(String(item.review.status))
    ) {
      throw new ManifestValidationError(importId, 'review');
    }
    if (
      input.collectionMode === 'DEVELOPMENT_ONLY' &&
      item.review.status !== 'PENDING'
    ) {
      throw new ManifestValidationError(importId, 'review');
    }
    if (
      input.collectionMode === 'PUBLICATION' &&
      (item.review.status !== 'APPROVED' ||
        !isNonempty(item.review.reviewedById) ||
        !isNonempty(item.review.reviewedAt) ||
        item.rightsNote === 'DEVELOPMENT_ONLY')
    ) {
      throw new ManifestValidationError(importId, 'review');
    }
  }
  return input as unknown as StarterManifest;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isSafeAssetName(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(value) &&
    value !== '.' &&
    value !== '..'
  );
}

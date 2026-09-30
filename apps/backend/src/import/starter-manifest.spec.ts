import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ManifestValidationError,
  StarterCategoryDimension,
  StarterManifest,
  validateStarterManifest,
} from './starter-manifest';

const fixture = JSON.parse(
  readFileSync(
    resolve(__dirname, '../../assets/catalog/manifest.json'),
    'utf8',
  ),
) as StarterManifest;

function copyFixture(): StarterManifest {
  return structuredClone(fixture);
}

describe('starter manifest validation', () => {
  it('accepts three stable development IDs and keeps every review pending', () => {
    const result = validateStarterManifest(copyFixture());
    expect(result.collectionMode).toBe('DEVELOPMENT_ONLY');
    expect(result.items.map((item) => item.importId)).toEqual([
      'synthetic-moon-one',
      'synthetic-moon-two',
      'synthetic-moon-three',
    ]);
    expect(result.items.map((item) => item.review.status)).toEqual([
      'PENDING',
      'PENDING',
      'PENDING',
    ]);
  });

  it('accepts two development items for internal review', () => {
    const manifest = copyFixture();
    manifest.items = manifest.items.slice(0, 2);
    expect(validateStarterManifest(manifest).items).toHaveLength(2);
  });

  it('keeps the three-item minimum for publication manifests', () => {
    const manifest = copyFixture();
    manifest.collectionMode = 'PUBLICATION';
    manifest.items = manifest.items.slice(0, 2);
    expect(() => validateStarterManifest(manifest)).toThrow(
      new ManifestValidationError('manifest', 'items'),
    );
  });

  it('rejects a development manifest with only one item', () => {
    const manifest = copyFixture();
    manifest.items = manifest.items.slice(0, 1);
    expect(() => validateStarterManifest(manifest)).toThrow(
      new ManifestValidationError('manifest', 'items'),
    );
  });

  it.each(['title', 'author', 'language', 'sourceUrl', 'rightsNote'] as const)(
    'rejects an item missing %s with a sanitized item identifier',
    (field) => {
      const manifest = copyFixture();
      manifest.items[0]![field] = '';
      expect(() => validateStarterManifest(manifest)).toThrow(
        new ManifestValidationError('synthetic-moon-one', field),
      );
    },
  );

  it('rejects an item without a valid category dimension', () => {
    const manifest = copyFixture();
    manifest.items[0]!.categories = [
      {
        dimension: 'EMOCAO' as StarterCategoryDimension,
        slug: 'calm',
      },
    ];
    expect(() => validateStarterManifest(manifest)).toThrow(
      new ManifestValidationError('synthetic-moon-one', 'categories'),
    );
  });

  it('rejects an audio path that escapes the asset directory', () => {
    const manifest = copyFixture();
    manifest.items[0]!.audio.file = '../secret.wav';
    expect(() => validateStarterManifest(manifest)).toThrow(
      new ManifestValidationError('synthetic-moon-one', 'audio'),
    );
  });

  it('rejects duplicate import IDs', () => {
    const manifest = copyFixture();
    manifest.items[1]!.importId = manifest.items[0]!.importId;
    expect(() => validateStarterManifest(manifest)).toThrow(
      new ManifestValidationError('synthetic-moon-one', 'importId'),
    );
  });

  it('rejects publication without an approved recorded review', () => {
    const manifest = copyFixture();
    manifest.collectionMode = 'PUBLICATION';
    expect(() => validateStarterManifest(manifest)).toThrow(
      new ManifestValidationError('synthetic-moon-one', 'review'),
    );
  });

  it('rejects an approved review on a development-only collection', () => {
    const manifest = copyFixture();
    manifest.items[0]!.review.status = 'APPROVED';
    expect(() => validateStarterManifest(manifest)).toThrow(
      new ManifestValidationError('synthetic-moon-one', 'review'),
    );
  });
});

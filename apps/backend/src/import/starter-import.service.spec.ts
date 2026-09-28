import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { FinalTrackImportService } from '../audio/import/final-track-import.service';
import { StarterCatalogService } from '../catalog/import/starter-catalog.service';
import { ForbiddenAccessError } from '../catalog/domain/access/catalog-access-policy';
import { StarterManifest, StarterManifestItem } from './starter-manifest';
import { StarterImportService } from './starter-import.service';

describe('starter import orchestration', () => {
  let assetDirectory: string;
  let catalog: { upsertDraft: jest.Mock; publish: jest.Mock };
  let audio: { import: jest.Mock };
  let service: StarterImportService;
  const actor = { id: 'admin-1', email: 'admin@example.test', role: 'ADMIN' as const };
  const now = new Date('2026-09-28T12:00:00.000Z');
  const item = (importId: string): StarterManifestItem => ({
    importId, title: `Story ${importId}`, synopsis: 'Synopsis', author: 'Author', language: 'en',
    sourceUrl: 'https://example.test/story', rightsNote: 'Licensed',
    categories: [{ dimension: 'EMOTION', slug: 'calm' }],
    audio: { file: 'audio.wav', mimeType: 'audio/wav' }, artwork: { file: 'art.svg', alt: 'Artwork' },
    review: { status: 'APPROVED', reviewedById: actor.id, reviewedAt: now.toISOString() },
  });
  const manifest: StarterManifest = { collectionMode: 'PUBLICATION', items: [item('one'), item('two'), item('three')] };

  beforeEach(async () => {
    assetDirectory = await mkdtemp(join(tmpdir(), 'starter-import-'));
    await writeFile(join(assetDirectory, 'art.svg'), '<svg/>');
    catalog = { upsertDraft: jest.fn().mockImplementation(async (current: StarterManifestItem) => ({ id: current.importId, importKey: current.importId })),
      publish: jest.fn().mockResolvedValue(undefined) };
    audio = { import: jest.fn().mockImplementation(async ({ storyId }: { storyId: string }) => ({ id: `track-${storyId}`, storyId })) };
    service = new StarterImportService(catalog as unknown as StarterCatalogService, audio as unknown as FinalTrackImportService);
  });
  afterEach(async () => { await rm(assetDirectory, { recursive: true, force: true }); });

  it('keeps the same story and track identities across two runs', async () => {
    const input = { manifest, assetDirectory, actor, now };
    expect(await service.run(input)).toEqual([
      { importId: 'one', status: 'PUBLISHED' }, { importId: 'two', status: 'PUBLISHED' },
      { importId: 'three', status: 'PUBLISHED' },
    ]);
    expect(await service.run(input)).toEqual([
      { importId: 'one', status: 'PUBLISHED' }, { importId: 'two', status: 'PUBLISHED' },
      { importId: 'three', status: 'PUBLISHED' },
    ]);
    expect(catalog.publish.mock.calls.map(([request]) => [request.story.id, request.track.id])).toEqual([
      ['one', 'track-one'], ['two', 'track-two'], ['three', 'track-three'],
      ['one', 'track-one'], ['two', 'track-two'], ['three', 'track-three'],
    ]);
  });

  it('leaves development-only items as drafts without the explicit preview action', async () => {
    const development: StarterManifest = { collectionMode: 'DEVELOPMENT_ONLY', items: manifest.items.map((value) => ({ ...value, rightsNote: 'DEVELOPMENT_ONLY', review: { status: 'PENDING' } })) };
    expect(await service.run({ manifest: development, assetDirectory, actor, now })).toEqual([
      { importId: 'one', status: 'DRAFT' }, { importId: 'two', status: 'DRAFT' },
      { importId: 'three', status: 'DRAFT' },
    ]);
    expect(catalog.publish).not.toHaveBeenCalled();
  });

  it('does not create a draft or import audio for an unauthorized actor', async () => {
    await expect(service.run({ manifest, assetDirectory, actor: { ...actor, role: 'PARENT' }, now })).rejects.toBeInstanceOf(ForbiddenAccessError);
    expect(catalog.upsertDraft).not.toHaveBeenCalled();
    expect(audio.import).not.toHaveBeenCalled();
  });

  it('leaves a failed audio item private and continues later items', async () => {
    audio.import.mockImplementation(async ({ storyId }: { storyId: string }) => {
      if (storyId === 'two') throw new Error('/private/secret/file.wav');
      return { id: `track-${storyId}`, storyId };
    });
    expect(await service.run({ manifest, assetDirectory, actor, now })).toEqual([
      { importId: 'one', status: 'PUBLISHED' }, { importId: 'two', status: 'FAILED' },
      { importId: 'three', status: 'PUBLISHED' },
    ]);
    expect(catalog.publish.mock.calls.map(([request]) => request.story.id)).toEqual(['one', 'three']);
  });

  it('reports a missing artwork item by ID without paths and leaves it private', async () => {
    const changed = { ...manifest, items: manifest.items.map((value, index) => index === 1 ? { ...value, artwork: { file: 'missing.svg', alt: 'Artwork' } } : value) };
    expect(await service.run({ manifest: changed, assetDirectory, actor, now })).toEqual([
      { importId: 'one', status: 'PUBLISHED' }, { importId: 'two', status: 'FAILED' },
      { importId: 'three', status: 'PUBLISHED' },
    ]);
    expect(catalog.publish.mock.calls.map(([request]) => request.story.id)).toEqual(['one', 'three']);
  });

  it('rejects malformed publication metadata before any domain write', async () => {
    const invalid = { ...manifest, items: [{ ...manifest.items[0], sourceUrl: '' }, ...manifest.items.slice(1)] };
    await expect(service.run({ manifest: invalid, assetDirectory, actor, now })).rejects.toThrow('invalid sourceUrl');
    expect(catalog.upsertDraft).not.toHaveBeenCalled();
  });

  it('requires explicit preview for development publication', async () => {
    const development: StarterManifest = { collectionMode: 'DEVELOPMENT_ONLY', items: manifest.items.map((value) => ({ ...value, rightsNote: 'DEVELOPMENT_ONLY', review: { status: 'PENDING' } })) };
    await service.run({ manifest: development, assetDirectory, actor, now, developmentPreview: true });
    expect(catalog.publish).toHaveBeenCalledTimes(3);
    expect(catalog.publish.mock.calls.map(([request]) => request.developmentPreview)).toEqual([true, true, true]);
  });
});

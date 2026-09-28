import { AuthenticatedActor } from '../../auth/authenticated-actor';
import { StarterManifestItem } from '../../import/starter-manifest';
import { ForbiddenAccessError } from '../domain/access/catalog-access-policy';
import { StarterCatalogRepository, StarterCatalogService, StarterPublicationError, StarterStoryRecord } from './starter-catalog.service';

describe('starter catalog import', () => {
  const admin: AuthenticatedActor = { id: 'admin-1', email: 'admin@example.test', role: 'ADMIN' };
  const parent: AuthenticatedActor = { ...admin, role: 'PARENT' };
  const item: StarterManifestItem = {
    importId: 'starter-1', title: 'Story', synopsis: 'Synopsis', author: 'Author', language: 'en',
    sourceUrl: 'https://example.test/story', rightsNote: 'License approved',
    categories: [{ dimension: 'EMOTION', slug: 'calm' }],
    audio: { file: 'story.wav', mimeType: 'audio/wav' }, artwork: { file: 'story.svg', alt: 'Artwork' },
    review: { status: 'APPROVED', reviewedById: 'admin-1', reviewedAt: '2026-09-28T00:00:00.000Z' },
  };
  const story: StarterStoryRecord = { id: 'story-1', importKey: 'starter-1', ownerId: 'admin-1',
    status: 'DRAFT', title: item.title, synopsis: item.synopsis, author: item.author,
    language: item.language, sourceUrl: item.sourceUrl, rightsNote: item.rightsNote,
    publishedTrackId: null };
  const track = { id: 'track-1', storyId: 'story-1', kind: 'FINAL' as const,
    validationStatus: 'VALID' as const, storageAvailable: true as const };
  const now = new Date('2026-09-28T12:00:00.000Z');
  let repository: jest.Mocked<StarterCatalogRepository>;
  let service: StarterCatalogService;

  beforeEach(() => {
    repository = { findByImportKey: jest.fn().mockResolvedValue(null),
      createDraft: jest.fn().mockResolvedValue(story), updateDraft: jest.fn().mockResolvedValue(undefined),
      publish: jest.fn().mockResolvedValue(undefined) };
    service = new StarterCatalogService(repository);
  });

  it('creates an import-owned private draft under the ADMIN actor', async () => {
    expect(await service.upsertDraft(item, admin)).toEqual(story);
    expect(repository.createDraft).toHaveBeenCalledWith({ item, ownerId: 'admin-1' });
  });

  it('reuses the same story ID when a draft is imported again', async () => {
    repository.findByImportKey.mockResolvedValue(story);
    expect((await service.upsertDraft(item, admin)).id).toBe('story-1');
    expect(repository.createDraft).not.toHaveBeenCalled();
  });

  it('does not let a parent import a draft', async () => {
    await expect(service.upsertDraft(item, parent)).rejects.toBeInstanceOf(ForbiddenAccessError);
    expect(repository.createDraft).not.toHaveBeenCalled();
  });

  it('does not rewrite a published story after metadata changes', async () => {
    repository.findByImportKey.mockResolvedValue({ ...story, status: 'PUBLISHED', publishedTrackId: 'track-1' });
    await expect(service.upsertDraft({ ...item, title: 'Changed' }, admin)).rejects.toBeInstanceOf(StarterPublicationError);
    expect(repository.updateDraft).not.toHaveBeenCalled();
  });

  it('publishes only with credits, matching validated final media, and ADMIN review', async () => {
    await service.publish({ story, item, actor: admin, track, collectionMode: 'PUBLICATION', now });
    expect(repository.publish).toHaveBeenCalledWith({ storyId: 'story-1', trackId: 'track-1', reviewerId: 'admin-1', reviewedAt: now });
  });

  it('denies publication when the reviewer is not the importing ADMIN', async () => {
    await expect(service.publish({ story, item: { ...item, review: { ...item.review, reviewedById: 'other' } }, actor: admin, track, collectionMode: 'PUBLICATION', now })).rejects.toBeInstanceOf(StarterPublicationError);
    expect(repository.publish).not.toHaveBeenCalled();
  });

  it('denies publication when source or rights credit is absent', async () => {
    await expect(service.publish({ story, item: { ...item, sourceUrl: '' }, actor: admin, track, collectionMode: 'PUBLICATION', now })).rejects.toBeInstanceOf(StarterPublicationError);
    await expect(service.publish({ story, item: { ...item, rightsNote: '' }, actor: admin, track, collectionMode: 'PUBLICATION', now })).rejects.toBeInstanceOf(StarterPublicationError);
    expect(repository.publish).not.toHaveBeenCalled();
  });

  it('denies publication when Audio cannot prove selected final readiness', async () => {
    await expect(service.publish({ story, item, actor: admin, track: { ...track, storyId: 'other' }, collectionMode: 'PUBLICATION', now })).rejects.toBeInstanceOf(StarterPublicationError);
    await expect(service.publish({ story, item, actor: admin, track: { ...track, storageAvailable: false as true }, collectionMode: 'PUBLICATION', now })).rejects.toBeInstanceOf(StarterPublicationError);
    expect(repository.publish).not.toHaveBeenCalled();
  });

  it('keeps pending-review development fixtures private by default', async () => {
    await expect(service.publish({ story, item: { ...item, rightsNote: 'DEVELOPMENT_ONLY', review: { status: 'PENDING' } }, actor: admin, track, collectionMode: 'DEVELOPMENT_ONLY', now })).rejects.toBeInstanceOf(StarterPublicationError);
    expect(repository.publish).not.toHaveBeenCalled();
  });

  it('rejects development rights markers in publication mode', async () => {
    await expect(service.publish({ story, item: { ...item, rightsNote: 'DEVELOPMENT_ONLY' }, actor: admin, track, collectionMode: 'PUBLICATION', now })).rejects.toBeInstanceOf(StarterPublicationError);
  });

  it('permits an explicitly requested development preview under ADMIN review in nonproduction', async () => {
    await service.publish({ story, item: { ...item, rightsNote: 'DEVELOPMENT_ONLY', review: { status: 'PENDING' } },
      actor: admin, track, collectionMode: 'DEVELOPMENT_ONLY', developmentPreview: true, now });
    expect(repository.publish).toHaveBeenCalledWith({ storyId: 'story-1', trackId: 'track-1', reviewerId: 'admin-1', reviewedAt: now });
  });

  it('denies development preview in production', async () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      await expect(service.publish({ story, item: { ...item, rightsNote: 'DEVELOPMENT_ONLY', review: { status: 'PENDING' } },
        actor: admin, track, collectionMode: 'DEVELOPMENT_ONLY', developmentPreview: true, now })).rejects.toBeInstanceOf(StarterPublicationError);
      expect(repository.publish).not.toHaveBeenCalled();
    } finally {
      process.env.NODE_ENV = previous;
    }
  });
});

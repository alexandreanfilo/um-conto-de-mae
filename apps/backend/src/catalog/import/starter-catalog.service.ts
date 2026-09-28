import { AuthenticatedActor } from '../../auth/authenticated-actor';
import { assertAdmin } from '../domain/access/catalog-access-policy';
import { StarterManifestItem } from '../../import/starter-manifest';

export interface StarterStoryRecord {
  id: string;
  importKey: string;
  ownerId: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  title: string;
  synopsis: string;
  author: string;
  language: string;
  sourceUrl: string;
  rightsNote: string;
  publishedTrackId: string | null;
}

export interface StarterCatalogRepository {
  findByImportKey(importKey: string): Promise<StarterStoryRecord | null>;
  createDraft(input: { item: StarterManifestItem; ownerId: string }): Promise<StarterStoryRecord>;
  updateDraft(input: { storyId: string; item: StarterManifestItem }): Promise<void>;
  publish(input: { storyId: string; trackId: string; reviewerId: string; reviewedAt: Date }): Promise<void>;
}

export interface FinalTrackPublicationProof {
  id: string;
  storyId: string;
  kind: 'FINAL';
  validationStatus: 'VALID';
  storageAvailable: true;
}

export class StarterPublicationError extends Error {
  constructor() {
    super('Starter story is not eligible for publication.');
  }
}

export class StarterCatalogService {
  constructor(private readonly repository: StarterCatalogRepository) {}

  async upsertDraft(item: StarterManifestItem, actor: AuthenticatedActor): Promise<StarterStoryRecord> {
    assertAdmin(actor);
    const existing = await this.repository.findByImportKey(item.importId);
    if (!existing) {
      return this.repository.createDraft({ item, ownerId: actor.id });
    }
    if (existing.status === 'ARCHIVED') throw new StarterPublicationError();
    if (existing.status === 'PUBLISHED') {
      if ([existing.title, existing.synopsis, existing.author, existing.language, existing.sourceUrl, existing.rightsNote].join('\0') !==
        [item.title, item.synopsis, item.author, item.language, item.sourceUrl, item.rightsNote].join('\0')) {
        throw new StarterPublicationError();
      }
      return existing;
    }
    await this.repository.updateDraft({ storyId: existing.id, item });
    return { ...existing, title: item.title, synopsis: item.synopsis, author: item.author,
      language: item.language, sourceUrl: item.sourceUrl, rightsNote: item.rightsNote };
  }

  async publish(input: {
    story: StarterStoryRecord;
    item: StarterManifestItem;
    actor: AuthenticatedActor;
    track: FinalTrackPublicationProof;
    collectionMode: 'PUBLICATION' | 'DEVELOPMENT_ONLY';
    developmentPreview?: boolean;
    now: Date;
  }): Promise<void> {
    assertAdmin(input.actor);
    const { item, story, track } = input;
    const approved = item.review.status === 'APPROVED' &&
      item.review.reviewedById === input.actor.id &&
      Boolean(item.review.reviewedAt);
    const preview = input.collectionMode === 'DEVELOPMENT_ONLY' &&
      input.developmentPreview === true && process.env.NODE_ENV !== 'production' &&
      item.rightsNote === 'DEVELOPMENT_ONLY';
    if ((!approved && !preview) ||
      item.importId !== story.importKey ||
      !item.title || !item.author || !item.language || !item.sourceUrl || !item.rightsNote ||
      !item.categories.length || !track.storageAvailable || track.kind !== 'FINAL' ||
      track.validationStatus !== 'VALID' || track.storyId !== story.id ||
      (story.status === 'PUBLISHED' && story.publishedTrackId !== track.id) ||
      story.status === 'ARCHIVED') {
      throw new StarterPublicationError();
    }
    if (input.collectionMode === 'PUBLICATION' && item.rightsNote === 'DEVELOPMENT_ONLY') {
      throw new StarterPublicationError();
    }
    await this.repository.publish({ storyId: story.id, trackId: track.id,
      reviewerId: input.actor.id, reviewedAt: input.now });
  }
}

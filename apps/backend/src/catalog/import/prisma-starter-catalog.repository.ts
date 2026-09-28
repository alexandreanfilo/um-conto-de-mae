import { DatabaseService } from '../../database/database.service';
import { StarterManifestItem } from '../../import/starter-manifest';
import { StarterCatalogRepository, StarterStoryRecord } from './starter-catalog.service';

export class PrismaStarterCatalogRepository implements StarterCatalogRepository {
  constructor(private readonly database: DatabaseService) {}

  async findByImportKey(importKey: string): Promise<StarterStoryRecord | null> {
    const story = await this.database.client.story.findUnique({ where: { importKey } });
    return story?.importKey ? { id: story.id, importKey: story.importKey, ownerId: story.ownerId,
      status: story.status, title: story.title, synopsis: story.synopsis, author: story.author,
      language: story.language, sourceUrl: story.sourceUrl, rightsNote: story.rightsNote,
      publishedTrackId: story.publishedTrackId } : null;
  }

  async createDraft(input: { item: StarterManifestItem; ownerId: string }): Promise<StarterStoryRecord> {
    const story = await this.database.client.story.create({ data: {
      importKey: input.item.importId, ownerId: input.ownerId, status: 'DRAFT',
      title: input.item.title, synopsis: input.item.synopsis, author: input.item.author,
      language: input.item.language, sourceUrl: input.item.sourceUrl, rightsNote: input.item.rightsNote,
      categories: { create: input.item.categories.map((category) => ({
        category: { connectOrCreate: { where: { dimension_slug: category },
          create: { ...category, name: category.slug.replaceAll('-', ' ') } } },
      })) },
    } });
    return { id: story.id, importKey: input.item.importId, ownerId: story.ownerId,
      status: story.status, title: story.title, synopsis: story.synopsis,
      author: story.author, language: story.language, sourceUrl: story.sourceUrl,
      rightsNote: story.rightsNote, publishedTrackId: story.publishedTrackId };
  }

  async updateDraft(input: { storyId: string; item: StarterManifestItem }): Promise<void> {
    await this.database.client.story.update({ where: { id: input.storyId }, data: {
      title: input.item.title, synopsis: input.item.synopsis, author: input.item.author,
      language: input.item.language, sourceUrl: input.item.sourceUrl, rightsNote: input.item.rightsNote,
      categories: { deleteMany: {}, create: input.item.categories.map((category) => ({
        category: { connectOrCreate: { where: { dimension_slug: category },
          create: { ...category, name: category.slug.replaceAll('-', ' ') } } },
      })) },
    } });
  }

  async publish(input: { storyId: string; trackId: string; reviewerId: string; reviewedAt: Date }): Promise<void> {
    await this.database.client.story.update({ where: { id: input.storyId }, data: {
      status: 'PUBLISHED', publishedTrackId: input.trackId, publishedAt: input.reviewedAt,
      reviewedById: input.reviewerId, reviewedAt: input.reviewedAt,
    } });
  }
}

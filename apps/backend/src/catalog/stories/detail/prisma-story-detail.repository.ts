import { DatabaseService } from '../../../database/database.service';
import { PublishedStoryDetailRepository } from './story-detail-query';

export class PrismaStoryDetailRepository implements PublishedStoryDetailRepository {
  constructor(private readonly database: DatabaseService) {}

  async findCandidate(id: string, includeDevelopmentFixtures: boolean) {
    const story = await this.database.client.story.findFirst({ where: {
      id, status: 'PUBLISHED', publishedAt: { not: null }, publishedTrackId: { not: null },
      ...(!includeDevelopmentFixtures ? { rightsNote: { not: 'DEVELOPMENT_ONLY' } } : {}),
    }, select: {
      id: true, title: true, synopsis: true, author: true, language: true,
      sourceUrl: true, publishedAt: true, publishedTrackId: true,
      categories: { select: { category: { select: { id: true, name: true, slug: true, dimension: true } } },
        orderBy: { category: { name: 'asc' } } },
    } });
    if (!story?.publishedAt || !story.publishedTrackId) return null;
    return { id: story.id, title: story.title, synopsis: story.synopsis,
      author: story.author, language: story.language, sourceUrl: story.sourceUrl,
      publishedAt: story.publishedAt, publishedTrackId: story.publishedTrackId,
      categories: story.categories.map((link) => link.category) };
  }
}

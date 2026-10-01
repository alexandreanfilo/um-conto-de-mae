import { DatabaseService } from '../../../database/database.service';
import {
  PublishedStoryCandidateRepository,
  StoryListFilters,
} from './story-list-query';

export class PrismaStoryListRepository implements PublishedStoryCandidateRepository {
  constructor(private readonly database: DatabaseService) {}

  async findCandidates(
    filters: StoryListFilters,
    includeDevelopmentFixtures: boolean,
    search?: string,
  ) {
    const rows = await this.database.client.story.findMany({
      where: {
        status: 'PUBLISHED',
        publishedAt: { not: null },
        publishedTrackId: { not: null },
        ...(!includeDevelopmentFixtures
          ? { rightsNote: { not: 'DEVELOPMENT_ONLY' } }
          : {}),
        AND: [
          ...Object.entries(filters).map(([dimension, slug]) => ({
            categories: {
              some: {
                category: {
                  dimension: dimension as keyof StoryListFilters,
                  slug,
                },
              },
            },
          })),
          ...(search
            ? [
                {
                  OR: [
                    {
                      title: { contains: search, mode: 'insensitive' as const },
                    },
                    {
                      synopsis: {
                        contains: search,
                        mode: 'insensitive' as const,
                      },
                    },
                  ],
                },
              ]
            : []),
        ],
      },
      orderBy: [{ publishedAt: 'desc' }, { id: 'asc' }],
      select: {
        id: true,
        title: true,
        author: true,
        publishedAt: true,
        publishedTrackId: true,
      },
    });
    return rows
      .filter(
        (row) => row.publishedAt !== null && row.publishedTrackId !== null,
      )
      .map((row) => ({
        ...row,
        publishedAt: row.publishedAt!,
        publishedTrackId: row.publishedTrackId!,
      }));
  }
}

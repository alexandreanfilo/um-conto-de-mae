import { DatabaseService } from '../../database/database.service';

export interface CatalogSelectionQuery {
  isSelectedPublishedFinal(trackId: string, storyId?: string): Promise<boolean>;
}

export const CATALOG_SELECTION_QUERY = Symbol('CATALOG_SELECTION_QUERY');

export class PrismaCatalogSelectionQuery implements CatalogSelectionQuery {
  constructor(private readonly database: DatabaseService, private readonly includeDevelopmentFixtures: boolean) {}

  async isSelectedPublishedFinal(trackId: string, storyId?: string): Promise<boolean> {
    const count = await this.database.client.story.count({ where: {
      ...(storyId ? { id: storyId } : {}),
      publishedTrackId: trackId, status: 'PUBLISHED', publishedAt: { not: null },
      reviewedById: { not: null }, reviewedAt: { not: null },
      ...(!this.includeDevelopmentFixtures ? { rightsNote: { not: 'DEVELOPMENT_ONLY' } } : {}),
    } });
    return count > 0;
  }
}

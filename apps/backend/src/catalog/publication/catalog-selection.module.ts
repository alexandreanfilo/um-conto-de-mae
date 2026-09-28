import { DynamicModule, Module } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service';
import { CATALOG_SELECTION_QUERY, PrismaCatalogSelectionQuery } from './catalog-selection-query';

@Module({})
export class CatalogSelectionModule {
  static forRoot(databaseModule: DynamicModule): DynamicModule {
    return { module: CatalogSelectionModule, imports: [databaseModule], providers: [
      { provide: CATALOG_SELECTION_QUERY, inject: [DatabaseService],
        useFactory: (database: DatabaseService) => new PrismaCatalogSelectionQuery(database,
          process.env.NODE_ENV !== 'production' && process.env.STORY_DEVELOPMENT_PREVIEW_CATALOG === 'true') },
    ], exports: [CATALOG_SELECTION_QUERY] };
  }
}

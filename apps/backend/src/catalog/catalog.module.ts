import { DynamicModule, Module } from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { AUDIO_FINAL_QUERY, AudioFinalQuery } from '../audio/readiness/audio-final-query';
import { PrismaPublicCategoriesRepository } from './categories/prisma-public-categories.repository';
import { PublicCategoriesController } from './categories/public-categories.controller';
import { PublicCategoriesService } from './categories/public-categories.service';
import { PrismaStoryListRepository } from './stories/list/prisma-story-list.repository';
import { StoryListController } from './stories/list/story-list.controller';
import { StoryListQuery } from './stories/list/story-list-query';

@Module({})
export class CatalogModule {
  static forRoot(databaseModule: DynamicModule, audioReadModule: DynamicModule): DynamicModule {
    return {
      module: CatalogModule,
      imports: [databaseModule, audioReadModule],
      controllers: [PublicCategoriesController, StoryListController],
      providers: [{ provide: PublicCategoriesService, inject: [DatabaseService],
        useFactory: (database: DatabaseService) => new PublicCategoriesService(new PrismaPublicCategoriesRepository(database)) },
        { provide: StoryListQuery, inject: [DatabaseService, AUDIO_FINAL_QUERY],
          useFactory: (database: DatabaseService, audio: AudioFinalQuery) => new StoryListQuery(
            new PrismaStoryListRepository(database), audio,
            process.env.NODE_ENV !== 'production' && process.env.STORY_DEVELOPMENT_PREVIEW_CATALOG === 'true',
          ) },
      ],
    };
  }
}

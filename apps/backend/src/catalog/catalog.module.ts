import { DynamicModule, Module } from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { PrismaPublicCategoriesRepository } from './categories/prisma-public-categories.repository';
import { PublicCategoriesController } from './categories/public-categories.controller';
import { PublicCategoriesService } from './categories/public-categories.service';

@Module({})
export class CatalogModule {
  static forRoot(databaseModule: DynamicModule): DynamicModule {
    return {
      module: CatalogModule,
      imports: [databaseModule],
      controllers: [PublicCategoriesController],
      providers: [{ provide: PublicCategoriesService, inject: [DatabaseService],
        useFactory: (database: DatabaseService) => new PublicCategoriesService(new PrismaPublicCategoriesRepository(database)) }],
    };
  }
}

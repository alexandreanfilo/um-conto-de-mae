import { PrismaPg } from '@prisma/adapter-pg';
import { DynamicModule, Module } from '@nestjs/common';

import { PrismaClient } from '../generated/prisma/client';
import { DatabaseService } from './database.service';

@Module({})
export class DatabaseModule {
  public static forRoot(databaseUrl: string): DynamicModule {
    const adapter = new PrismaPg({ connectionString: databaseUrl });
    return DatabaseModule.forClient(new PrismaClient({ adapter }));
  }

  public static forClient(client: PrismaClient): DynamicModule {
    return {
      module: DatabaseModule,
      providers: [
        {
          provide: DatabaseService,
          useFactory: () => new DatabaseService(client),
        },
      ],
      exports: [DatabaseService],
    };
  }
}

import { PrismaPg } from '@prisma/adapter-pg';
import { DynamicModule, Module } from '@nestjs/common';

import { PrismaClient } from '../generated/prisma/client';
import { DatabaseService } from './database.service';

@Module({})
export class DatabaseModule {
  public static forRoot(databaseUrl: string): DynamicModule {
    return {
      module: DatabaseModule,
      providers: [
        {
          provide: DatabaseService,
          useFactory: () => {
            const adapter = new PrismaPg({ connectionString: databaseUrl });
            return new DatabaseService(new PrismaClient({ adapter }));
          },
        },
      ],
      exports: [DatabaseService],
    };
  }
}

import { PrismaPg } from '@prisma/adapter-pg';

import { loadConfiguration } from '../../config/load-configuration';
import { DatabaseService } from '../../database/database.service';
import { PrismaClient } from '../../generated/prisma/client';
import { CategorySeedService } from './category-seed.service';
import { PrismaCategorySeedRepository } from './prisma-category-seed.repository';

async function seed(): Promise<void> {
  const config = loadConfiguration(process.env);
  const adapter = new PrismaPg({ connectionString: config.databaseUrl });
  const database = new DatabaseService(new PrismaClient({ adapter }));

  await database.onModuleInit();
  try {
    const repository = new PrismaCategorySeedRepository(database);
    await new CategorySeedService(repository).seed();
  } finally {
    await database.onModuleDestroy();
  }
}

void seed().catch(() => {
  process.stderr.write('Category seed failed.\n');
  process.exitCode = 1;
});

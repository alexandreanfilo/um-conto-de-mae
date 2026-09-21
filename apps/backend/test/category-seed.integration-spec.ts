import { PrismaPg } from '@prisma/adapter-pg';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

import { CategorySeedService } from '../src/catalog/seeding/category-seed.service';
import { PrismaCategorySeedRepository } from '../src/catalog/seeding/prisma-category-seed.repository';
import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';

const backendRoot = resolve(__dirname, '..');
const prismaBinary = resolve(backendRoot, 'node_modules/.bin/prisma');

describe('foundation category seed', () => {
  let container: StartedPostgreSqlContainer;
  let database: DatabaseService;
  let service: CategorySeedService;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    const databaseUrl = container.getConnectionUri();
    execFileSync(
      prismaBinary,
      ['migrate', 'deploy', '--config', 'prisma.config.ts'],
      {
        cwd: backendRoot,
        env: { ...process.env, DATABASE_URL: databaseUrl },
        stdio: 'pipe',
      },
    );
    const adapter = new PrismaPg({ connectionString: databaseUrl });
    database = new DatabaseService(new PrismaClient({ adapter }));
    await database.onModuleInit();
    service = new CategorySeedService(
      new PrismaCategorySeedRepository(database),
    );
  });

  beforeEach(async () => {
    await database.client.category.deleteMany();
  });

  afterAll(async () => {
    await database?.onModuleDestroy();
    await container?.stop();
  });

  it('creates exactly one configured category for each dimension', async () => {
    await service.seed();

    const categories = await database.client.category.findMany({
      orderBy: { slug: 'asc' },
      select: { dimension: true, name: true, slug: true },
    });
    expect(categories).toEqual([
      {
        dimension: 'TIME_OF_DAY',
        name: 'Bedtime',
        slug: 'bedtime',
      },
      {
        dimension: 'EMOTION',
        name: 'Calm',
        slug: 'calm',
      },
      {
        dimension: 'CLASSIC_CHARACTER',
        name: 'Classic tales',
        slug: 'classic-tales',
      },
    ]);
    await expect(database.client.userProfile.count()).resolves.toBe(0);
    await expect(database.client.story.count()).resolves.toBe(0);
  });

  it('keeps one row per configured key after repeated runs', async () => {
    await service.seed();
    await service.seed();

    await expect(database.client.category.count()).resolves.toBe(3);
  });

  it('keeps one row per configured key during concurrent runs', async () => {
    await Promise.all([service.seed(), service.seed(), service.seed()]);

    await expect(database.client.category.count()).resolves.toBe(3);
    const distinctKeys = await database.client.$queryRaw<
      Array<{ count: bigint }>
    >`SELECT COUNT(DISTINCT (dimension, slug)) AS count FROM categories`;
    expect(distinctKeys[0]?.count).toBe(3n);
  });
});

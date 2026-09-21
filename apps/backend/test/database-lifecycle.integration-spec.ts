import { PrismaPg } from '@prisma/adapter-pg';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { Pool } from 'pg';

import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';

describe('database lifecycle', () => {
  let container: StartedPostgreSqlContainer;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
  });

  afterAll(async () => {
    await container.stop();
  });

  it('connects to and probes a real PostgreSQL database', async () => {
    const pool = new Pool({ connectionString: container.getConnectionUri() });
    const adapter = new PrismaPg(pool, { disposeExternalPool: true });
    const service = new DatabaseService(new PrismaClient({ adapter }));

    await service.onModuleInit();
    await expect(service.probe()).resolves.toBeUndefined();
    await service.onModuleDestroy();
  });

  it('releases the underlying pool during shutdown', async () => {
    const pool = new Pool({ connectionString: container.getConnectionUri() });
    const adapter = new PrismaPg(pool, { disposeExternalPool: true });
    const service = new DatabaseService(new PrismaClient({ adapter }));

    await service.onModuleInit();
    await service.onModuleDestroy();

    await expect(pool.query('SELECT 1')).rejects.toThrow(
      'Cannot use a pool after calling end',
    );
  });
});

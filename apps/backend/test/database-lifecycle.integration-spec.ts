import { PrismaPg } from '@prisma/adapter-pg';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Pool } from 'pg';

import { DatabaseModule } from '../src/database/database.module';
import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';

describe('database lifecycle', () => {
  let container: StartedPostgreSqlContainer;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine')
      .withStartupTimeout(60_000)
      .start();
  }, 75_000);

  afterAll(async () => {
    await container?.stop();
  }, 30_000);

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

  it('releases the pool when Nest closes the imported DatabaseModule', async () => {
    const pool = new Pool({ connectionString: container.getConnectionUri() });
    const adapter = new PrismaPg(pool, { disposeExternalPool: true });
    const client = new PrismaClient({ adapter });
    const moduleReference = await Test.createTestingModule({
      imports: [DatabaseModule.forClient(client)],
    }).compile();
    const application: INestApplication =
      moduleReference.createNestApplication();
    let closed = false;

    try {
      await application.init();
      await expect(
        application.get(DatabaseService).probe(),
      ).resolves.toBeUndefined();

      await application.close();
      closed = true;

      await expect(pool.query('SELECT 1')).rejects.toThrow(
        'Cannot use a pool after calling end',
      );
    } finally {
      if (!closed) {
        await application.close();
      }
    }
  });
});

import { PrismaPg } from '@prisma/adapter-pg';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import request from 'supertest';

import { OpenApiController } from '../src/auth/login/openapi.controller';
import { configureApplication } from '../src/bootstrap/configure-application';
import { RedactingLogger } from '../src/bootstrap/redacting-logger';
import { CatalogModule } from '../src/catalog/catalog.module';
import { AudioReadModule } from '../src/audio/readiness/audio-read.module';
import { PublicCategoriesService } from '../src/catalog/categories/public-categories.service';
import { DatabaseModule } from '../src/database/database.module';
import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';

const backendRoot = resolve(__dirname, '..');

describe('public categories HTTP and Prisma boundary', () => {
  let container: StartedPostgreSqlContainer;
  let database: DatabaseService;
  let app: INestApplication;
  const logger = new RedactingLogger({ debug: jest.fn(), error: jest.fn(), fatal: jest.fn(), log: jest.fn(), verbose: jest.fn(), warn: jest.fn() });

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    execFileSync(resolve(backendRoot, 'node_modules/.bin/prisma'), ['migrate', 'deploy', '--config', 'prisma.config.ts'], {
      cwd: backendRoot, env: { ...process.env, DATABASE_URL: container.getConnectionUri() }, stdio: 'pipe',
    });
    const client = new PrismaClient({ adapter: new PrismaPg({ connectionString: container.getConnectionUri() }) });
    database = new DatabaseService(client);
    const moduleRef = await Test.createTestingModule({
      imports: [CatalogModule.forRoot(DatabaseModule.forClient(client), AudioReadModule.forRoot(DatabaseModule.forClient(client)))],
      controllers: [OpenApiController],
    }).compile();
    app = moduleRef.createNestApplication({ logger });
    configureApplication(app, logger);
    await app.init();
  });

  beforeEach(async () => { await database.client.category.deleteMany(); });
  afterAll(async () => { await app?.close(); await database?.onModuleDestroy(); await container?.stop(); });

  it('returns all three empty dimension groups', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/categories').expect(200);
    expect(response.body).toEqual({ EMOTION: [], TIME_OF_DAY: [], CLASSIC_CHARACTER: [] });
  });

  it('returns seeded categories without story or private fields', async () => {
    await database.client.category.createMany({ data: [
      { dimension: 'EMOTION', slug: 'calm', name: 'Calm' },
      { dimension: 'TIME_OF_DAY', slug: 'night', name: 'Night' },
      { dimension: 'CLASSIC_CHARACTER', slug: 'fox', name: 'Fox' },
    ] });
    const response = await request(app.getHttpServer()).get('/api/v1/categories').expect(200);
    expect(response.body).toEqual({
      EMOTION: [{ id: expect.any(String), name: 'Calm', slug: 'calm' }],
      TIME_OF_DAY: [{ id: expect.any(String), name: 'Night', slug: 'night' }],
      CLASSIC_CHARACTER: [{ id: expect.any(String), name: 'Fox', slug: 'fox' }],
    });
    expect(JSON.stringify(response.body)).not.toContain('stories');
  });

  it('maps query failure to a sanitized API error', async () => {
    const categories = app.get(PublicCategoriesService);
    const original = categories.list.bind(categories);
    categories.list = async () => { throw new Error('postgresql://admin:secret@private/story'); };
    try {
      const response = await request(app.getHttpServer()).get('/api/v1/categories').expect(500);
      expect(response.body).toEqual({ code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' });
      expect(JSON.stringify(response.body)).not.toContain('secret');
    } finally { categories.list = original; }
  });

  it('documents the public categories route in OpenAPI', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/openapi.json').expect(200);
    expect(response.body.paths['/api/v1/categories'].get.responses['200'].description).toBe('Categories grouped by dimension');
  });
});

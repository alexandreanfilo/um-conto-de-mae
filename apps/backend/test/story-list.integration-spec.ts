import { PrismaPg } from '@prisma/adapter-pg';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import request from 'supertest';

import { AudioReadModule } from '../src/audio/readiness/audio-read.module';
import { OpenApiController } from '../src/auth/login/openapi.controller';
import { configureApplication } from '../src/bootstrap/configure-application';
import { RedactingLogger } from '../src/bootstrap/redacting-logger';
import { CatalogModule } from '../src/catalog/catalog.module';
import { StoryListQuery } from '../src/catalog/stories/list/story-list-query';
import { DatabaseModule } from '../src/database/database.module';
import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';

const backendRoot = resolve(__dirname, '..');

describe('public story HTTP boundary', () => {
  let container: StartedPostgreSqlContainer;
  let database: DatabaseService;
  let app: INestApplication;
  let ownerId: string;
  let ids: Record<string, string>;
  const logger = new RedactingLogger({
    debug: jest.fn(),
    error: jest.fn(),
    fatal: jest.fn(),
    log: jest.fn(),
    verbose: jest.fn(),
    warn: jest.fn(),
  });

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    execFileSync(
      resolve(backendRoot, 'node_modules/.bin/prisma'),
      ['migrate', 'deploy', '--config', 'prisma.config.ts'],
      {
        cwd: backendRoot,
        env: { ...process.env, DATABASE_URL: container.getConnectionUri() },
        stdio: 'pipe',
      },
    );
    const client = new PrismaClient({
      adapter: new PrismaPg({ connectionString: container.getConnectionUri() }),
    });
    database = new DatabaseService(client);
    const moduleRef = await Test.createTestingModule({
      imports: [
        CatalogModule.forRoot(
          DatabaseModule.forClient(client),
          AudioReadModule.forRoot(DatabaseModule.forClient(client)),
        ),
      ],
      controllers: [OpenApiController],
    }).compile();
    app = moduleRef.createNestApplication({ logger });
    configureApplication(app, logger);
    await app.init();
    const owner = await database.client.userProfile.create({
      data: {
        email: 'story-list@example.test',
        passwordHash: 'unused',
        role: 'ADMIN',
      },
    });
    ownerId = owner.id;
    await database.client.category.createMany({
      data: [
        { dimension: 'EMOTION', slug: 'calm', name: 'Calm' },
        { dimension: 'EMOTION', slug: 'joy', name: 'Joy' },
        { dimension: 'TIME_OF_DAY', slug: 'night', name: 'Night' },
        { dimension: 'CLASSIC_CHARACTER', slug: 'fox', name: 'Fox' },
      ],
    });
  });

  beforeEach(async () => {
    await database.client.storyCategory.deleteMany();
    await database.client.story.updateMany({
      data: { publishedTrackId: null },
    });
    await database.client.audioTrack.deleteMany();
    await database.client.story.deleteMany();
    ids = {};
    ids.newer = await createStory('Newer', '2026-09-28T12:00:00.000Z', [
      'calm',
      'night',
      'fox',
    ]);
    ids.older = await createStory('Older', '2026-09-27T12:00:00.000Z', [
      'joy',
      'night',
    ]);
    ids.draft = await createStory(
      'Draft',
      '2026-09-29T12:00:00.000Z',
      ['calm'],
      'DRAFT',
    );
    ids.invalid = await createStory(
      'Invalid',
      '2026-09-30T12:00:00.000Z',
      ['calm'],
      'PUBLISHED',
      'INVALID',
    );
    ids.development = await createStory(
      'Development',
      '2026-09-30T12:00:00.000Z',
      ['calm'],
      'PUBLISHED',
      'VALID',
      'DEVELOPMENT_ONLY',
    );
  });

  afterAll(async () => {
    await app?.close();
    await database?.onModuleDestroy();
    await container?.stop();
  });

  async function createStory(
    title: string,
    timestamp: string,
    slugs: string[],
    status: 'PUBLISHED' | 'DRAFT' = 'PUBLISHED',
    validationStatus: 'VALID' | 'INVALID' = 'VALID',
    rightsNote = 'Licensed',
  ): Promise<string> {
    const story = await database.client.story.create({
      data: {
        ownerId,
        title,
        synopsis: title,
        author: 'Author',
        language: 'en',
        sourceUrl: 'https://example.test/story',
        rightsNote,
        status,
        publishedAt: status === 'PUBLISHED' ? new Date(timestamp) : null,
        categories: {
          create: slugs.map((slug) => ({
            category: {
              connect: {
                dimension_slug: {
                  dimension:
                    slug === 'night'
                      ? 'TIME_OF_DAY'
                      : slug === 'fox'
                        ? 'CLASSIC_CHARACTER'
                        : 'EMOTION',
                  slug,
                },
              },
            },
          })),
        },
      },
    });
    const track = await database.client.audioTrack.create({
      data: {
        storyId: story.id,
        kind: 'FINAL',
        validationStatus,
        storageKey: `objects/${story.id}`,
        mimeType: 'audio/wav',
        sizeBytes: 100n,
        checksum: 'checksum',
        durationMs: 1250,
        codec: 'pcm_s16le',
        sampleRate: 8000,
      },
    });
    if (status === 'PUBLISHED')
      await database.client.story.update({
        where: { id: story.id },
        data: { publishedTrackId: track.id },
      });
    return story.id;
  }

  it('returns only public valid final stories in newest-first order with default pagination', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/stories')
      .expect(200);
    expect(response.body).toEqual({
      page: 1,
      pageSize: 12,
      total: 2,
      items: [
        {
          id: ids.newer,
          title: 'Newer',
          author: 'Author',
          durationMs: 1250,
          artworkUrl: null,
          publishedAt: '2026-09-28T12:00:00.000Z',
        },
        {
          id: ids.older,
          title: 'Older',
          author: 'Author',
          durationMs: 1250,
          artworkUrl: null,
          publishedAt: '2026-09-27T12:00:00.000Z',
        },
      ],
    });
  });

  it.each([
    ['emotion=calm', ['Newer']],
    ['timeOfDay=night', ['Newer', 'Older']],
    ['classicCharacter=fox', ['Newer']],
    ['emotion=joy&timeOfDay=night', ['Older']],
    ['emotion=calm&classicCharacter=fox', ['Newer']],
    ['emotion=unknown', []],
  ])('applies category filter %s', async (query, titles) => {
    const response = await request(app.getHttpServer())
      .get(`/api/v1/stories?${query}`)
      .expect(200);
    expect(
      response.body.items.map((item: { title: string }) => item.title),
    ).toEqual(titles);
    expect(response.body.total).toBe(titles.length);
  });

  it('matches published titles and synopses without case sensitivity', async () => {
    await database.client.story.update({
      where: { id: ids.newer },
      data: { synopsis: 'A luminous harbor tale' },
    });
    const title = await request(app.getHttpServer())
      .get('/api/v1/stories?q=NEWER')
      .expect(200);
    expect(title.body.items.map((item: { id: string }) => item.id)).toEqual([
      ids.newer,
    ]);
    expect(title.body.total).toBe(1);
    const synopsis = await request(app.getHttpServer())
      .get('/api/v1/stories?q=HARBOR')
      .expect(200);
    expect(synopsis.body.items.map((item: { id: string }) => item.id)).toEqual([
      ids.newer,
    ]);
    expect(synopsis.body.total).toBe(1);
  });

  it('combines text with categories and paginates the matching public stories', async () => {
    const secondPage = await request(app.getHttpServer())
      .get('/api/v1/stories?q=er&page=2&pageSize=1')
      .expect(200);
    expect(secondPage.body).toEqual({
      items: [
        {
          id: ids.older,
          title: 'Older',
          author: 'Author',
          durationMs: 1250,
          artworkUrl: null,
          publishedAt: '2026-09-27T12:00:00.000Z',
        },
      ],
      page: 2,
      pageSize: 1,
      total: 2,
    });
    const filtered = await request(app.getHttpServer())
      .get('/api/v1/stories?q=er&emotion=calm')
      .expect(200);
    expect(filtered.body.items.map((item: { id: string }) => item.id)).toEqual([
      ids.newer,
    ]);
    expect(filtered.body.total).toBe(1);
  });

  it('keeps unpublished, invalid and development-only stories out of text search', async () => {
    for (const title of ['Draft', 'Invalid', 'Development']) {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/stories?q=${title}`)
        .expect(200);
      expect(response.body).toEqual({
        items: [],
        page: 1,
        pageSize: 12,
        total: 0,
      });
    }
  });

  it('uses the normal list contract for blank and unmatched text queries', async () => {
    const blank = await request(app.getHttpServer())
      .get('/api/v1/stories?q=%20%20')
      .expect(200);
    expect(blank.body.items.map((item: { id: string }) => item.id)).toEqual([
      ids.newer,
      ids.older,
    ]);
    expect(blank.body.total).toBe(2);
    const unmatched = await request(app.getHttpServer())
      .get('/api/v1/stories?q=nomatch')
      .expect(200);
    expect(unmatched.body).toEqual({
      items: [],
      page: 1,
      pageSize: 12,
      total: 0,
    });
  });

  it('returns the matching total even when the requested page is empty', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/stories?page=3&pageSize=1')
      .expect(200);
    expect(response.body).toEqual({
      items: [],
      page: 3,
      pageSize: 1,
      total: 2,
    });
  });

  it.each([
    'page=0',
    'pageSize=51',
    'emotion=Calm',
    'timeOfDay=..%2Fnight',
    'emotion=calm&emotion=joy',
  ])('returns exact 400 validation error for %s', async (query) => {
    const response = await request(app.getHttpServer())
      .get(`/api/v1/stories?${query}`)
      .expect(400);
    expect(response.body).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Story list query is invalid.',
    });
  });

  it.each(['q=one&q=two', 'q=%00', `q=${'x'.repeat(101)}`])(
    'returns the stable validation error for malformed text query %s',
    async (query) => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/stories?${query}`)
        .expect(400);
      expect(response.body).toEqual({
        code: 'VALIDATION_ERROR',
        message: 'Story list query is invalid.',
      });
    },
  );

  it('hides development fixtures when explicit API preview flag is absent', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/stories?emotion=calm')
      .expect(200);
    expect(
      response.body.items.map((item: { id: string }) => item.id),
    ).not.toContain(ids.development);
  });

  it('shows synthetic fixtures only through the explicit nonproduction preview endpoint', async () => {
    const previousMode = process.env.NODE_ENV;
    const previousPreview = process.env.STORY_DEVELOPMENT_PREVIEW_CATALOG;
    process.env.NODE_ENV = 'development';
    process.env.STORY_DEVELOPMENT_PREVIEW_CATALOG = 'true';
    let previewApp: INestApplication | undefined;
    try {
      const client = new PrismaClient({
        adapter: new PrismaPg({
          connectionString: container.getConnectionUri(),
        }),
      });
      const moduleRef = await Test.createTestingModule({
        imports: [
          CatalogModule.forRoot(
            DatabaseModule.forClient(client),
            AudioReadModule.forRoot(DatabaseModule.forClient(client)),
          ),
        ],
      }).compile();
      previewApp = moduleRef.createNestApplication({ logger });
      configureApplication(previewApp, logger);
      await previewApp.init();
      const response = await request(previewApp.getHttpServer())
        .get('/api/v1/stories?emotion=calm')
        .expect(200);
      expect(
        response.body.items.map((item: { id: string }) => item.id),
      ).toContain(ids.development);
    } finally {
      await previewApp?.close();
      process.env.NODE_ENV = previousMode;
      process.env.STORY_DEVELOPMENT_PREVIEW_CATALOG = previousPreview;
    }
  });

  it('maps a repository failure to a sanitized 500 response', async () => {
    const service = app.get(StoryListQuery);
    const original = service.list.bind(service);
    service.list = async () => {
      throw new Error('postgresql://private:secret@database/story');
    };
    try {
      const response = await request(app.getHttpServer())
        .get('/api/v1/stories')
        .expect(500);
      expect(response.body).toEqual({
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred.',
      });
      expect(JSON.stringify(response.body)).not.toContain('secret');
    } finally {
      service.list = original;
    }
  });

  it('documents list query parameters and outcomes in OpenAPI', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/openapi.json')
      .expect(200);
    expect(
      response.body.paths['/api/v1/stories'].get.parameters.map(
        (parameter: { name: string }) => parameter.name,
      ),
    ).toEqual([
      'page',
      'pageSize',
      'emotion',
      'timeOfDay',
      'classicCharacter',
      'q',
    ]);
    const search = response.body.paths['/api/v1/stories'].get.parameters.find(
      (parameter: { name: string }) => parameter.name === 'q',
    );
    expect(search.schema).toEqual({ type: 'string', maxLength: 100 });
    expect(
      response.body.paths['/api/v1/stories'].get.responses['400'].description,
    ).toBe('Validation error');
  });

  it('returns published detail with credits, category, duration, and selected final media', async () => {
    const response = await request(app.getHttpServer())
      .get(`/api/v1/stories/${ids.newer}`)
      .expect(200);
    const selected = await database.client.story.findUniqueOrThrow({
      where: { id: ids.newer },
    });
    expect(response.body).toEqual({
      id: ids.newer,
      title: 'Newer',
      synopsis: 'Newer',
      author: 'Author',
      language: 'en',
      sourceCredit: 'https://example.test/story',
      durationMs: 1250,
      artworkUrl: null,
      publishedAt: '2026-09-28T12:00:00.000Z',
      finalMediaId: selected.publishedTrackId,
      categories: expect.arrayContaining([
        {
          id: expect.any(String),
          name: 'Calm',
          slug: 'calm',
          dimension: 'EMOTION',
        },
        {
          id: expect.any(String),
          name: 'Night',
          slug: 'night',
          dimension: 'TIME_OF_DAY',
        },
        {
          id: expect.any(String),
          name: 'Fox',
          slug: 'fox',
          dimension: 'CLASSIC_CHARACTER',
        },
      ]),
    });
    expect(response.body.categories).toHaveLength(3);
  });

  it('returns the same neutral 404 shape for draft, archived, unknown, invalid, and development-only IDs', async () => {
    await database.client.story.update({
      where: { id: ids.older },
      data: { status: 'ARCHIVED' },
    });
    const paths = [
      ids.draft,
      ids.older,
      ids.invalid,
      ids.development,
      'ffffffff-ffff-4fff-8fff-ffffffffffff',
      'not-a-uuid',
    ];
    for (const storyId of paths) {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/stories/${storyId}`)
        .expect(404);
      expect(response.body).toEqual({
        code: 'NOT_FOUND',
        message: 'Story was not found.',
      });
    }
  });

  it('returns 404 after the selected FINAL track becomes invalid', async () => {
    const selected = await database.client.story.findUniqueOrThrow({
      where: { id: ids.newer },
    });
    await database.client.audioTrack.update({
      where: { id: selected.publishedTrackId! },
      data: { validationStatus: 'INVALID' },
    });
    const response = await request(app.getHttpServer())
      .get(`/api/v1/stories/${ids.newer}`)
      .expect(404);
    expect(response.body).toEqual({
      code: 'NOT_FOUND',
      message: 'Story was not found.',
    });
  });

  it('documents the detail path and neutral 404 response in OpenAPI', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/openapi.json')
      .expect(200);
    expect(
      response.body.paths['/api/v1/stories/{id}'].get.responses['200']
        .description,
    ).toBe('Published story detail');
    expect(
      response.body.paths['/api/v1/stories/{id}'].get.responses['404']
        .description,
    ).toBe('Story not found');
  });
});

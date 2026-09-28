import { PrismaPg } from '@prisma/adapter-pg';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Readable } from 'node:stream';
import request from 'supertest';

import { AudioReadModule } from '../src/audio/readiness/audio-read.module';
import { AudioStreamingModule } from '../src/audio/streaming/audio-streaming.module';
import { OpenApiController } from '../src/auth/login/openapi.controller';
import { configureApplication } from '../src/bootstrap/configure-application';
import { RedactingLogger } from '../src/bootstrap/redacting-logger';
import { DatabaseModule } from '../src/database/database.module';
import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';
import { LocalAudioStorage } from '../src/storage/local-audio-storage';
import { NodeStorageFileSystem } from '../src/storage/node-storage-file-system';
import { StorageModule } from '../src/storage/storage.module';

const backendRoot = resolve(__dirname, '..');

describe('public final audio HTTP and storage boundary', () => {
  let container: StartedPostgreSqlContainer;
  let database: DatabaseService;
  let directory: string;
  let app: INestApplication;
  let bytes: Buffer;
  let publishedId: string;
  let privateIds: string[];
  let missingId: string;
  const logger = new RedactingLogger({ debug: jest.fn(), error: jest.fn(), fatal: jest.fn(), log: jest.fn(), verbose: jest.fn(), warn: jest.fn() });

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    execFileSync(resolve(backendRoot, 'node_modules/.bin/prisma'), ['migrate', 'deploy', '--config', 'prisma.config.ts'], {
      cwd: backendRoot, env: { ...process.env, DATABASE_URL: container.getConnectionUri() }, stdio: 'pipe',
    });
    const client = new PrismaClient({ adapter: new PrismaPg({ connectionString: container.getConnectionUri() }) });
    database = new DatabaseService(client);
    directory = await mkdtemp(join(tmpdir(), 'public-audio-'));
    bytes = await readFile(resolve(backendRoot, 'assets/catalog/synthetic-tone.wav'));
    const storage = new LocalAudioStorage(new NodeStorageFileSystem(directory));
    const key = await storage.write(Readable.from(bytes));
    const admin = await database.client.userProfile.create({ data: {
      email: 'stream@example.test', passwordHash: 'unused', role: 'ADMIN',
    } });
    const story = await database.client.story.create({ data: {
      ownerId: admin.id, title: 'Public fixture', synopsis: 'Fixture', author: 'Fixture',
      language: 'en', sourceUrl: 'https://example.test/story', rightsNote: 'Integration fixture',
      status: 'PUBLISHED', publishedAt: new Date('2026-09-28T12:00:00.000Z'),
      reviewedById: admin.id, reviewedAt: new Date('2026-09-28T12:00:00.000Z'),
    } });
    const createTrack = async (kind: 'FINAL' | 'RAW' | 'VOICE' | 'BACKGROUND', storageKey: string, storyId = story.id) =>
      database.client.audioTrack.create({ data: { storyId, kind, validationStatus: 'VALID',
        storageKey, mimeType: 'audio/wav', sizeBytes: BigInt(bytes.length), checksum: 'checksum',
        durationMs: 1000, codec: 'pcm_s16le', sampleRate: 8000 } });
    const final = await createTrack('FINAL', key);
    publishedId = final.id;
    await database.client.story.update({ where: { id: story.id }, data: { publishedTrackId: final.id } });
    privateIds = [];
    for (const kind of ['RAW', 'VOICE', 'BACKGROUND', 'FINAL'] as const) {
      privateIds.push((await createTrack(kind, `objects/private-${kind.toLowerCase()}`)).id);
    }
    const draft = await database.client.story.create({ data: {
      ownerId: admin.id, title: 'Draft', synopsis: 'Draft', author: 'Fixture', language: 'en',
      sourceUrl: 'https://example.test/draft', rightsNote: 'Integration fixture', status: 'DRAFT',
    } });
    privateIds.push((await createTrack('FINAL', 'objects/draft-final', draft.id)).id);
    const missing = await createTrack('FINAL', 'objects/aa/missing');
    missingId = missing.id;
    await database.client.story.update({ where: { id: story.id }, data: { publishedTrackId: missing.id } });
    const missingStory = await database.client.story.create({ data: {
      ownerId: admin.id, title: 'Missing bytes', synopsis: 'Missing', author: 'Fixture',
      language: 'en', sourceUrl: 'https://example.test/missing', rightsNote: 'Integration fixture',
      status: 'PUBLISHED', publishedAt: new Date('2026-09-28T12:00:00.000Z'),
      reviewedById: admin.id, reviewedAt: new Date('2026-09-28T12:00:00.000Z'),
    } });
    await database.client.audioTrack.update({ where: { id: missing.id }, data: { storyId: missingStory.id } });
    await database.client.story.update({ where: { id: missingStory.id }, data: { publishedTrackId: missing.id } });
    await database.client.story.update({ where: { id: story.id }, data: { publishedTrackId: final.id } });

    const databaseModule = DatabaseModule.forClient(client);
    const moduleRef = await Test.createTestingModule({
      imports: [AudioStreamingModule.forRoot(databaseModule, AudioReadModule.forRoot(databaseModule), StorageModule.forRoot(directory))],
      controllers: [OpenApiController],
    }).compile();
    app = moduleRef.createNestApplication({ logger });
    configureApplication(app, logger);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await database?.onModuleDestroy();
    await container?.stop();
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it('streams full GET bytes with exact length, media type, and Accept-Ranges', async () => {
    const response = await request(app.getHttpServer()).get(`/api/v1/audio/${publishedId}/content`).expect(200);
    expect(response.headers['content-type']).toMatch(/^audio\/wav/);
    expect(response.headers['content-length']).toBe(String(bytes.length));
    expect(response.headers['accept-ranges']).toBe('bytes');
    expect(Buffer.from(response.body as Buffer)).toEqual(bytes);
  });

  it('serves HEAD metadata without a response body', async () => {
    const response = await request(app.getHttpServer()).head(`/api/v1/audio/${publishedId}/content`).expect(200);
    expect(response.headers['content-length']).toBe(String(bytes.length));
    expect(response.headers['accept-ranges']).toBe('bytes');
    expect(response.text).toBeUndefined();
  });

  it.each([
    ['bytes=0-9', 0, 9], ['bytes=10-', 10, null], ['bytes=-10', -10, null],
  ])('streams exact %s bytes with 206 and matching headers', async (range, start, end) => {
    const first = start < 0 ? bytes.length + start : start;
    const last = end === null ? bytes.length - 1 : end;
    const response = await request(app.getHttpServer()).get(`/api/v1/audio/${publishedId}/content`)
      .set('Range', range).expect(206);
    expect(response.headers['content-range']).toBe(`bytes ${first}-${last}/${bytes.length}`);
    expect(response.headers['content-length']).toBe(String(last - first + 1));
    expect(Buffer.from(response.body as Buffer)).toEqual(bytes.subarray(first, last + 1));
  });

  it.each(['bytes=999999-', 'bytes=0-1,3-4'])(
    'returns empty 416 and total size for %s', async (range) => {
      const response = await request(app.getHttpServer()).get(`/api/v1/audio/${publishedId}/content`)
        .set('Range', range).expect(416);
      expect(response.headers['content-range']).toBe(`bytes */${bytes.length}`);
      expect(response.headers['content-length']).toBe('0');
      expect(response.text).toBe('');
    },
  );

  it('returns the same path-free 404 body for raw, intermediate, unselected, draft, and unknown IDs', async () => {
    for (const id of [...privateIds, 'ffffffff-ffff-4fff-8fff-ffffffffffff']) {
      const response = await request(app.getHttpServer()).get(`/api/v1/audio/${id}/content`).expect(404);
      expect(response.body).toEqual({ code: 'NOT_FOUND', message: 'Audio was not found.' });
      expect(JSON.stringify(response.body)).not.toContain('objects/');
    }
  });

  it('returns the same neutral 404 when selected storage bytes are missing', async () => {
    const response = await request(app.getHttpServer()).get(`/api/v1/audio/${missingId}/content`).expect(404);
    expect(response.body).toEqual({ code: 'NOT_FOUND', message: 'Audio was not found.' });
  });

  it('documents GET, HEAD, range, and private denial in OpenAPI', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/openapi.json').expect(200);
    expect(response.body.paths['/api/v1/audio/{id}/content'].get.responses['206'].description).toBe('Single byte range');
    expect(response.body.paths['/api/v1/audio/{id}/content'].head.responses['404'].description).toBe('Audio not found');
  });
});

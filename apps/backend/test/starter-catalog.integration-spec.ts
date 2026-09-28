import { PrismaPg } from '@prisma/adapter-pg';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

import { StarterCatalogService } from '../src/catalog/import/starter-catalog.service';
import { PrismaStarterCatalogRepository } from '../src/catalog/import/prisma-starter-catalog.repository';
import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';
import { StarterManifestItem } from '../src/import/starter-manifest';

const backendRoot = resolve(__dirname, '..');

describe('starter catalog PostgreSQL persistence', () => {
  let container: StartedPostgreSqlContainer;
  let database: DatabaseService;
  let service: StarterCatalogService;
  let actor: { id: string; email: string; role: 'ADMIN' };
  let item: StarterManifestItem;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    execFileSync(resolve(backendRoot, 'node_modules/.bin/prisma'), ['migrate', 'deploy', '--config', 'prisma.config.ts'], {
      cwd: backendRoot, env: { ...process.env, DATABASE_URL: container.getConnectionUri() }, stdio: 'pipe',
    });
    database = new DatabaseService(new PrismaClient({ adapter: new PrismaPg({ connectionString: container.getConnectionUri() }) }));
    await database.onModuleInit();
    service = new StarterCatalogService(new PrismaStarterCatalogRepository(database));
    const user = await database.client.userProfile.create({ data: { email: 'editor@example.test', passwordHash: 'unused', role: 'ADMIN' } });
    actor = { id: user.id, email: user.email, role: 'ADMIN' };
    item = { importId: 'catalog-fixture', title: 'Story', synopsis: 'A story', author: 'Author',
      language: 'en', sourceUrl: 'https://example.test/story', rightsNote: 'Licensed',
      categories: [{ dimension: 'EMOTION', slug: 'calm' }],
      audio: { file: 'story.wav', mimeType: 'audio/wav' }, artwork: { file: 'art.svg', alt: 'Art' },
      review: { status: 'APPROVED', reviewedById: actor.id, reviewedAt: '2026-09-28T00:00:00.000Z' } };
  });

  afterAll(async () => {
    await database?.onModuleDestroy();
    await container?.stop();
  });

  it('preserves one draft ID and imported category on repeated upsert without touching user stories', async () => {
    const userStory = await database.client.story.create({ data: {
      ownerId: actor.id, title: 'User story', synopsis: 'Private', author: 'User',
      language: 'en', sourceUrl: 'https://example.test/user', rightsNote: 'Private',
    } });
    const first = await service.upsertDraft(item, actor);
    const second = await service.upsertDraft(item, actor);
    expect(second.id).toBe(first.id);
    expect(await database.client.story.count({ where: { importKey: item.importId } })).toBe(1);
    expect((await database.client.story.findUniqueOrThrow({ where: { id: first.id }, include: { categories: { include: { category: true } } } })).categories.map((link) => link.category.slug)).toEqual(['calm']);
    expect((await database.client.story.findUniqueOrThrow({ where: { id: userStory.id } })).title).toBe('User story');
  });

  it('persists selected track and recorded ADMIN review only after readiness proof', async () => {
    const publishItem = { ...item, importId: 'catalog-publish' };
    const story = await service.upsertDraft(publishItem, actor);
    const track = await database.client.audioTrack.create({ data: {
      storyId: story.id, kind: 'FINAL', validationStatus: 'VALID', storageKey: 'objects/aa/test',
      mimeType: 'audio/wav', sizeBytes: 100n, checksum: 'checksum', durationMs: 1000,
      codec: 'pcm_s16le', sampleRate: 8000,
    } });
    const now = new Date('2026-09-28T12:00:00.000Z');
    await service.publish({ story, item: publishItem, actor, track: { id: track.id, storyId: story.id,
      kind: 'FINAL', validationStatus: 'VALID', storageAvailable: true }, collectionMode: 'PUBLICATION', now });
    const published = await database.client.story.findUniqueOrThrow({ where: { id: story.id } });
    expect(published.status).toBe('PUBLISHED');
    expect(published.publishedTrackId).toBe(track.id);
    expect(published.reviewedById).toBe(actor.id);
    expect(published.reviewedAt).toEqual(now);
  });
});

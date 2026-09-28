import { PrismaPg } from '@prisma/adapter-pg';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { FinalTrackImportService } from '../src/audio/import/final-track-import.service';
import { FfprobeFinalMedia } from '../src/audio/import/ffprobe-final-media';
import { PrismaFinalTrackRepository } from '../src/audio/import/prisma-final-track.repository';
import { StarterCatalogService } from '../src/catalog/import/starter-catalog.service';
import { PrismaStarterCatalogRepository } from '../src/catalog/import/prisma-starter-catalog.repository';
import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';
import { StarterManifest } from '../src/import/starter-manifest';
import { StarterImportService } from '../src/import/starter-import.service';
import { LocalAudioStorage } from '../src/storage/local-audio-storage';
import { NodeStorageFileSystem } from '../src/storage/node-storage-file-system';

const backendRoot = resolve(__dirname, '..');
const image = 'story-backend:stage-1-phase-2-test';

describe('starter import against PostgreSQL, storage, and media decoder', () => {
  let container: StartedPostgreSqlContainer;
  let database: DatabaseService;
  let directory: string;
  let assets: string;
  let service: StarterImportService;
  let actor: { id: string; email: string; role: 'ADMIN' };
  let manifest: StarterManifest;
  const now = new Date('2026-09-28T12:00:00.000Z');

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    execFileSync(resolve(backendRoot, 'node_modules/.bin/prisma'), ['migrate', 'deploy', '--config', 'prisma.config.ts'], {
      cwd: backendRoot, env: { ...process.env, DATABASE_URL: container.getConnectionUri() }, stdio: 'pipe',
    });
    database = new DatabaseService(new PrismaClient({ adapter: new PrismaPg({ connectionString: container.getConnectionUri() }) }));
    await database.onModuleInit();
    directory = await mkdtemp(join(tmpdir(), 'starter-import-real-'));
    assets = join(directory, 'assets');
    await import('node:fs/promises').then(({ mkdir }) => mkdir(assets));
    await copyFile(resolve(backendRoot, 'assets/catalog/synthetic-tone.wav'), join(assets, 'tone.wav'));
    await copyFile(resolve(backendRoot, 'assets/catalog/synthetic-art.svg'), join(assets, 'art.svg'));
    const storage = new LocalAudioStorage(new NodeStorageFileSystem(join(directory, 'storage')));
    const probe = new FfprobeFinalMedia(async (command, arguments_) => {
      const path = command === 'ffprobe' ? arguments_.at(-1)! : arguments_[arguments_.indexOf('-i') + 1];
      return execFileSync('docker', ['run', '--rm', '--mount', `type=bind,source=${path},target=${path},readonly`, '--entrypoint', command, image, ...arguments_], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    });
    service = new StarterImportService(
      new StarterCatalogService(new PrismaStarterCatalogRepository(database)),
      new FinalTrackImportService(new PrismaFinalTrackRepository(database), storage, probe),
    );
    const admin = await database.client.userProfile.create({ data: { email: 'starter@example.test', passwordHash: 'unused', role: 'ADMIN' } });
    actor = { id: admin.id, email: admin.email, role: 'ADMIN' };
    manifest = { collectionMode: 'DEVELOPMENT_ONLY', items: ['one', 'two', 'three'].map((id) => ({
      importId: `dev-${id}`, title: `Development ${id}`, synopsis: 'Fixture', author: 'Fixture',
      language: 'en', sourceUrl: 'https://example.invalid/fixture', rightsNote: 'DEVELOPMENT_ONLY',
      categories: [{ dimension: 'EMOTION' as const, slug: 'calm' }],
      audio: { file: 'tone.wav', mimeType: 'audio/wav' }, artwork: { file: 'art.svg', alt: 'Fixture art' },
      review: { status: 'PENDING' as const },
    })) };
  });

  afterAll(async () => {
    await database?.onModuleDestroy();
    await container?.stop();
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it('keeps exact story and track IDs over two explicit local preview imports', async () => {
    const input = { manifest, assetDirectory: assets, actor, developmentPreview: true, now };
    const first = await service.run(input);
    const IDs = await database.client.story.findMany({ select: { id: true, importKey: true, publishedTrackId: true, status: true, reviewedById: true } });
    const second = await service.run(input);
    const after = await database.client.story.findMany({ select: { id: true, importKey: true, publishedTrackId: true, status: true, reviewedById: true } });
    expect(first).toEqual(manifest.items.map((item) => ({ importId: item.importId, status: 'PUBLISHED' })));
    expect(second).toEqual(first);
    expect(after).toEqual(IDs);
    expect(after.map((story) => story.status)).toEqual(['PUBLISHED', 'PUBLISHED', 'PUBLISHED']);
    expect(after.map((story) => story.reviewedById)).toEqual([actor.id, actor.id, actor.id]);
    expect(await database.client.audioTrack.count()).toBe(3);
  });

  it('keeps a failed item private and resumes it by import ID after the asset appears', async () => {
    const failed = { ...manifest, items: manifest.items.map((item, index) => ({ ...item,
      importId: `partial-${index}`, audio: { ...item.audio, file: index === 1 ? 'missing.wav' : 'tone.wav' } })) };
    expect(await service.run({ manifest: failed, assetDirectory: assets, actor, developmentPreview: true, now })).toEqual([
      { importId: 'partial-0', status: 'PUBLISHED' }, { importId: 'partial-1', status: 'FAILED' },
      { importId: 'partial-2', status: 'PUBLISHED' },
    ]);
    const draft = await database.client.story.findUniqueOrThrow({ where: { importKey: 'partial-1' } });
    expect(draft.status).toBe('DRAFT');
    expect(draft.publishedTrackId).toBeNull();
    await copyFile(join(assets, 'tone.wav'), join(assets, 'missing.wav'));
    expect(await service.run({ manifest: failed, assetDirectory: assets, actor, developmentPreview: true, now })).toEqual(
      failed.items.map((item) => ({ importId: item.importId, status: 'PUBLISHED' })),
    );
    const recovered = await database.client.story.findUniqueOrThrow({ where: { importKey: 'partial-1' } });
    expect(recovered.id).toBe(draft.id);
    expect(await database.client.audioTrack.count({ where: { storyId: draft.id } })).toBe(1);
  });

  it('rejects the command before import when the ADMIN password is invalid', async () => {
    const before = await database.client.story.count();
    const command = spawnSync(process.execPath, [resolve(backendRoot, 'dist/import/import-starter.js'),
      '--email', actor.email, '--manifest', resolve(backendRoot, 'assets/catalog/manifest.json')], {
      cwd: backendRoot, input: 'incorrect-password\n', encoding: 'utf8',
      env: { ...process.env, DATABASE_URL: container.getConnectionUri(), STORAGE_LOCAL_PATH: join(directory, 'storage') },
    });
    expect(command.status).toBe(1);
    expect(command.stderr).toBe('Starter import failed.\n');
    expect(await database.client.story.count()).toBe(before);
  });
});

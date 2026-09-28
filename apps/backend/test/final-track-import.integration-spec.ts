import { PrismaPg } from '@prisma/adapter-pg';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { FinalTrackImportService } from '../src/audio/import/final-track-import.service';
import { FfprobeFinalMedia } from '../src/audio/import/ffprobe-final-media';
import { PrismaFinalTrackRepository } from '../src/audio/import/prisma-final-track.repository';
import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';
import { LocalAudioStorage } from '../src/storage/local-audio-storage';
import { NodeStorageFileSystem } from '../src/storage/node-storage-file-system';

const backendRoot = resolve(__dirname, '..');
const fixture = resolve(backendRoot, 'assets/catalog/synthetic-tone.wav');
const mediaImage = 'story-backend:stage-1-phase-2-test';

describe('final-track import across PostgreSQL and storage', () => {
  let container: StartedPostgreSqlContainer;
  let database: DatabaseService;
  let directory: string;
  let storage: LocalAudioStorage;
  let service: FinalTrackImportService;
  let ownerId: string;
  let storyId: string;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    execFileSync(resolve(backendRoot, 'node_modules/.bin/prisma'), ['migrate', 'deploy', '--config', 'prisma.config.ts'], {
      cwd: backendRoot, env: { ...process.env, DATABASE_URL: container.getConnectionUri() }, stdio: 'pipe',
    });
    database = new DatabaseService(new PrismaClient({ adapter: new PrismaPg({ connectionString: container.getConnectionUri() }) }));
    await database.onModuleInit();
    directory = await mkdtemp(join(tmpdir(), 'story-import-storage-'));
    storage = new LocalAudioStorage(new NodeStorageFileSystem(directory));
    const probe = new FfprobeFinalMedia(async (command, arguments_) => {
      const path = command === 'ffprobe' ? arguments_.at(-1)! : arguments_[arguments_.indexOf('-i') + 1];
      return execFileSync('docker', ['run', '--rm', '--mount', `type=bind,source=${path},target=${path},readonly`, '--entrypoint', command, mediaImage, ...arguments_], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    });
    service = new FinalTrackImportService(new PrismaFinalTrackRepository(database), storage, probe);
    const owner = await database.client.userProfile.create({ data: { email: 'import@example.test', passwordHash: 'unused', role: 'ADMIN' } });
    ownerId = owner.id;
    const story = await database.client.story.create({ data: {
      ownerId, title: 'Fixture', synopsis: 'Fixture', author: 'Fixture', language: 'en',
      sourceUrl: 'https://example.invalid/fixture', rightsNote: 'DEVELOPMENT_ONLY', status: 'DRAFT',
    } });
    storyId = story.id;
  });

  afterAll(async () => {
    await database?.onModuleDestroy();
    await container?.stop();
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it('persists one valid FINAL row and exact media bytes across repeated import', async () => {
    const input = { storyId, importKey: 'fixture-track', filePath: fixture, mimeType: 'audio/wav' };
    const first = await service.import(input);
    const second = await service.import(input);
    const row = await database.client.audioTrack.findUniqueOrThrow({ where: { id: first.id } });
    expect(second.id).toBe(first.id);
    expect(await database.client.audioTrack.count({ where: { importKey: 'fixture-track' } })).toBe(1);
    expect(row.kind).toBe('FINAL');
    expect(row.validationStatus).toBe('VALID');
    const chunks: Buffer[] = [];
    for await (const chunk of await storage.read(first.storageKey)) chunks.push(Buffer.from(chunk));
    expect(Buffer.concat(chunks)).toEqual(await readFile(fixture));
  });

  it('keeps a failed decode out of the database and storage', async () => {
    const invalid = join(directory, 'invalid.wav');
    await import('node:fs/promises').then(({ writeFile }) => writeFile(invalid, 'garbage'));
    await expect(service.import({ storyId, importKey: 'bad-track', filePath: invalid, mimeType: 'audio/wav' })).rejects.toThrow('Final media is invalid or undecodable.');
    expect(await database.client.audioTrack.count({ where: { importKey: 'bad-track' } })).toBe(0);
  });
});

import { mkdir, readFile, readdir, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { mkdtemp, rm } from 'node:fs/promises';

import {
  InvalidStorageKeyError,
  StorageNotFoundError,
} from '../src/storage/audio-storage';
import { LocalAudioStorage } from '../src/storage/local-audio-storage';
import { NodeStorageFileSystem } from '../src/storage/node-storage-file-system';

describe('local audio storage', () => {
  let temporaryDirectory: string;
  let storageRoot: string;
  let storage: LocalAudioStorage;

  beforeEach(async () => {
    temporaryDirectory = await mkdtemp(join(tmpdir(), 'story-storage-'));
    storageRoot = join(temporaryDirectory, 'private-audio');
    storage = new LocalAudioStorage(new NodeStorageFileSystem(storageRoot));
  });

  afterEach(async () => {
    await rm(temporaryDirectory, { force: true, recursive: true });
  });

  it('round trips the exact bytes through a generated key', async () => {
    const input = Buffer.from([0, 1, 2, 127, 128, 255]);

    const key = await storage.write(Readable.from(input));
    const output = await streamToBuffer(await storage.read(key));

    expect(key).toMatch(/^objects\/[a-f0-9]{2}\/[a-f0-9-]{36}$/);
    expect(output).toEqual(input);
    await expect(storage.stat(key)).resolves.toEqual({
      sizeBytes: input.length,
    });
  });

  it.each(['/outside.mp3', '../outside.mp3', 'objects/../../outside.mp3'])(
    'rejects the unsafe key %s without changing an outside file',
    async (key) => {
      const outsidePath = join(temporaryDirectory, 'outside.mp3');
      await writeFile(outsidePath, 'safe');

      await expect(storage.read(key)).rejects.toBeInstanceOf(
        InvalidStorageKeyError,
      );
      await expect(readFile(outsidePath, 'utf8')).resolves.toBe('safe');
    },
  );

  it('rejects keys that resolve through a symbolic link', async () => {
    const outsideDirectory = join(temporaryDirectory, 'outside');
    await mkdir(join(storageRoot, 'objects'), { recursive: true });
    await mkdir(outsideDirectory);
    await writeFile(join(outsideDirectory, 'audio'), 'outside');
    await symlink(outsideDirectory, join(storageRoot, 'objects', 'linked'));

    await expect(storage.read('objects/linked/audio')).rejects.toBeInstanceOf(
      InvalidStorageKeyError,
    );
    await expect(
      readFile(join(outsideDirectory, 'audio'), 'utf8'),
    ).resolves.toBe('outside');
  });

  it('leaves no readable final or temporary object after a failed write', async () => {
    const source = new Readable({
      read() {
        this.push('partial');
        this.destroy(new Error('source failed'));
      },
    });

    await expect(storage.write(source)).rejects.toThrow('source failed');

    await expect(listFiles(storageRoot)).resolves.toEqual([]);
  });

  it('returns STORAGE_NOT_FOUND for a missing object', async () => {
    await expect(storage.read('objects/aa/missing')).rejects.toEqual(
      new StorageNotFoundError(),
    );
  });

  it('deletes an absent object idempotently without changing another object', async () => {
    const retainedKey = await storage.write(Readable.from('retained'));

    await expect(
      storage.delete('objects/aa/already-absent'),
    ).resolves.toBeUndefined();

    await expect(
      streamToBuffer(await storage.read(retainedKey)),
    ).resolves.toEqual(Buffer.from('retained'));
  });
});

async function streamToBuffer(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function listFiles(directory: string): Promise<string[]> {
  try {
    const entries = await readdir(directory, {
      recursive: true,
      withFileTypes: true,
    });
    return entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ENOENT'
    ) {
      return [];
    }
    throw error;
  }
}

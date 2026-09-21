import { PassThrough, Readable } from 'node:stream';

import { InvalidStorageKeyError, StorageNotFoundError } from './audio-storage';
import { NodeStorageFileSystem } from './node-storage-file-system';

interface MetadataOptions {
  directory?: boolean;
  file?: boolean;
  size?: number;
  symbolicLink?: boolean;
}

function metadata(options: MetadataOptions = {}) {
  return {
    isDirectory: () => options.directory ?? false,
    isFile: () => options.file ?? false,
    isSymbolicLink: () => options.symbolicLink ?? false,
    size: options.size ?? 0,
  };
}

function missingFile(): NodeJS.ErrnoException {
  return Object.assign(new Error('missing'), { code: 'ENOENT' });
}

function createOperations(
  entries: Record<string, ReturnType<typeof metadata>>,
) {
  return {
    createReadStream: jest.fn().mockReturnValue(Readable.from('audio')),
    createWriteStream: jest.fn().mockReturnValue(new PassThrough()),
    lstat: jest.fn(async (path: string) => {
      const entry = entries[path];
      if (entry === undefined) {
        throw missingFile();
      }
      return entry;
    }),
    mkdir: jest.fn().mockResolvedValue(undefined),
    rename: jest.fn().mockResolvedValue(undefined),
    rm: jest.fn().mockResolvedValue(undefined),
  };
}

const safeEntries = {
  '/private': metadata({ directory: true }),
  '/private/audio': metadata({ directory: true }),
  '/private/audio/objects': metadata({ directory: true }),
  '/private/audio/objects/aa': metadata({ directory: true }),
  '/private/audio/objects/aa/key': metadata({ file: true, size: 5 }),
};

describe('NodeStorageFileSystem', () => {
  it('rejects reads when the configured root is a symbolic link', async () => {
    const operations = createOperations({
      '/private': metadata({ directory: true }),
      '/private/audio': metadata({ symbolicLink: true }),
    });
    const fileSystem = new NodeStorageFileSystem('/private/audio', operations);

    await expect(
      fileSystem.createReadStream('objects/aa/key'),
    ).rejects.toBeInstanceOf(InvalidStorageKeyError);
    expect(operations.createReadStream).not.toHaveBeenCalled();
  });

  it('rejects writes when an ancestor of the configured root is a symbolic link', async () => {
    const operations = createOperations({
      '/private': metadata({ symbolicLink: true }),
    });
    const fileSystem = new NodeStorageFileSystem('/private/audio', operations);

    await expect(
      fileSystem.prepareWrite('objects/aa/key', 'objects/aa/key.tmp'),
    ).rejects.toBeInstanceOf(InvalidStorageKeyError);
    expect(operations.createWriteStream).not.toHaveBeenCalled();
  });

  it('opens a safe regular object for streaming', async () => {
    const operations = createOperations(safeEntries);
    const fileSystem = new NodeStorageFileSystem('/private/audio', operations);

    await fileSystem.createReadStream('objects/aa/key');

    expect(operations.createReadStream).toHaveBeenCalledWith(
      '/private/audio/objects/aa/key',
    );
  });

  it('returns metadata for a safe regular object', async () => {
    const operations = createOperations(safeEntries);
    const fileSystem = new NodeStorageFileSystem('/private/audio', operations);

    await expect(fileSystem.stat('objects/aa/key')).resolves.toEqual({
      sizeBytes: 5,
    });
  });

  it('maps a missing object to STORAGE_NOT_FOUND', async () => {
    const operations = createOperations({
      '/private': metadata({ directory: true }),
      '/private/audio': metadata({ directory: true }),
    });
    const fileSystem = new NodeStorageFileSystem('/private/audio', operations);

    await expect(
      fileSystem.createReadStream('objects/aa/missing'),
    ).rejects.toEqual(new StorageNotFoundError());
  });

  it('physically removes an existing safe object', async () => {
    const operations = createOperations(safeEntries);
    const fileSystem = new NodeStorageFileSystem('/private/audio', operations);

    await fileSystem.delete('objects/aa/key');

    expect(operations.rm).toHaveBeenCalledWith('/private/audio/objects/aa/key');
  });

  it('treats deletion of a missing object as successful', async () => {
    const operations = createOperations({
      '/private': metadata({ directory: true }),
      '/private/audio': metadata({ directory: true }),
    });
    const fileSystem = new NodeStorageFileSystem('/private/audio', operations);

    await expect(
      fileSystem.delete('objects/aa/missing'),
    ).resolves.toBeUndefined();
    expect(operations.rm).not.toHaveBeenCalled();
  });

  it('publishes by renaming the temporary object to its final key', async () => {
    const operations = createOperations(safeEntries);
    const fileSystem = new NodeStorageFileSystem('/private/audio', operations);

    await fileSystem.publish('objects/aa/key.tmp', 'objects/aa/key');

    expect(operations.rename).toHaveBeenCalledWith(
      '/private/audio/objects/aa/key.tmp',
      '/private/audio/objects/aa/key',
    );
  });
});

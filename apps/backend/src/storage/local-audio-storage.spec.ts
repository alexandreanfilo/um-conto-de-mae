import { PassThrough, Readable, Writable } from 'node:stream';

import { StorageNotFoundError } from './audio-storage';
import { LocalAudioStorage } from './local-audio-storage';
import { StorageFileSystem } from './storage-file-system';

function createFileSystem(
  overrides: Partial<StorageFileSystem> = {},
): StorageFileSystem {
  return {
    createReadStream: jest.fn().mockResolvedValue(Readable.from('audio')),
    createWriteStream: jest.fn().mockResolvedValue(new PassThrough()),
    delete: jest.fn().mockResolvedValue(undefined),
    prepareWrite: jest.fn().mockResolvedValue(undefined),
    publish: jest.fn().mockResolvedValue(undefined),
    removeTemporary: jest.fn().mockResolvedValue(undefined),
    stat: jest.fn().mockResolvedValue({ sizeBytes: 5 }),
    ...overrides,
  };
}

describe('LocalAudioStorage', () => {
  it('returns an internally generated opaque key after publication', async () => {
    const fileSystem = createFileSystem();
    const storage = new LocalAudioStorage(fileSystem, () => 'ab1234');

    await expect(storage.write(Readable.from('audio'))).resolves.toBe(
      'objects/ab/ab1234',
    );
    expect(fileSystem.publish).toHaveBeenCalledWith(
      expect.stringMatching(/^objects\/ab\/ab1234\..+\.tmp$/),
      'objects/ab/ab1234',
    );
  });

  it('streams all source bytes before publishing', async () => {
    const written: Buffer[] = [];
    const destination = new Writable({
      write(chunk: Buffer, _encoding, callback) {
        written.push(chunk);
        callback();
      },
    });
    const fileSystem = createFileSystem({
      createWriteStream: jest.fn().mockResolvedValue(destination),
    });
    const storage = new LocalAudioStorage(fileSystem, () => 'cd1234');

    await storage.write(
      Readable.from([Buffer.from('one'), Buffer.from('two')]),
    );

    expect(Buffer.concat(written)).toEqual(Buffer.from('onetwo'));
    expect(fileSystem.publish).toHaveBeenCalledTimes(1);
  });

  it('removes the temporary object and does not publish after write failure', async () => {
    const destination = new Writable({
      write(_chunk, _encoding, callback) {
        callback(new Error('disk failed'));
      },
    });
    const fileSystem = createFileSystem({
      createWriteStream: jest.fn().mockResolvedValue(destination),
    });
    const storage = new LocalAudioStorage(fileSystem, () => 'ef1234');

    await expect(storage.write(Readable.from('audio'))).rejects.toThrow(
      'disk failed',
    );
    expect(fileSystem.removeTemporary).toHaveBeenCalledWith(
      expect.stringMatching(/^objects\/ef\/ef1234\..+\.tmp$/),
    );
    expect(fileSystem.publish).not.toHaveBeenCalled();
  });

  it('returns the filesystem read stream', async () => {
    const stream = Readable.from('stored');
    const fileSystem = createFileSystem({
      createReadStream: jest.fn().mockResolvedValue(stream),
    });
    const storage = new LocalAudioStorage(fileSystem);

    await expect(storage.read('objects/aa/key')).resolves.toBe(stream);
  });

  it('returns stored object metadata', async () => {
    const fileSystem = createFileSystem({
      stat: jest.fn().mockResolvedValue({ sizeBytes: 42 }),
    });
    const storage = new LocalAudioStorage(fileSystem);

    await expect(storage.stat('objects/aa/key')).resolves.toEqual({
      sizeBytes: 42,
    });
  });

  it('delegates deletion to the filesystem boundary', async () => {
    const fileSystem = createFileSystem();
    const storage = new LocalAudioStorage(fileSystem);

    await storage.delete('objects/aa/key');

    expect(fileSystem.delete).toHaveBeenCalledWith('objects/aa/key');
  });

  it('preserves the missing-object domain error', async () => {
    const fileSystem = createFileSystem({
      createReadStream: jest.fn().mockRejectedValue(new StorageNotFoundError()),
    });
    const storage = new LocalAudioStorage(fileSystem);

    await expect(storage.read('objects/aa/missing')).rejects.toMatchObject({
      code: 'STORAGE_NOT_FOUND',
    });
  });

  it('does not publish when write preparation rejects an unsafe path', async () => {
    const fileSystem = createFileSystem({
      prepareWrite: jest.fn().mockRejectedValue(new Error('unsafe path')),
    });
    const storage = new LocalAudioStorage(fileSystem, () => 'aa1234');

    await expect(storage.write(Readable.from('audio'))).rejects.toThrow(
      'unsafe path',
    );
    expect(fileSystem.publish).not.toHaveBeenCalled();
  });
});

import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';

import { AudioStorage, StorageNotFoundError } from '../../storage/audio-storage';
import { FinalTrackImportConflictError, FinalTrackImportService, FinalTrackRepository, InvalidFinalMediaError, FinalMediaProbe } from './final-track-import.service';

describe('final track import', () => {
  let directory: string;
  let filePath: string;
  let repository: jest.Mocked<FinalTrackRepository>;
  let storage: jest.Mocked<AudioStorage>;
  let probe: jest.Mocked<FinalMediaProbe>;
  let service: FinalTrackImportService;
  const input = { storyId: 'story-1', importKey: 'starter-1', mimeType: 'audio/wav' };
  const metadata = { durationMs: 1000, codec: 'pcm_s16le', sampleRate: 44100 };

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'final-import-'));
    filePath = join(directory, 'fixture.wav');
    await writeFile(filePath, Buffer.from('valid bytes'));
    repository = { findByImportKey: jest.fn().mockResolvedValue(null), create: jest.fn().mockImplementation(async (record) => ({ id: 'track-1', ...record })) };
    storage = { write: jest.fn().mockResolvedValue('objects/aa/key'), read: jest.fn(), stat: jest.fn().mockResolvedValue({ sizeBytes: 11 }), delete: jest.fn().mockResolvedValue(undefined) };
    probe = { inspect: jest.fn().mockResolvedValue(metadata) };
    service = new FinalTrackImportService(repository, storage, probe);
  });

  afterEach(async () => { await rm(directory, { force: true, recursive: true }); });

  it('stores a validated final track with its checksum and metadata', async () => {
    const result = await service.import({ ...input, filePath });
    expect(result).toMatchObject({ id: 'track-1', storyId: 'story-1', importKey: 'starter-1', mimeType: 'audio/wav', storageKey: 'objects/aa/key', sizeBytes: 11, ...metadata });
    expect(result.checksum).toMatch(/^[a-f0-9]{64}$/);
    expect(storage.write).toHaveBeenCalledWith(expect.any(Readable));
  });

  it('preserves the existing track ID on identical reimport', async () => {
    const first = await service.import({ ...input, filePath });
    repository.findByImportKey.mockResolvedValue(first);
    const second = await service.import({ ...input, filePath });
    expect(second.id).toBe(first.id);
    expect(repository.create).toHaveBeenCalledTimes(1);
  });

  it('rejects changed bytes for the same import key', async () => {
    const existing = await service.import({ ...input, filePath });
    repository.findByImportKey.mockResolvedValue(existing);
    await writeFile(filePath, 'changed');
    await expect(service.import({ ...input, filePath })).rejects.toBeInstanceOf(FinalTrackImportConflictError);
    expect(storage.write).toHaveBeenCalledTimes(1);
  });

  it('rejects reusing a track import key for another story', async () => {
    const existing = await service.import({ ...input, filePath });
    repository.findByImportKey.mockResolvedValue(existing);
    await expect(service.import({ ...input, storyId: 'another', filePath })).rejects.toBeInstanceOf(FinalTrackImportConflictError);
  });

  it('does not return an existing track whose stored bytes disappeared', async () => {
    const existing = await service.import({ ...input, filePath });
    repository.findByImportKey.mockResolvedValue(existing);
    storage.stat.mockRejectedValue(new StorageNotFoundError());
    await expect(service.import({ ...input, filePath })).rejects.toBeInstanceOf(StorageNotFoundError);
  });

  it('rejects undecodable media without storing it', async () => {
    probe.inspect.mockRejectedValue(new Error('decoder detail'));
    await expect(service.import({ ...input, filePath })).rejects.toBeInstanceOf(InvalidFinalMediaError);
    expect(storage.write).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rejects zero duration media without storing it', async () => {
    probe.inspect.mockResolvedValue({ ...metadata, durationMs: 0 });
    await expect(service.import({ ...input, filePath })).rejects.toBeInstanceOf(InvalidFinalMediaError);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rejects empty files without inspecting or storing them', async () => {
    await writeFile(filePath, Buffer.alloc(0));
    await expect(service.import({ ...input, filePath })).rejects.toBeInstanceOf(InvalidFinalMediaError);
    expect(probe.inspect).not.toHaveBeenCalled();
    expect(storage.write).not.toHaveBeenCalled();
  });

  it('deletes newly stored bytes if track persistence fails', async () => {
    repository.create.mockRejectedValue(new Error('database unavailable'));
    await expect(service.import({ ...input, filePath })).rejects.toThrow('database unavailable');
    expect(storage.delete).toHaveBeenCalledWith('objects/aa/key');
  });
});

import { Readable } from 'node:stream';

import { CatalogSelectionQuery } from '../../catalog/publication/catalog-selection-query';
import { AudioStorage, StorageNotFoundError } from '../../storage/audio-storage';
import { AudioFinalQuery } from '../readiness/audio-final-query';
import { PublicAudioNotFoundError, PublicAudioService } from './public-audio.service';

const id = '11111111-1111-4111-8111-111111111111';
const track = { id, storyId: '22222222-2222-4222-8222-222222222222', durationMs: 1000,
  storageKey: 'objects/aa/private-key', mimeType: 'audio/wav', sizeBytes: 10 };

describe('public final audio', () => {
  let selection: jest.Mocked<CatalogSelectionQuery>;
  let audio: jest.Mocked<AudioFinalQuery>;
  let storage: jest.Mocked<AudioStorage>;
  let service: PublicAudioService;
  beforeEach(() => {
    selection = { isSelectedPublishedFinal: jest.fn().mockResolvedValue(true) };
    audio = { findReady: jest.fn().mockResolvedValue([track]) };
    storage = { stat: jest.fn().mockResolvedValue({ sizeBytes: 10 }),
      read: jest.fn().mockResolvedValue(Readable.from(Buffer.from('0123456789'))),
      write: jest.fn(), delete: jest.fn() };
    service = new PublicAudioService(selection, audio, storage);
  });

  it('prepares a full GET with exact byte length and stored media type', async () => {
    const result = await service.prepare(id, 'GET');
    expect(result.status).toBe(200);
    expect(result.headers).toEqual({ 'Content-Type': 'audio/wav', 'Content-Length': '10',
      'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable' });
    expect(result.body).toBeInstanceOf(Readable);
  });

  it('prepares HEAD without opening the media stream', async () => {
    const result = await service.prepare(id, 'HEAD');
    expect(result.status).toBe(200);
    expect(result.headers['Content-Length']).toBe('10');
    expect(result.body).toBeNull();
    expect(storage.read).not.toHaveBeenCalled();
  });

  it('prepares a bounded 206 response with exact range headers', async () => {
    const result = await service.prepare(id, 'GET', 'bytes=2-4');
    expect(result.status).toBe(206);
    expect(result.headers['Content-Range']).toBe('bytes 2-4/10');
    expect(result.headers['Content-Length']).toBe('3');
    expect(storage.read).toHaveBeenCalledWith('objects/aa/private-key', { start: 2, end: 4 });
  });

  it('returns 416 with full length and an empty body for multipart range', async () => {
    const result = await service.prepare(id, 'GET', 'bytes=0-1,3-4');
    expect(result).toEqual({ status: 416, headers: { 'Accept-Ranges': 'bytes',
      'Content-Range': 'bytes */10', 'Content-Length': '0' }, body: null });
    expect(storage.read).not.toHaveBeenCalled();
  });

  it('denies unselected, unpublished, and malformed IDs before Audio or storage access', async () => {
    selection.isSelectedPublishedFinal.mockResolvedValue(false);
    await expect(service.prepare(id, 'GET')).rejects.toBeInstanceOf(PublicAudioNotFoundError);
    await expect(service.prepare('../private', 'GET')).rejects.toBeInstanceOf(PublicAudioNotFoundError);
    expect(audio.findReady).not.toHaveBeenCalled();
    expect(storage.stat).not.toHaveBeenCalled();
  });

  it('denies raw, intermediate, invalid, or unknown tracks absent from Audio readiness', async () => {
    audio.findReady.mockResolvedValue([]);
    await expect(service.prepare(id, 'GET')).rejects.toBeInstanceOf(PublicAudioNotFoundError);
    expect(storage.stat).not.toHaveBeenCalled();
  });

  it('denies a track selected by a different Story', async () => {
    selection.isSelectedPublishedFinal.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    await expect(service.prepare(id, 'GET')).rejects.toBeInstanceOf(PublicAudioNotFoundError);
    expect(selection.isSelectedPublishedFinal).toHaveBeenLastCalledWith(id, track.storyId);
    expect(storage.stat).not.toHaveBeenCalled();
  });

  it('denies missing storage bytes without leaking the storage key', async () => {
    storage.stat.mockRejectedValue(new StorageNotFoundError());
    await expect(service.prepare(id, 'GET')).rejects.toEqual(new PublicAudioNotFoundError());
    expect(storage.read).not.toHaveBeenCalled();
  });

  it('denies a byte-length mismatch between validated metadata and stored object', async () => {
    storage.stat.mockResolvedValue({ sizeBytes: 9 });
    await expect(service.prepare(id, 'GET')).rejects.toBeInstanceOf(PublicAudioNotFoundError);
    expect(storage.read).not.toHaveBeenCalled();
  });

  it('maps a read race that loses the object to a neutral not-found error', async () => {
    storage.read.mockRejectedValue(new StorageNotFoundError());
    await expect(service.prepare(id, 'GET')).rejects.toBeInstanceOf(PublicAudioNotFoundError);
  });
});

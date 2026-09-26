import { Readable } from 'node:stream';

import { ApiError } from '../bootstrap/api-error';
import { DatabaseService } from '../database/database.service';
import { AudioStorage } from '../storage/audio-storage';
import { HealthService } from './health.service';

function createDependencies() {
  const database = {
    probe: jest.fn().mockResolvedValue(undefined),
  } as unknown as DatabaseService;
  const storage: jest.Mocked<AudioStorage> = {
    delete: jest.fn().mockResolvedValue(undefined),
    read: jest.fn().mockResolvedValue(Readable.from('story-readiness-probe')),
    stat: jest.fn(),
    write: jest.fn().mockResolvedValue('objects/probe'),
  };
  return { database, service: new HealthService(database, storage), storage };
}

const unavailable = new ApiError(
  503,
  'SERVICE_UNAVAILABLE',
  'Service is temporarily unavailable.',
);

describe('HealthService', () => {
  it('runs database and storage probes concurrently and returns ok', async () => {
    const { database, service, storage } = createDependencies();
    const result = service.check();

    expect(database.probe).toHaveBeenCalledTimes(1);
    expect(storage.write).toHaveBeenCalledTimes(1);
    await expect(result).resolves.toEqual({ status: 'ok' });
    expect(storage.read).toHaveBeenCalledWith('objects/probe');
    expect(storage.delete).toHaveBeenCalledWith('objects/probe');
  });

  it('maps a database probe failure to service unavailable', async () => {
    const { database, service } = createDependencies();
    jest.mocked(database.probe).mockRejectedValue(new Error('database-secret'));

    await expect(service.check()).rejects.toEqual(unavailable);
  });

  it('maps a storage write failure without attempting deletion', async () => {
    const { service, storage } = createDependencies();
    storage.write.mockRejectedValue(new Error('/private/storage/path'));

    await expect(service.check()).rejects.toEqual(unavailable);
    expect(storage.delete).not.toHaveBeenCalled();
  });

  it('rejects mismatched bytes and cleans the probe object', async () => {
    const { service, storage } = createDependencies();
    storage.read.mockResolvedValue(Readable.from('wrong-bytes'));

    await expect(service.check()).rejects.toEqual(unavailable);
    expect(storage.delete).toHaveBeenCalledWith('objects/probe');
  });

  it('cleans the probe object when reading fails', async () => {
    const { service, storage } = createDependencies();
    storage.read.mockRejectedValue(new Error('read failed'));

    await expect(service.check()).rejects.toEqual(unavailable);
    expect(storage.delete).toHaveBeenCalledWith('objects/probe');
  });

  it('maps cleanup failures to the same redacted result', async () => {
    const { service, storage } = createDependencies();
    storage.delete.mockRejectedValue(new Error('/private/storage/path'));

    await expect(service.check()).rejects.toEqual(unavailable);
  });

  it('rejects a probe that exceeds two seconds', async () => {
    jest.useFakeTimers();
    try {
      const { database, service } = createDependencies();
      jest.mocked(database.probe).mockReturnValue(new Promise(() => undefined));
      let settled = false;
      const result = service.check();
      void result.then(
        () => {
          settled = true;
        },
        () => {
          settled = true;
        },
      );

      await jest.advanceTimersByTimeAsync(1_999);
      expect(settled).toBe(false);
      await jest.advanceTimersByTimeAsync(1);

      await expect(result).rejects.toEqual(unavailable);
      expect(settled).toBe(true);
    } finally {
      jest.useRealTimers();
    }
  });
});

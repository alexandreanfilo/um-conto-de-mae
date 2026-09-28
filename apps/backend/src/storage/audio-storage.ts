import { Readable } from 'node:stream';

export interface AudioObjectStat {
  sizeBytes: number;
}

export interface AudioStorage {
  delete(key: string): Promise<void>;
  read(key: string, range?: { start: number; end: number }): Promise<Readable>;
  stat(key: string): Promise<AudioObjectStat>;
  write(source: Readable): Promise<string>;
}

export const AUDIO_STORAGE = Symbol('AUDIO_STORAGE');

export class StorageNotFoundError extends Error {
  public readonly code = 'STORAGE_NOT_FOUND';

  public constructor() {
    super('The requested storage object was not found.');
    this.name = 'StorageNotFoundError';
  }
}

export class InvalidStorageKeyError extends Error {
  public readonly code = 'INVALID_STORAGE_KEY';

  public constructor() {
    super('The storage key is invalid.');
    this.name = 'InvalidStorageKeyError';
  }
}

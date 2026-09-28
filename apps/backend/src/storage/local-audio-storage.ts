import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

import { AudioObjectStat, AudioStorage } from './audio-storage';
import { StorageFileSystem } from './storage-file-system';

export type StorageKeyFactory = () => string;

export class LocalAudioStorage implements AudioStorage {
  public constructor(
    private readonly fileSystem: StorageFileSystem,
    private readonly keyFactory: StorageKeyFactory = randomUUID,
  ) {}

  public async write(source: Readable): Promise<string> {
    const id = this.keyFactory();
    const finalKey = `objects/${id.slice(0, 2)}/${id}`;
    const temporaryKey = `${finalKey}.${randomUUID()}.tmp`;

    await this.fileSystem.prepareWrite(finalKey, temporaryKey);
    try {
      const destination = await this.fileSystem.createWriteStream(temporaryKey);
      await pipeline(source, destination);
      await this.fileSystem.publish(temporaryKey, finalKey);
      return finalKey;
    } catch (error) {
      await this.fileSystem.removeTemporary(temporaryKey);
      throw error;
    }
  }

  public read(key: string, range?: { start: number; end: number }): Promise<Readable> {
    return this.fileSystem.createReadStream(key, range);
  }

  public stat(key: string): Promise<AudioObjectStat> {
    return this.fileSystem.stat(key);
  }

  public delete(key: string): Promise<void> {
    return this.fileSystem.delete(key);
  }
}

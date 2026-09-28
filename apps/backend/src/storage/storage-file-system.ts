import { Readable, Writable } from 'node:stream';

import { AudioObjectStat } from './audio-storage';

export interface StorageFileSystem {
  createReadStream(key: string, range?: { start: number; end: number }): Promise<Readable>;
  createWriteStream(key: string): Promise<Writable>;
  delete(key: string): Promise<void>;
  prepareWrite(finalKey: string, temporaryKey: string): Promise<void>;
  publish(temporaryKey: string, finalKey: string): Promise<void>;
  removeTemporary(key: string): Promise<void>;
  stat(key: string): Promise<AudioObjectStat>;
}

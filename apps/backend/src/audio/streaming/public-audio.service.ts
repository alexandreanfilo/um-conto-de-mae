import { Readable } from 'node:stream';

import { CatalogSelectionQuery } from '../../catalog/publication/catalog-selection-query';
import { AudioStorage, StorageNotFoundError } from '../../storage/audio-storage';
import { AudioFinalQuery } from '../readiness/audio-final-query';
import { parseByteRange, UnsatisfiableByteRangeError } from './byte-range';

export class PublicAudioNotFoundError extends Error {
  constructor() { super('Audio was not found.'); }
}

export interface PreparedPublicAudio {
  status: 200 | 206 | 416;
  headers: Record<string, string>;
  body: Readable | null;
}

export class PublicAudioService {
  constructor(
    private readonly selection: CatalogSelectionQuery,
    private readonly audio: AudioFinalQuery,
    private readonly storage: AudioStorage,
  ) {}

  async prepare(id: string, method: 'GET' | 'HEAD', rangeHeader?: string): Promise<PreparedPublicAudio> {
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id) ||
      !(await this.selection.isSelectedPublishedFinal(id))) throw new PublicAudioNotFoundError();
    const [track] = await this.audio.findReady([id]);
    if (!track || track.id !== id) throw new PublicAudioNotFoundError();
    if (!(await this.selection.isSelectedPublishedFinal(id, track.storyId))) throw new PublicAudioNotFoundError();
    let size: number;
    try {
      size = (await this.storage.stat(track.storageKey)).sizeBytes;
    } catch (error) {
      if (error instanceof StorageNotFoundError) throw new PublicAudioNotFoundError();
      throw error;
    }
    if (size <= 0 || size !== track.sizeBytes) throw new PublicAudioNotFoundError();
    const headers: Record<string, string> = {
      'Content-Type': track.mimeType,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
    };
    let range;
    if (rangeHeader !== undefined) {
      try {
        range = parseByteRange(rangeHeader, size);
      } catch (error) {
        if (!(error instanceof UnsatisfiableByteRangeError)) throw error;
        return { status: 416, headers: { 'Accept-Ranges': 'bytes', 'Content-Range': `bytes */${size}`,
          'Content-Length': '0' }, body: null };
      }
    }
    headers['Content-Length'] = String(range ? range.end - range.start + 1 : size);
    if (range) headers['Content-Range'] = `bytes ${range.start}-${range.end}/${size}`;
    if (method === 'HEAD') return { status: range ? 206 : 200, headers, body: null };
    try {
      return { status: range ? 206 : 200, headers,
        body: await this.storage.read(track.storageKey, range) };
    } catch (error) {
      if (error instanceof StorageNotFoundError) throw new PublicAudioNotFoundError();
      throw error;
    }
  }
}

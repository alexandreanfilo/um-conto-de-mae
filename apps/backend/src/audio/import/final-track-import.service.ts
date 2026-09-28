import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';

import { AudioStorage } from '../../storage/audio-storage';

export interface FinalMediaMetadata {
  durationMs: number;
  codec: string;
  sampleRate: number;
}

export interface FinalMediaProbe {
  inspect(path: string, mimeType: string): Promise<FinalMediaMetadata>;
}

export interface ImportedFinalTrack {
  id: string;
  storyId: string;
  importKey: string;
  storageKey: string;
  checksum: string;
  mimeType: string;
  sizeBytes: number;
  durationMs: number;
  codec: string;
  sampleRate: number;
}

export interface FinalTrackRepository {
  findByImportKey(importKey: string): Promise<ImportedFinalTrack | null>;
  create(track: Omit<ImportedFinalTrack, 'id'>): Promise<ImportedFinalTrack>;
}

export class InvalidFinalMediaError extends Error {
  constructor() {
    super('Final media is invalid or undecodable.');
  }
}

export class FinalTrackImportConflictError extends Error {
  constructor() {
    super('The imported final track cannot be changed without another review.');
  }
}

export class FinalTrackImportService {
  constructor(
    private readonly repository: FinalTrackRepository,
    private readonly storage: AudioStorage,
    private readonly probe: FinalMediaProbe,
  ) {}

  async import(input: {
    storyId: string;
    importKey: string;
    filePath: string;
    mimeType: string;
  }): Promise<ImportedFinalTrack> {
    const bytes = await readFile(input.filePath);
    if (bytes.length === 0 || bytes.length > 100 * 1024 * 1024) {
      throw new InvalidFinalMediaError();
    }
    const checksum = createHash('sha256').update(bytes).digest('hex');
    const existing = await this.repository.findByImportKey(input.importKey);
    if (existing) {
      if (
        existing.storyId !== input.storyId ||
        existing.checksum !== checksum ||
        existing.mimeType !== input.mimeType
      ) {
        throw new FinalTrackImportConflictError();
      }
      await this.storage.stat(existing.storageKey);
      return existing;
    }
    let metadata: FinalMediaMetadata;
    try {
      metadata = await this.probe.inspect(input.filePath, input.mimeType);
    } catch {
      throw new InvalidFinalMediaError();
    }
    if (
      !Number.isInteger(metadata.durationMs) || metadata.durationMs <= 0 ||
      !Number.isInteger(metadata.sampleRate) || metadata.sampleRate <= 0 ||
      !metadata.codec
    ) {
      throw new InvalidFinalMediaError();
    }
    const storageKey = await this.storage.write(Readable.from(bytes));
    try {
      return await this.repository.create({
        storyId: input.storyId,
        importKey: input.importKey,
        storageKey,
        checksum,
        mimeType: input.mimeType,
        sizeBytes: bytes.length,
        ...metadata,
      });
    } catch (error) {
      await this.storage.delete(storageKey);
      throw error;
    }
  }
}

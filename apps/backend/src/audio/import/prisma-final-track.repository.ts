import { DatabaseService } from '../../database/database.service';
import { FinalTrackRepository, ImportedFinalTrack } from './final-track-import.service';

export class PrismaFinalTrackRepository implements FinalTrackRepository {
  constructor(private readonly database: DatabaseService) {}

  async findByImportKey(importKey: string): Promise<ImportedFinalTrack | null> {
    const track = await this.database.client.audioTrack.findUnique({ where: { importKey } });
    return track ? toImportedTrack(track) : null;
  }

  async create(track: Omit<ImportedFinalTrack, 'id'>): Promise<ImportedFinalTrack> {
    const created = await this.database.client.audioTrack.create({ data: {
      storyId: track.storyId,
      importKey: track.importKey,
      kind: 'FINAL',
      validationStatus: 'VALID',
      storageKey: track.storageKey,
      checksum: track.checksum,
      mimeType: track.mimeType,
      sizeBytes: BigInt(track.sizeBytes),
      durationMs: track.durationMs,
      codec: track.codec,
      sampleRate: track.sampleRate,
    } });
    return toImportedTrack(created);
  }
}

function toImportedTrack(track: {
  id: string; storyId: string; importKey: string | null; storageKey: string;
  checksum: string; mimeType: string; sizeBytes: bigint; durationMs: number | null;
  codec: string; sampleRate: number;
}): ImportedFinalTrack {
  if (!track.importKey || track.durationMs === null) {
    throw new Error('Imported final track metadata is incomplete.');
  }
  return { id: track.id, storyId: track.storyId, importKey: track.importKey,
    storageKey: track.storageKey, checksum: track.checksum, mimeType: track.mimeType,
    sizeBytes: Number(track.sizeBytes), durationMs: track.durationMs,
    codec: track.codec, sampleRate: track.sampleRate };
}

import { DatabaseService } from '../../database/database.service';

export interface ReadyFinalTrack {
  id: string;
  storyId: string;
  durationMs: number;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
}

export interface AudioFinalQuery {
  findReady(ids: string[]): Promise<ReadyFinalTrack[]>;
}

export const AUDIO_FINAL_QUERY = Symbol('AUDIO_FINAL_QUERY');

export class PrismaAudioFinalQuery implements AudioFinalQuery {
  constructor(private readonly database: DatabaseService) {}

  async findReady(ids: string[]): Promise<ReadyFinalTrack[]> {
    if (ids.length === 0) return [];
    const rows = await this.database.client.audioTrack.findMany({ where: {
      id: { in: ids }, kind: 'FINAL', validationStatus: 'VALID', durationMs: { not: null },
    }, select: { id: true, storyId: true, durationMs: true, storageKey: true, mimeType: true, sizeBytes: true } });
    return rows.filter((row) => row.durationMs !== null).map((row) => ({
      id: row.id, storyId: row.storyId, durationMs: row.durationMs!, storageKey: row.storageKey,
      mimeType: row.mimeType, sizeBytes: Number(row.sizeBytes),
    }));
  }
}

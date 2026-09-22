import { Inject, Injectable } from '@nestjs/common';
import type { HealthResponse } from '@story/contracts';
import { Readable } from 'node:stream';

import { ApiError } from '../bootstrap/api-error';
import { DatabaseService } from '../database/database.service';
import { AUDIO_STORAGE, AudioStorage } from '../storage/audio-storage';

export const HEALTH_PROBE_TIMEOUT_MS = 2_000;
const PROBE_BYTES = Buffer.from('story-readiness-probe');

@Injectable()
export class HealthService {
  public constructor(
    private readonly database: DatabaseService,
    @Inject(AUDIO_STORAGE) private readonly storage: AudioStorage,
  ) {}

  public async check(): Promise<HealthResponse> {
    try {
      await Promise.all([
        this.withTimeout(this.database.probe()),
        this.withTimeout(this.probeStorage()),
      ]);
      return { status: 'ok' };
    } catch {
      throw new ApiError(
        503,
        'SERVICE_UNAVAILABLE',
        'Service is temporarily unavailable.',
      );
    }
  }

  private async probeStorage(): Promise<void> {
    let key: string | undefined;
    try {
      key = await this.storage.write(Readable.from(PROBE_BYTES));
      const stream = await this.storage.read(key);
      const chunks: Buffer[] = [];
      for await (const chunk of stream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      if (!Buffer.concat(chunks).equals(PROBE_BYTES)) {
        throw new Error('Storage probe content mismatch.');
      }
    } finally {
      if (key !== undefined) {
        await this.storage.delete(key);
      }
    }
  }

  private async withTimeout(operation: Promise<void>): Promise<void> {
    let timeout: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        operation,
        new Promise<never>((_, reject) => {
          timeout = setTimeout(
            () => reject(new Error('Readiness probe timed out.')),
            HEALTH_PROBE_TIMEOUT_MS,
          );
        }),
      ]);
    } finally {
      if (timeout !== undefined) clearTimeout(timeout);
    }
  }
}

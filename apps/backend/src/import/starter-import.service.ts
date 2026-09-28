import { stat } from 'node:fs/promises';
import { resolve } from 'node:path';

import { AuthenticatedActor } from '../auth/authenticated-actor';
import { FinalTrackImportService } from '../audio/import/final-track-import.service';
import { StarterCatalogService } from '../catalog/import/starter-catalog.service';
import { assertAdmin } from '../catalog/domain/access/catalog-access-policy';
import { StarterManifest, validateStarterManifest } from './starter-manifest';

export interface ImportItemResult {
  importId: string;
  status: 'PUBLISHED' | 'DRAFT' | 'FAILED';
}

export class StarterImportService {
  constructor(
    private readonly catalog: StarterCatalogService,
    private readonly audio: FinalTrackImportService,
  ) {}

  async run(input: {
    manifest: unknown;
    assetDirectory: string;
    actor: AuthenticatedActor;
    developmentPreview?: boolean;
    now: Date;
  }): Promise<ImportItemResult[]> {
    assertAdmin(input.actor);
    const manifest: StarterManifest = validateStarterManifest(input.manifest);
    const results: ImportItemResult[] = [];
    for (const item of manifest.items) {
      try {
        const story = await this.catalog.upsertDraft(item, input.actor);
        const artwork = await stat(resolve(input.assetDirectory, item.artwork.file));
        if (!artwork.isFile() || artwork.size === 0) throw new Error('Artwork unavailable.');
        const track = await this.audio.import({ storyId: story.id, importKey: item.importId,
          filePath: resolve(input.assetDirectory, item.audio.file), mimeType: item.audio.mimeType });
        if (manifest.collectionMode === 'DEVELOPMENT_ONLY' && !input.developmentPreview) {
          results.push({ importId: item.importId, status: 'DRAFT' });
          continue;
        }
        await this.catalog.publish({ story, item, actor: input.actor,
          track: { id: track.id, storyId: track.storyId, kind: 'FINAL',
            validationStatus: 'VALID', storageAvailable: true },
          collectionMode: manifest.collectionMode,
          developmentPreview: input.developmentPreview, now: input.now });
        results.push({ importId: item.importId, status: 'PUBLISHED' });
      } catch {
        results.push({ importId: item.importId, status: 'FAILED' });
      }
    }
    return results;
  }
}

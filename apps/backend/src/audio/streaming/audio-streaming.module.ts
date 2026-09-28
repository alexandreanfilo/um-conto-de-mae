import { DynamicModule, Module } from '@nestjs/common';

import { CatalogSelectionModule } from '../../catalog/publication/catalog-selection.module';
import { CATALOG_SELECTION_QUERY, CatalogSelectionQuery } from '../../catalog/publication/catalog-selection-query';
import { AUDIO_STORAGE, AudioStorage } from '../../storage/audio-storage';
import { AUDIO_FINAL_QUERY, AudioFinalQuery } from '../readiness/audio-final-query';
import { PublicAudioController } from './public-audio.controller';
import { PublicAudioService } from './public-audio.service';

@Module({})
export class AudioStreamingModule {
  static forRoot(databaseModule: DynamicModule, audioReadModule: DynamicModule, storageModule: DynamicModule): DynamicModule {
    return { module: AudioStreamingModule,
      imports: [CatalogSelectionModule.forRoot(databaseModule), audioReadModule, storageModule],
      controllers: [PublicAudioController], providers: [
        { provide: PublicAudioService, inject: [CATALOG_SELECTION_QUERY, AUDIO_FINAL_QUERY, AUDIO_STORAGE],
          useFactory: (selection: CatalogSelectionQuery, audio: AudioFinalQuery, storage: AudioStorage) =>
            new PublicAudioService(selection, audio, storage) },
      ] };
  }
}

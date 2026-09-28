import { DynamicModule, Module } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service';
import { AUDIO_FINAL_QUERY, PrismaAudioFinalQuery } from './audio-final-query';

@Module({})
export class AudioReadModule {
  static forRoot(databaseModule: DynamicModule): DynamicModule {
    return { module: AudioReadModule, imports: [databaseModule], providers: [
      { provide: AUDIO_FINAL_QUERY, inject: [DatabaseService],
        useFactory: (database: DatabaseService) => new PrismaAudioFinalQuery(database) },
    ], exports: [AUDIO_FINAL_QUERY] };
  }
}

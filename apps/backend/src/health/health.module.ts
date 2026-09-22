import { DynamicModule, Module } from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { AUDIO_STORAGE, AudioStorage } from '../storage/audio-storage';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

@Module({})
export class HealthModule {
  public static forRoot(
    databaseModule: DynamicModule,
    storageModule: DynamicModule,
  ): DynamicModule {
    return {
      module: HealthModule,
      imports: [databaseModule, storageModule],
      controllers: [HealthController],
      providers: [HealthService],
    };
  }

  public static forDependencies(
    database: Pick<DatabaseService, 'probe'>,
    storage: AudioStorage,
  ): DynamicModule {
    return {
      module: HealthModule,
      controllers: [HealthController],
      providers: [
        { provide: DatabaseService, useValue: database },
        { provide: AUDIO_STORAGE, useValue: storage },
        HealthService,
      ],
    };
  }
}

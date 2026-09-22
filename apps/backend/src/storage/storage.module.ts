import { DynamicModule, Module } from '@nestjs/common';

import { AUDIO_STORAGE } from './audio-storage';
import { LocalAudioStorage } from './local-audio-storage';
import { NodeStorageFileSystem } from './node-storage-file-system';

@Module({})
export class StorageModule {
  public static forRoot(root: string): DynamicModule {
    return {
      module: StorageModule,
      providers: [
        {
          provide: AUDIO_STORAGE,
          useFactory: () =>
            new LocalAudioStorage(new NodeStorageFileSystem(root)),
        },
      ],
      exports: [AUDIO_STORAGE],
    };
  }
}

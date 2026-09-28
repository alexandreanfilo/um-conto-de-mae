import { DynamicModule, Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { AudioReadModule } from './audio/readiness/audio-read.module';
import { AudioStreamingModule } from './audio/streaming/audio-streaming.module';
import { OpenApiController } from './auth/login/openapi.controller';
import { CatalogModule } from './catalog/catalog.module';
import { AppConfig } from './config/app-config';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { StorageModule } from './storage/storage.module';

@Module({})
export class AppModule {
  public static forConfig(config: AppConfig): DynamicModule {
    const database = DatabaseModule.forRoot(config.databaseUrl);
    const storage = StorageModule.forRoot(config.storageLocalPath);
    const audioRead = AudioReadModule.forRoot(database);
    return {
      module: AppModule,
      imports: [
        database,
        storage,
        AuthModule.forRoot(database, config.jwtSecret),
        audioRead,
        CatalogModule.forRoot(database, audioRead),
        AudioStreamingModule.forRoot(database, audioRead, storage),
        HealthModule.forRoot(database, storage),
      ],
      controllers: [OpenApiController],
    };
  }
}

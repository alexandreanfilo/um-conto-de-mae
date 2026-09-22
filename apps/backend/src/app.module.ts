import { DynamicModule, Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { OpenApiController } from './auth/login/openapi.controller';
import { AppConfig } from './config/app-config';
import { DatabaseModule } from './database/database.module';

@Module({})
export class AppModule {
  public static forConfig(config: AppConfig): DynamicModule {
    const database = DatabaseModule.forRoot(config.databaseUrl);
    return {
      module: AppModule,
      imports: [database, AuthModule.forRoot(database, config.jwtSecret)],
      controllers: [OpenApiController],
    };
  }
}

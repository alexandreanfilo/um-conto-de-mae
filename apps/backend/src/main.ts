import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { configureApplication } from './bootstrap/configure-application';
import { RedactingLogger } from './bootstrap/redacting-logger';

async function bootstrap(): Promise<void> {
  const logger = new RedactingLogger();
  const app = await NestFactory.create(AppModule, { logger });

  configureApplication(app, logger);
  await app.listen(3000, '0.0.0.0');
}

void bootstrap();

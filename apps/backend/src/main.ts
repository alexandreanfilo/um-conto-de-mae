import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { configureApplication } from './bootstrap/configure-application';
import { RedactingLogger } from './bootstrap/redacting-logger';
import {
  ConfigurationError,
  loadConfiguration,
} from './config/load-configuration';

async function bootstrap(): Promise<void> {
  const logger = new RedactingLogger();
  const config = loadConfiguration(process.env);
  const app = await NestFactory.create(AppModule.forConfig(config), { logger });

  configureApplication(app, logger);
  app.enableCors({ origin: config.corsOrigins });
  await app.listen(config.port, '0.0.0.0');
}

void bootstrap().catch((error: unknown) => {
  const logger = new RedactingLogger();
  const message =
    error instanceof ConfigurationError
      ? error.message
      : 'Application startup failed.';

  logger.error(message);
  process.exitCode = 1;
});

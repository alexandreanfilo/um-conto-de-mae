import type { INestApplication, LoggerService } from '@nestjs/common';
import { json } from 'express';

import { ApiExceptionFilter } from './api-exception.filter';

export const REQUEST_BODY_LIMIT = '16kb';

export function configureApplication(
  app: INestApplication,
  logger: LoggerService,
): void {
  app.use(json({ limit: REQUEST_BODY_LIMIT }));
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new ApiExceptionFilter(logger));
  app.enableShutdownHooks();
}

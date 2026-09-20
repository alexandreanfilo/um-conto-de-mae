import type { INestApplication, LoggerService } from '@nestjs/common';

import { ApiExceptionFilter } from './api-exception.filter';
import { configureApplication } from './configure-application';

describe('configureApplication', () => {
  it('configures the versioned prefix, exception filter, and shutdown hooks', () => {
    const app = {
      enableShutdownHooks: jest.fn(),
      setGlobalPrefix: jest.fn(),
      use: jest.fn(),
      useGlobalFilters: jest.fn(),
    } as unknown as INestApplication;
    const logger = {} as LoggerService;

    configureApplication(app, logger);

    expect(app.setGlobalPrefix).toHaveBeenCalledWith('api/v1');
    expect(app.useGlobalFilters).toHaveBeenCalledWith(
      expect.any(ApiExceptionFilter),
    );
    expect(app.enableShutdownHooks).toHaveBeenCalledTimes(1);
  });
});

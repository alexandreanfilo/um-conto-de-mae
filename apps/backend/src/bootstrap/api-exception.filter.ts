import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  LoggerService,
} from '@nestjs/common';
import type { Response } from 'express';

import { mapException } from './api-error';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  public constructor(private readonly logger: LoggerService) {}

  public catch(exception: unknown, host: ArgumentsHost): void {
    const mapped = mapException(exception);
    const response = host.switchToHttp().getResponse<Response>();

    if (mapped.status >= 500) {
      this.logger.error('Unhandled request failure');
    }

    response.status(mapped.status).json(mapped.body);
  }
}

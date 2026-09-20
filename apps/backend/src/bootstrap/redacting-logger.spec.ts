import type { LoggerService } from '@nestjs/common';

import { redactSensitiveData, RedactingLogger } from './redacting-logger';

describe('redactSensitiveData', () => {
  it('redacts nested secret-bearing fields while retaining safe context', () => {
    const result = redactSensitiveData({
      account: { passwordHash: 'argon-value' },
      databaseUrl: 'postgresql://admin:password@database/story',
      requestId: 'request-1',
    });

    expect(result).toEqual({
      account: { passwordHash: '[REDACTED]' },
      databaseUrl: '[REDACTED]',
      requestId: 'request-1',
    });
  });

  it('redacts bearer credentials and connection strings embedded in text', () => {
    const result = redactSensitiveData(
      'Authorization: Bearer header.payload.signature at postgresql://user:pass@db/story',
    );

    expect(result).toBe('Authorization: [REDACTED] at [REDACTED]');
  });
});

describe('RedactingLogger', () => {
  it('sanitizes messages and metadata before delegating logging', () => {
    const delegate = {
      error: jest.fn(),
      log: jest.fn(),
      warn: jest.fn(),
    } as unknown as LoggerService;
    const logger = new RedactingLogger(delegate);

    logger.error('Bearer access-token', { jwtSecret: 'secret-value' });

    expect(delegate.error).toHaveBeenCalledWith('[REDACTED]', {
      jwtSecret: '[REDACTED]',
    });
  });
});

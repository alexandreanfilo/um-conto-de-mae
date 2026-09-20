import { Controller, Get, INestApplication, Post } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';

import { configureApplication } from '../src/bootstrap/configure-application';
import { RedactingLogger } from '../src/bootstrap/redacting-logger';

@Controller('runtime-test')
class RuntimeTestController {
  @Post('echo')
  public echo(): { status: string } {
    return { status: 'ok' };
  }

  @Get('failure')
  public failure(): never {
    throw new Error('jwt-secret-value');
  }

  @Get('ping')
  public ping(): { status: string } {
    return { status: 'ok' };
  }
}

describe('HTTP bootstrap', () => {
  let app: INestApplication;
  const logger = {
    debug: jest.fn(),
    error: jest.fn(),
    fatal: jest.fn(),
    log: jest.fn(),
    verbose: jest.fn(),
    warn: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [RuntimeTestController],
    }).compile();

    app = moduleRef.createNestApplication({
      logger: new RedactingLogger(logger),
    });
    configureApplication(app, new RedactingLogger(logger));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('boots under the versioned API prefix and serves a request', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/runtime-test/ping')
      .expect(200);

    expect(response.body).toEqual({ status: 'ok' });
  });

  it('maps unexpected failures without returning the internal error', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/runtime-test/failure')
      .expect(500);

    expect(response.body).toEqual({
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred.',
    });
    expect(JSON.stringify(response.body)).not.toContain('jwt-secret-value');
  });

  it('rejects request bodies larger than 16 KiB with the stable error', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/runtime-test/echo')
      .send({ content: 'x'.repeat(17 * 1024) })
      .expect(413);

    expect(response.body).toEqual({
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request body exceeds the allowed size.',
    });
  });

  it('closes an initialized HTTP application cleanly', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [RuntimeTestController],
    }).compile();
    const shutdownApp = moduleRef.createNestApplication();
    configureApplication(shutdownApp, new RedactingLogger(logger));
    await shutdownApp.listen(0, '127.0.0.1');
    const server = shutdownApp.getHttpServer() as Server;

    expect(server.listening).toBe(true);
    await shutdownApp.close();
    expect(server.listening).toBe(false);
  });
});

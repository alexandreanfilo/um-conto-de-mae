import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Readable } from 'node:stream';
import request from 'supertest';

import { OpenApiController } from '../src/auth/login/openapi.controller';
import { configureApplication } from '../src/bootstrap/configure-application';
import { RedactingLogger } from '../src/bootstrap/redacting-logger';
import { DatabaseService } from '../src/database/database.service';
import { HealthModule } from '../src/health/health.module';
import { AudioStorage } from '../src/storage/audio-storage';

describe('readiness HTTP boundary', () => {
  let app: INestApplication;
  const database = {
    probe: jest.fn().mockResolvedValue(undefined),
  } as unknown as DatabaseService;
  const storage: jest.Mocked<AudioStorage> = {
    delete: jest.fn().mockResolvedValue(undefined),
    read: jest.fn().mockResolvedValue(Readable.from('story-readiness-probe')),
    stat: jest.fn(),
    write: jest.fn().mockResolvedValue('objects/probe'),
  };
  const logger = new RedactingLogger({
    debug: jest.fn(),
    error: jest.fn(),
    fatal: jest.fn(),
    log: jest.fn(),
    verbose: jest.fn(),
    warn: jest.fn(),
  });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [HealthModule.forDependencies(database, storage)],
      controllers: [OpenApiController],
    }).compile();
    app = moduleRef.createNestApplication({ logger });
    configureApplication(app, logger);
    await app.init();
  });

  beforeEach(() => {
    jest.mocked(database.probe).mockReset().mockResolvedValue(undefined);
    storage.write.mockReset().mockResolvedValue('objects/probe');
    storage.read
      .mockReset()
      .mockResolvedValue(Readable.from('story-readiness-probe'));
    storage.delete.mockReset().mockResolvedValue(undefined);
  });

  afterAll(async () => app.close());

  it('returns ok after both dependencies pass', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);
    expect(response.body).toEqual({ status: 'ok' });
    expect(database.probe).toHaveBeenCalledTimes(1);
    expect(storage.delete).toHaveBeenCalledWith('objects/probe');
  });

  it('returns a redacted 503 when the database fails', async () => {
    jest
      .mocked(database.probe)
      .mockRejectedValue(new Error('postgresql://admin:secret@database/story'));
    const response = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(503);
    expect(response.body).toEqual({
      code: 'SERVICE_UNAVAILABLE',
      message: 'Service is temporarily unavailable.',
    });
    expect(JSON.stringify(response.body)).not.toContain('secret');
  });

  it('returns 503 when storage cannot write the probe', async () => {
    storage.write.mockRejectedValue(new Error('/private/storage/path'));
    const response = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(503);
    expect(response.body).toEqual({
      code: 'SERVICE_UNAVAILABLE',
      message: 'Service is temporarily unavailable.',
    });
    expect(storage.delete).not.toHaveBeenCalled();
  });

  it('returns 503 and cleans up when storage returns wrong bytes', async () => {
    storage.read.mockResolvedValue(Readable.from('wrong-bytes'));
    const response = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(503);
    expect(response.body).toEqual({
      code: 'SERVICE_UNAVAILABLE',
      message: 'Service is temporarily unavailable.',
    });
    expect(storage.delete).toHaveBeenCalledWith('objects/probe');
  });

  it('publishes the readiness OpenAPI path', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/openapi.json')
      .expect(200);
    expect(response.body.paths['/api/v1/health'].get.responses).toEqual(
      expect.objectContaining({
        '200': expect.any(Object),
        '503': expect.any(Object),
      }),
    );
  });
});

import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { LoginController } from '../src/auth/login/login.controller';
import { LoginRateLimiter } from '../src/auth/login/login-rate-limiter';
import { LoginService } from '../src/auth/login/login.service';
import { OpenApiController } from '../src/auth/login/openapi.controller';
import { ApiError } from '../src/bootstrap/api-error';
import { configureApplication } from '../src/bootstrap/configure-application';
import { RedactingLogger } from '../src/bootstrap/redacting-logger';

describe('adult login HTTP boundary', () => {
  let app: INestApplication;
  let now = 1_000;
  const login = {
    execute: jest.fn().mockResolvedValue({
      accessToken: 'signed-access-token',
      expiresIn: 3_600,
      tokenType: 'Bearer',
    }),
  };
  const logger = new RedactingLogger({
    debug: jest.fn(),
    error: jest.fn(),
    fatal: jest.fn(),
    log: jest.fn(),
    verbose: jest.fn(),
    warn: jest.fn(),
  });

  beforeEach(async () => {
    now += 60_000;
    login.execute.mockReset().mockResolvedValue({
      accessToken: 'signed-access-token',
      expiresIn: 3_600,
      tokenType: 'Bearer',
    });
    const moduleRef = await Test.createTestingModule({
      controllers: [LoginController, OpenApiController],
      providers: [
        { provide: LoginService, useValue: login },
        {
          provide: LoginRateLimiter,
          useValue: new LoginRateLimiter({ now: () => now }),
        },
      ],
    }).compile();
    app = moduleRef.createNestApplication({ logger });
    configureApplication(app, logger);
    await app.init();
  });

  afterEach(async () => app.close());

  it('returns the exact login response and normalized input', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: ' Parent@Example.COM ', password: 'valid-password' })
      .expect(200);
    expect(response.body).toEqual({
      accessToken: 'signed-access-token',
      expiresIn: 3_600,
      tokenType: 'Bearer',
    });
    expect(login.execute).toHaveBeenCalledWith(
      'parent@example.com',
      'valid-password',
    );
  });

  it.each([
    new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.'),
    new ApiError(
      503,
      'SERVICE_UNAVAILABLE',
      'Service is temporarily unavailable.',
    ),
  ])('maps a use-case error without leaking details', async (error) => {
    login.execute.mockRejectedValue(error);
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'parent@example.com', password: 'valid-password' })
      .expect(error.status);
    expect(response.body).toEqual({ code: error.code, message: error.message });
  });

  it.each([
    { email: 'invalid', password: 'valid-password' },
    { email: 'parent@example.com', password: 'valid-password', extra: true },
  ])('rejects invalid DTO input', async (body) => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send(body)
      .expect(400);
    expect(response.body).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Request body is invalid.',
    });
    expect(login.execute).not.toHaveBeenCalled();
  });

  it('rejects the eleventh attempt and resets after sixty seconds', async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'parent@example.com', password: 'valid-password' })
        .expect(200);
    }
    const limited = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'parent@example.com', password: 'valid-password' })
      .expect(429);
    expect(limited.body).toEqual({
      code: 'RATE_LIMITED',
      message: 'Too many login attempts.',
    });
    now += 59_999;
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'parent@example.com', password: 'valid-password' })
      .expect(429);
    now += 1;
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'parent@example.com', password: 'valid-password' })
      .expect(200);
  });

  it('accepts exactly 16 KiB for parsing and rejects the next byte', async () => {
    const prefix =
      '{"email":"parent@example.com","password":"valid-password","padding":"';
    const suffix = '"}';
    const exactBody = `${prefix}${'x'.repeat(16 * 1024 - prefix.length - suffix.length)}${suffix}`;
    const accepted = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send(exactBody)
      .expect(400);
    expect(accepted.body).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Request body is invalid.',
    });

    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send(`${exactBody} `)
      .expect(413);
    expect(response.body).toEqual({
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request body exceeds the allowed size.',
    });
  });

  it('maps malformed JSON to the validation contract', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":')
      .expect(400);
    expect(response.body).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Request body is invalid.',
    });
  });

  it('publishes the login OpenAPI path', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/openapi.json')
      .expect(200);
    expect(response.body.paths['/api/v1/auth/login'].post.responses).toEqual(
      expect.objectContaining({
        '200': expect.any(Object),
        '401': expect.any(Object),
        '429': expect.any(Object),
      }),
    );
  });
});

import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AuthModule } from '../src/auth/auth.module';
import {
  AccountRepository,
  AdultAccount,
} from '../src/auth/infrastructure/accounts/account-repository';
import { AccessTokenVerifier } from '../src/auth/infrastructure/tokens/access-token';
import { OpenApiController } from '../src/auth/login/openapi.controller';
import { configureApplication } from '../src/bootstrap/configure-application';
import { RedactingLogger } from '../src/bootstrap/redacting-logger';

const account: AdultAccount = {
  id: '7e59319e-e222-40f3-9241-c2080a3dd192',
  email: 'parent@example.com',
  passwordHash: '$argon2id$stored-secret',
  role: 'PARENT',
};

describe('current adult profile HTTP boundary', () => {
  let app: INestApplication;
  let currentAccount: AdultAccount | null = account;
  const accounts: AccountRepository = {
    create: jest.fn(),
    findByEmail: jest.fn(),
    findById: jest.fn(async () => currentAccount),
  };
  const tokens: AccessTokenVerifier = {
    verify: jest.fn((token) => {
      if (token !== 'valid-token') throw new Error('invalid');
      return { accountId: account.id };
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

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AuthModule.forDependencies(accounts, tokens)],
      controllers: [OpenApiController],
    }).compile();
    app = moduleRef.createNestApplication({ logger });
    configureApplication(app, logger);
    await app.init();
  });

  beforeEach(() => {
    currentAccount = account;
    jest
      .mocked(accounts.findById)
      .mockImplementation(async () => currentAccount);
  });

  afterAll(async () => app.close());

  it.each(['PARENT', 'ADMIN'] as const)(
    'returns only public %s profile fields',
    async (role) => {
      currentAccount = { ...account, role };
      const response = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);
      expect(response.body).toEqual({
        id: account.id,
        email: account.email,
        role,
      });
      expect(response.body).not.toHaveProperty('passwordHash');
      expect(JSON.stringify(response.body)).not.toContain('stored-secret');
    },
  );

  it('rejects a missing token', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .expect(401);
    expect(response.body).toEqual({
      code: 'UNAUTHORIZED',
      message: 'Authentication is required.',
    });
  });

  it('rejects a token whose account was deleted', async () => {
    currentAccount = null;
    const response = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer valid-token')
      .expect(401);
    expect(response.body).toEqual({
      code: 'UNAUTHORIZED',
      message: 'Authentication is required.',
    });
  });

  it('maps account database failures to service unavailable', async () => {
    jest
      .mocked(accounts.findById)
      .mockRejectedValue(new Error('postgresql://admin:secret@database/story'));
    const response = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer valid-token')
      .expect(503);
    expect(response.body).toEqual({
      code: 'SERVICE_UNAVAILABLE',
      message: 'Service is temporarily unavailable.',
    });
    expect(JSON.stringify(response.body)).not.toContain('secret');
  });

  it('publishes the profile OpenAPI path', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/openapi.json')
      .expect(200);
    expect(response.body.paths['/api/v1/auth/me'].get.responses).toEqual(
      expect.objectContaining({
        '200': expect.any(Object),
        '401': expect.any(Object),
        '503': expect.any(Object),
      }),
    );
  });
});

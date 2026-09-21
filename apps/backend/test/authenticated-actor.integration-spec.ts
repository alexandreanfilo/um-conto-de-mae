import {
  Controller,
  Get,
  INestApplication,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AuthModule } from '../src/auth/auth.module';
import {
  AccountRepository,
  AdultAccount,
} from '../src/auth/infrastructure/accounts/account-repository';
import { AccessTokenVerifier } from '../src/auth/infrastructure/tokens/access-token';
import {
  AuthenticatedRequest,
  BearerAuthGuard,
} from '../src/auth/guards/bearer-auth.guard';
import { configureApplication } from '../src/bootstrap/configure-application';
import { RedactingLogger } from '../src/bootstrap/redacting-logger';

const account: AdultAccount = {
  id: '7e59319e-e222-40f3-9241-c2080a3dd192',
  email: 'parent@example.com',
  passwordHash: '$argon2id$stored',
  role: 'PARENT',
};

@Controller('actor-test')
@UseGuards(BearerAuthGuard)
class ActorTestController {
  @Get()
  public current(@Req() request: AuthenticatedRequest) {
    return request.actor;
  }
}

describe('bearer actor resolution HTTP boundary', () => {
  let app: INestApplication;
  let currentAccount: AdultAccount | null;
  const accounts: AccountRepository = {
    create: jest.fn(),
    findByEmail: jest.fn(),
    findById: jest.fn(async () => currentAccount),
  };
  const tokens: AccessTokenVerifier = {
    verify: jest.fn((token: string) => {
      if (token !== 'valid-token') {
        throw new Error('invalid token');
      }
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
      controllers: [ActorTestController],
    }).compile();
    app = moduleRef.createNestApplication({ logger });
    configureApplication(app, logger);
    await app.init();
  });

  beforeEach(() => {
    currentAccount = account;
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects a missing bearer token with the stable response', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/actor-test')
      .expect(401);

    expect(response.body).toEqual({
      code: 'UNAUTHORIZED',
      message: 'Authentication is required.',
    });
  });

  it('rejects a malformed or incorrectly verified token', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/actor-test')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401);

    expect(response.body).toEqual({
      code: 'UNAUTHORIZED',
      message: 'Authentication is required.',
    });
  });

  it('rejects a valid token for an absent account', async () => {
    currentAccount = null;
    const response = await request(app.getHttpServer())
      .get('/api/v1/actor-test')
      .set('Authorization', 'Bearer valid-token')
      .expect(401);

    expect(response.body).toEqual({
      code: 'UNAUTHORIZED',
      message: 'Authentication is required.',
    });
  });

  it('returns actor fields using the current account role', async () => {
    currentAccount = { ...account, role: 'ADMIN' };
    const response = await request(app.getHttpServer())
      .get('/api/v1/actor-test')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);

    expect(response.body).toEqual({
      id: account.id,
      email: account.email,
      role: 'ADMIN',
    });
    expect(response.body).not.toHaveProperty('passwordHash');
  });
});

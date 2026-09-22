import { DynamicModule, Module } from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { Argon2PasswordHasher } from './infrastructure/password/argon2-password-hasher';
import { PASSWORD_HASHER } from './infrastructure/password/password-hasher';
import { JwtAccessTokenAdapter } from './infrastructure/tokens/jwt-access-token';
import { ACCESS_TOKEN_ISSUER } from './infrastructure/tokens/access-token';
import { PrismaAccountRepository } from './infrastructure/accounts/prisma-account-repository';
import { LoginController } from './login/login.controller';
import {
  LOGIN_RATE_LIMIT_CLOCK,
  LoginRateLimiter,
  SYSTEM_RATE_LIMIT_CLOCK,
} from './login/login-rate-limiter';
import { LoginService } from './login/login.service';
import { ProfileController } from './profile/profile.controller';

import {
  ACCOUNT_REPOSITORY,
  AccountRepository,
} from './infrastructure/accounts/account-repository';
import {
  ACCESS_TOKEN_VERIFIER,
  AccessTokenVerifier,
} from './infrastructure/tokens/access-token';
import { AuthenticatedActorService } from './guards/authenticated-actor.service';
import { BearerAuthGuard } from './guards/bearer-auth.guard';

@Module({})
export class AuthModule {
  public static forRoot(
    databaseModule: DynamicModule,
    jwtSecret: string,
  ): DynamicModule {
    const tokens = new JwtAccessTokenAdapter(jwtSecret);
    return {
      module: AuthModule,
      imports: [databaseModule],
      controllers: [LoginController, ProfileController],
      providers: [
        {
          provide: ACCOUNT_REPOSITORY,
          inject: [DatabaseService],
          useFactory: (database: DatabaseService) =>
            new PrismaAccountRepository(database),
        },
        { provide: PASSWORD_HASHER, useClass: Argon2PasswordHasher },
        { provide: ACCESS_TOKEN_ISSUER, useValue: tokens },
        { provide: ACCESS_TOKEN_VERIFIER, useValue: tokens },
        { provide: LOGIN_RATE_LIMIT_CLOCK, useValue: SYSTEM_RATE_LIMIT_CLOCK },
        AuthenticatedActorService,
        BearerAuthGuard,
        LoginRateLimiter,
        LoginService,
      ],
      exports: [AuthenticatedActorService, BearerAuthGuard],
    };
  }

  public static forDependencies(
    accounts: AccountRepository,
    tokens: AccessTokenVerifier,
  ): DynamicModule {
    return {
      module: AuthModule,
      controllers: [ProfileController],
      providers: [
        { provide: ACCOUNT_REPOSITORY, useValue: accounts },
        { provide: ACCESS_TOKEN_VERIFIER, useValue: tokens },
        AuthenticatedActorService,
        BearerAuthGuard,
      ],
      exports: [AuthenticatedActorService, BearerAuthGuard],
    };
  }
}

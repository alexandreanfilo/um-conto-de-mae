import { DynamicModule, Module } from '@nestjs/common';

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
  public static forDependencies(
    accounts: AccountRepository,
    tokens: AccessTokenVerifier,
  ): DynamicModule {
    return {
      module: AuthModule,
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

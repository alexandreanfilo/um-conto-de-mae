import { Inject, Injectable } from '@nestjs/common';

import { ApiError } from '../../bootstrap/api-error';
import {
  ACCOUNT_REPOSITORY,
  AccountRepository,
  AdultRole,
} from '../infrastructure/accounts/account-repository';
import {
  ACCESS_TOKEN_VERIFIER,
  AccessTokenVerifier,
} from '../infrastructure/tokens/access-token';

export interface AuthenticatedActor {
  id: string;
  email: string;
  role: AdultRole;
}

function unauthorized(): ApiError {
  return new ApiError(401, 'UNAUTHORIZED', 'Authentication is required.');
}

@Injectable()
export class AuthenticatedActorService {
  public constructor(
    @Inject(ACCESS_TOKEN_VERIFIER)
    private readonly tokens: AccessTokenVerifier,
    @Inject(ACCOUNT_REPOSITORY)
    private readonly accounts: AccountRepository,
  ) {}

  public async resolve(
    authorizationHeader: string | undefined,
  ): Promise<AuthenticatedActor> {
    const match = /^Bearer ([^\s]+)$/i.exec(authorizationHeader ?? '');
    if (match?.[1] === undefined) {
      throw unauthorized();
    }

    let accountId: string;
    try {
      accountId = this.tokens.verify(match[1]).accountId;
    } catch {
      throw unauthorized();
    }

    let account;
    try {
      account = await this.accounts.findById(accountId);
    } catch {
      throw new ApiError(
        503,
        'SERVICE_UNAVAILABLE',
        'Service is temporarily unavailable.',
      );
    }
    if (account === null) {
      throw unauthorized();
    }

    return { id: account.id, email: account.email, role: account.role };
  }
}

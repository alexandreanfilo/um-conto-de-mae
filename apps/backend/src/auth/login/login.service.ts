import { Inject, Injectable } from '@nestjs/common';
import type { LoginResponse } from '@story/contracts';

import { ApiError } from '../../bootstrap/api-error';
import {
  ACCOUNT_REPOSITORY,
  AccountRepository,
} from '../infrastructure/accounts/account-repository';
import {
  PASSWORD_HASHER,
  PasswordHasher,
} from '../infrastructure/password/password-hasher';
import {
  ACCESS_TOKEN_ISSUER,
  AccessTokenIssuer,
} from '../infrastructure/tokens/access-token';

@Injectable()
export class LoginService {
  public constructor(
    @Inject(ACCOUNT_REPOSITORY)
    private readonly accounts: AccountRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwords: PasswordHasher,
    @Inject(ACCESS_TOKEN_ISSUER)
    private readonly tokens: AccessTokenIssuer,
  ) {}

  public async execute(
    email: string,
    password: string,
  ): Promise<LoginResponse> {
    let account;
    try {
      account = await this.accounts.findByEmail(email);
    } catch {
      throw new ApiError(
        503,
        'SERVICE_UNAVAILABLE',
        'Service is temporarily unavailable.',
      );
    }

    if (
      account === null ||
      !(await this.passwords.verify(password, account.passwordHash))
    ) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Email or password is incorrect.',
      );
    }

    return {
      accessToken: this.tokens.issue(account.id),
      expiresIn: 3_600,
      tokenType: 'Bearer',
    };
  }
}

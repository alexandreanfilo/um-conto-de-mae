import { ApiError } from '../../bootstrap/api-error';
import {
  AccountRepository,
  AdultAccount,
} from '../infrastructure/accounts/account-repository';
import { PasswordHasher } from '../infrastructure/password/password-hasher';
import { AccessTokenIssuer } from '../infrastructure/tokens/access-token';
import { LoginService } from './login.service';

const account: AdultAccount = {
  id: 'ca767221-d174-4216-9a36-2f24e94496a2',
  email: 'parent@example.com',
  passwordHash: '$argon2id$stored',
  role: 'PARENT',
};

function createDependencies() {
  const accounts: jest.Mocked<AccountRepository> = {
    create: jest.fn(),
    findByEmail: jest.fn().mockResolvedValue(account),
    findById: jest.fn(),
  };
  const passwords: jest.Mocked<PasswordHasher> = {
    hash: jest.fn(),
    verify: jest.fn().mockResolvedValue(true),
  };
  const tokens: jest.Mocked<AccessTokenIssuer> = {
    issue: jest.fn().mockReturnValue('signed-access-token'),
  };
  return {
    accounts,
    passwords,
    service: new LoginService(accounts, passwords, tokens),
    tokens,
  };
}

describe('LoginService', () => {
  it('returns the exact bearer token response for valid credentials', async () => {
    const { accounts, passwords, service, tokens } = createDependencies();

    await expect(
      service.execute('parent@example.com', 'valid-password'),
    ).resolves.toEqual({
      accessToken: 'signed-access-token',
      expiresIn: 3_600,
      tokenType: 'Bearer',
    });
    expect(accounts.findByEmail).toHaveBeenCalledWith('parent@example.com');
    expect(passwords.verify).toHaveBeenCalledWith(
      'valid-password',
      account.passwordHash,
    );
    expect(tokens.issue).toHaveBeenCalledWith(account.id);
  });

  it.each([
    ['an unknown email', null, true],
    ['a wrong password', account, false],
  ])('maps %s to the same credential error', async (_case, found, verified) => {
    const { accounts, passwords, service } = createDependencies();
    accounts.findByEmail.mockResolvedValue(found);
    passwords.verify.mockResolvedValue(verified);

    await expect(
      service.execute('parent@example.com', 'valid-password'),
    ).rejects.toEqual(
      new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Email or password is incorrect.',
      ),
    );
  });

  it('maps account repository failures to service unavailable', async () => {
    const { accounts, service } = createDependencies();
    accounts.findByEmail.mockRejectedValue(
      new Error('postgresql://admin:secret@database/story'),
    );

    await expect(
      service.execute('parent@example.com', 'valid-password'),
    ).rejects.toEqual(
      new ApiError(
        503,
        'SERVICE_UNAVAILABLE',
        'Service is temporarily unavailable.',
      ),
    );
  });
});

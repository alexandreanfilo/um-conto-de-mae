import { ApiError } from '../../bootstrap/api-error';
import {
  AccountRepository,
  AdultAccount,
} from '../infrastructure/accounts/account-repository';
import { AccessTokenVerifier } from '../infrastructure/tokens/access-token';
import { AuthenticatedActorService } from './authenticated-actor.service';

const account: AdultAccount = {
  id: '7e59319e-e222-40f3-9241-c2080a3dd192',
  email: 'parent@example.com',
  passwordHash: '$argon2id$stored',
  role: 'PARENT',
};

function createDependencies() {
  const accounts: jest.Mocked<AccountRepository> = {
    create: jest.fn(),
    findByEmail: jest.fn(),
    findById: jest.fn().mockResolvedValue(account),
  };
  const tokens: jest.Mocked<AccessTokenVerifier> = {
    verify: jest.fn().mockReturnValue({ accountId: account.id }),
  };
  const service = new AuthenticatedActorService(tokens, accounts);
  return { accounts, service, tokens };
}

const unauthorizedError = new ApiError(
  401,
  'UNAUTHORIZED',
  'Authentication is required.',
);

describe('AuthenticatedActorService', () => {
  it.each([undefined, '', 'Basic credentials', 'Bearer', 'Bearer token extra'])(
    'rejects a missing or malformed bearer header: %s',
    async (header) => {
      const { accounts, service, tokens } = createDependencies();

      await expect(service.resolve(header)).rejects.toEqual(unauthorizedError);
      expect(tokens.verify).not.toHaveBeenCalled();
      expect(accounts.findById).not.toHaveBeenCalled();
    },
  );

  it('maps token verification failures to unauthorized', async () => {
    const { accounts, service, tokens } = createDependencies();
    tokens.verify.mockImplementation(() => {
      throw new Error('invalid token details');
    });

    await expect(service.resolve('Bearer invalid')).rejects.toEqual(
      unauthorizedError,
    );
    expect(accounts.findById).not.toHaveBeenCalled();
  });

  it('rejects a valid token when its account no longer exists', async () => {
    const { accounts, service } = createDependencies();
    accounts.findById.mockResolvedValue(null);

    await expect(service.resolve('Bearer valid')).rejects.toEqual(
      unauthorizedError,
    );
  });

  it('returns only actor fields with the current account role', async () => {
    const { accounts, service } = createDependencies();
    accounts.findById.mockResolvedValue({ ...account, role: 'ADMIN' });

    await expect(service.resolve('bearer valid')).resolves.toEqual({
      id: account.id,
      email: account.email,
      role: 'ADMIN',
    });
    expect(accounts.findById).toHaveBeenCalledWith(account.id);
  });

  it('maps account repository failures without exposing details', async () => {
    const { accounts, service } = createDependencies();
    accounts.findById.mockRejectedValue(
      new Error('postgresql://admin:secret@database/story'),
    );

    await expect(service.resolve('Bearer valid')).rejects.toEqual(
      new ApiError(
        503,
        'SERVICE_UNAVAILABLE',
        'Service is temporarily unavailable.',
      ),
    );
  });
});

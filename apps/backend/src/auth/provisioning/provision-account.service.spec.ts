import {
  AccountAlreadyExistsError,
  AccountRepository,
  AdultAccount,
} from '../infrastructure/accounts/account-repository';
import { PasswordHasher } from '../infrastructure/password/password-hasher';
import {
  InvalidProvisioningInputError,
  ProvisionAccountService,
} from './provision-account.service';

const createdAccount: AdultAccount = {
  id: '7e59319e-e222-40f3-9241-c2080a3dd192',
  email: 'parent@example.com',
  passwordHash: '$argon2id$created',
  role: 'PARENT',
};

function createDependencies() {
  const accounts: jest.Mocked<AccountRepository> = {
    create: jest.fn().mockResolvedValue(createdAccount),
    findByEmail: jest.fn(),
    findById: jest.fn(),
  };
  const passwords: jest.Mocked<PasswordHasher> = {
    hash: jest.fn().mockResolvedValue('$argon2id$created'),
    verify: jest.fn(),
  };
  const service = new ProvisionAccountService(accounts, passwords);

  return { accounts, passwords, service };
}

describe('ProvisionAccountService', () => {
  it('creates a parent with normalized email and a password hash', async () => {
    const { accounts, passwords, service } = createDependencies();

    await expect(
      service.execute({
        email: ' Parent@Example.COM ',
        password: 'valid-password',
        role: 'PARENT',
      }),
    ).resolves.toEqual(createdAccount);
    expect(passwords.hash).toHaveBeenCalledWith('valid-password');
    expect(accounts.create).toHaveBeenCalledWith({
      email: 'parent@example.com',
      passwordHash: '$argon2id$created',
      role: 'PARENT',
    });
  });

  it('creates an administrator with the requested role', async () => {
    const { accounts, service } = createDependencies();
    accounts.create.mockResolvedValue({ ...createdAccount, role: 'ADMIN' });

    await expect(
      service.execute({
        email: 'admin@example.com',
        password: 'valid-password',
        role: 'ADMIN',
      }),
    ).resolves.toMatchObject({ role: 'ADMIN' });
    expect(accounts.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'ADMIN' }),
    );
  });

  it.each([
    ['the 12-character lower boundary', 'a'.repeat(12), 'PARENT' as const],
    ['the 128-character upper boundary', 'a'.repeat(128), 'ADMIN' as const],
  ])('accepts %s', async (_case, password, role) => {
    const { accounts, passwords, service } = createDependencies();
    accounts.create.mockImplementation(async (input) => ({
      ...createdAccount,
      email: input.email,
      passwordHash: input.passwordHash,
      role: input.role,
    }));

    await expect(
      service.execute({ email: 'boundary@example.com', password, role }),
    ).resolves.toMatchObject({
      email: 'boundary@example.com',
      passwordHash: '$argon2id$created',
      role,
    });
    expect(passwords.hash).toHaveBeenCalledWith(password);
    expect(accounts.create).toHaveBeenCalledWith({
      email: 'boundary@example.com',
      passwordHash: '$argon2id$created',
      role,
    });
  });

  it.each([
    ['an invalid email', 'not-an-email', 'valid-password', 'PARENT'],
    [
      'an email over 254 characters',
      `${'a'.repeat(244)}@example.com`,
      'valid-password',
      'PARENT',
    ],
    [
      'a password shorter than 12 characters',
      'parent@example.com',
      'a'.repeat(11),
      'PARENT',
    ],
    [
      'a password longer than 128 characters',
      'parent@example.com',
      'a'.repeat(129),
      'PARENT',
    ],
    ['an unsupported role', 'parent@example.com', 'valid-password', 'CHILD'],
  ])(
    'rejects %s before hashing or persistence',
    async (_case, email, password, role) => {
      const { accounts, passwords, service } = createDependencies();

      await expect(service.execute({ email, password, role })).rejects.toEqual(
        new InvalidProvisioningInputError(),
      );
      expect(passwords.hash).not.toHaveBeenCalled();
      expect(accounts.create).not.toHaveBeenCalled();
    },
  );

  it('preserves a duplicate account by propagating the conflict', async () => {
    const { accounts, service } = createDependencies();
    accounts.create.mockRejectedValue(new AccountAlreadyExistsError());

    await expect(
      service.execute({
        email: 'parent@example.com',
        password: 'replacement-password',
        role: 'ADMIN',
      }),
    ).rejects.toEqual(new AccountAlreadyExistsError());
    expect(accounts.create).toHaveBeenCalledWith({
      email: 'parent@example.com',
      passwordHash: '$argon2id$created',
      role: 'ADMIN',
    });
  });
});

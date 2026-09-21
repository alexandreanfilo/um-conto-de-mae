import { DatabaseService } from '../../../database/database.service';
import { AccountAlreadyExistsError } from './account-repository';
import { PrismaAccountRepository } from './prisma-account-repository';

const account = {
  id: '7e59319e-e222-40f3-9241-c2080a3dd192',
  email: 'parent@example.com',
  passwordHash: '$argon2id$stored',
  role: 'PARENT' as const,
};

function createDatabase() {
  const create = jest.fn();
  const findUnique = jest.fn();
  const database = {
    client: { userProfile: { create, findUnique } },
  } as unknown as DatabaseService;

  return { create, database, findUnique };
}

describe('PrismaAccountRepository', () => {
  it('normalizes email and persists every account field', async () => {
    const { create, database } = createDatabase();
    create.mockResolvedValue(account);
    const repository = new PrismaAccountRepository(database);

    await expect(
      repository.create({
        email: '  Parent@Example.COM ',
        passwordHash: '$argon2id$stored',
        role: 'PARENT',
      }),
    ).resolves.toEqual(account);
    expect(create).toHaveBeenCalledWith({
      data: {
        email: 'parent@example.com',
        passwordHash: '$argon2id$stored',
        role: 'PARENT',
      },
      select: {
        email: true,
        id: true,
        passwordHash: true,
        role: true,
      },
    });
  });

  it('normalizes email lookups and returns the account', async () => {
    const { database, findUnique } = createDatabase();
    findUnique.mockResolvedValue(account);
    const repository = new PrismaAccountRepository(database);

    await expect(
      repository.findByEmail(' Parent@Example.COM '),
    ).resolves.toEqual(account);
    expect(findUnique).toHaveBeenCalledWith({
      where: { email: 'parent@example.com' },
      select: {
        email: true,
        id: true,
        passwordHash: true,
        role: true,
      },
    });
  });

  it('returns null when an email is absent', async () => {
    const { database, findUnique } = createDatabase();
    findUnique.mockResolvedValue(null);
    const repository = new PrismaAccountRepository(database);

    await expect(repository.findByEmail('missing@example.com')).resolves.toBe(
      null,
    );
  });

  it('looks up an account by identifier and preserves absence', async () => {
    const { database, findUnique } = createDatabase();
    findUnique.mockResolvedValueOnce(account).mockResolvedValueOnce(null);
    const repository = new PrismaAccountRepository(database);

    await expect(repository.findById(account.id)).resolves.toEqual(account);
    expect(findUnique).toHaveBeenNthCalledWith(1, {
      where: { id: account.id },
      select: {
        email: true,
        id: true,
        passwordHash: true,
        role: true,
      },
    });
    await expect(repository.findById('missing-id')).resolves.toBe(null);
  });

  it('maps a unique conflict to the account domain error', async () => {
    const { create, database } = createDatabase();
    create.mockRejectedValue({ code: 'P2002' });
    const repository = new PrismaAccountRepository(database);

    await expect(
      repository.create({
        email: account.email,
        passwordHash: account.passwordHash,
        role: account.role,
      }),
    ).rejects.toEqual(new AccountAlreadyExistsError());
  });

  it('propagates non-conflict database failures', async () => {
    const failure = new Error('database unavailable');
    const { create, database } = createDatabase();
    create.mockRejectedValue(failure);
    const repository = new PrismaAccountRepository(database);

    await expect(
      repository.create({
        email: account.email,
        passwordHash: account.passwordHash,
        role: account.role,
      }),
    ).rejects.toBe(failure);
  });
});

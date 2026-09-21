import { PrismaPg } from '@prisma/adapter-pg';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

import { AccountAlreadyExistsError } from '../src/auth/infrastructure/accounts/account-repository';
import { PrismaAccountRepository } from '../src/auth/infrastructure/accounts/prisma-account-repository';
import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';

const backendRoot = resolve(__dirname, '..');
const prismaBinary = resolve(backendRoot, 'node_modules/.bin/prisma');

describe('Prisma account repository', () => {
  let container: StartedPostgreSqlContainer;
  let database: DatabaseService;
  let repository: PrismaAccountRepository;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    const databaseUrl = container.getConnectionUri();
    execFileSync(
      prismaBinary,
      ['migrate', 'deploy', '--config', 'prisma.config.ts'],
      {
        cwd: backendRoot,
        env: { ...process.env, DATABASE_URL: databaseUrl },
        stdio: 'pipe',
      },
    );
    const adapter = new PrismaPg({ connectionString: databaseUrl });
    database = new DatabaseService(new PrismaClient({ adapter }));
    await database.onModuleInit();
    repository = new PrismaAccountRepository(database);
  });

  beforeEach(async () => {
    await database.client.userProfile.deleteMany();
  });

  afterAll(async () => {
    await database?.onModuleDestroy();
    await container?.stop();
  });

  it('persists a normalized email and finds it through normalized lookup', async () => {
    const created = await repository.create({
      email: '  Parent@Example.COM ',
      passwordHash: '$argon2id$stored',
      role: 'PARENT',
    });

    expect(created).toEqual({
      id: expect.any(String),
      email: 'parent@example.com',
      passwordHash: '$argon2id$stored',
      role: 'PARENT',
    });
    await expect(
      repository.findByEmail(' PARENT@example.com '),
    ).resolves.toEqual(created);
    await expect(repository.findById(created.id)).resolves.toEqual(created);
  });

  it('returns null for missing email and identifier lookups', async () => {
    await expect(repository.findByEmail('missing@example.com')).resolves.toBe(
      null,
    );
    await expect(
      repository.findById('7e59319e-e222-40f3-9241-c2080a3dd192'),
    ).resolves.toBe(null);
  });

  it('allows exactly one concurrent creation for a normalized email', async () => {
    const input = {
      email: ' Concurrent@Example.com ',
      passwordHash: '$argon2id$concurrent',
      role: 'ADMIN' as const,
    };

    const results = await Promise.allSettled([
      repository.create(input),
      repository.create({ ...input, email: 'concurrent@example.COM' }),
    ]);

    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(
      1,
    );
    const rejection = results.find(({ status }) => status === 'rejected');
    expect(rejection).toMatchObject({
      status: 'rejected',
      reason: new AccountAlreadyExistsError(),
    });
    await expect(database.client.userProfile.count()).resolves.toBe(1);
    const stored = await database.client.userProfile.findUniqueOrThrow({
      where: { email: 'concurrent@example.com' },
    });
    expect(stored.role).toBe('ADMIN');
    expect(stored.passwordHash).toBe('$argon2id$concurrent');
  });
});

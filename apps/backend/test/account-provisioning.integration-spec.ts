import { PrismaPg } from '@prisma/adapter-pg';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { execFileSync, spawn } from 'node:child_process';
import { resolve } from 'node:path';

import { DatabaseService } from '../src/database/database.service';
import { PrismaClient } from '../src/generated/prisma/client';

const backendRoot = resolve(__dirname, '..');
const prismaBinary = resolve(backendRoot, 'node_modules/.bin/prisma');
const provisionBinary = resolve(
  backendRoot,
  'dist/auth/provisioning/provision-account.js',
);

interface CommandResult {
  exitCode: number | null;
  stderr: string;
  stdout: string;
}

function provision(
  databaseUrl: string,
  email: string,
  role: string,
  password: string,
): Promise<CommandResult> {
  return new Promise((resolveResult) => {
    const child = spawn(
      process.execPath,
      [provisionBinary, '--email', email, '--role', role],
      { env: { ...process.env, DATABASE_URL: databaseUrl } },
    );
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk.toString()));
    child.stderr.on('data', (chunk) => (stderr += chunk.toString()));
    child.on('close', (exitCode) =>
      resolveResult({ exitCode, stderr, stdout }),
    );
    child.stdin.end(`${password}\n`);
  });
}

describe('local account provisioning command', () => {
  let container: StartedPostgreSqlContainer;
  let database: DatabaseService;
  let databaseUrl: string;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    databaseUrl = container.getConnectionUri();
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
  });

  beforeEach(async () => {
    await database.client.userProfile.deleteMany();
  });

  afterAll(async () => {
    await database?.onModuleDestroy();
    await container?.stop();
  });

  it('creates a normalized parent without printing credentials', async () => {
    const password = 'valid-parent-password';
    const result = await provision(
      databaseUrl,
      ' Parent@Example.COM ',
      'PARENT',
      password,
    );

    expect(result).toEqual({
      exitCode: 0,
      stderr: '',
      stdout: 'Account created.\n',
    });
    expect(`${result.stdout}${result.stderr}`).not.toContain(password);
    const stored = await database.client.userProfile.findUniqueOrThrow({
      where: { email: 'parent@example.com' },
    });
    expect(stored.role).toBe('PARENT');
    expect(stored.passwordHash).toMatch(/^\$argon2id\$/);
    expect(stored.passwordHash).not.toContain(password);
  });

  it('accepts the exact 12 and 128 character password boundaries', async () => {
    const lowerPassword = 'a'.repeat(12);
    const upperPassword = 'b'.repeat(128);

    const [lower, upper] = await Promise.all([
      provision(
        databaseUrl,
        'lower-boundary@example.com',
        'PARENT',
        lowerPassword,
      ),
      provision(
        databaseUrl,
        'upper-boundary@example.com',
        'ADMIN',
        upperPassword,
      ),
    ]);

    expect(lower.exitCode).toBe(0);
    expect(upper.exitCode).toBe(0);
    const stored = await database.client.userProfile.findMany({
      orderBy: { email: 'asc' },
      select: { email: true, passwordHash: true, role: true },
    });
    expect(stored).toEqual([
      {
        email: 'lower-boundary@example.com',
        passwordHash: expect.stringMatching(/^\$argon2id\$/),
        role: 'PARENT',
      },
      {
        email: 'upper-boundary@example.com',
        passwordHash: expect.stringMatching(/^\$argon2id\$/),
        role: 'ADMIN',
      },
    ]);
    expect(JSON.stringify({ lower, upper })).not.toContain(lowerPassword);
    expect(JSON.stringify({ lower, upper })).not.toContain(upperPassword);
  });

  it('rejects invalid input with exit code 1 and creates no account', async () => {
    const password = 'short';
    const result = await provision(
      databaseUrl,
      'invalid-email',
      'CHILD',
      password,
    );

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toBe('Account provisioning failed.\n');
    expect(`${result.stdout}${result.stderr}`).not.toContain(password);
    await expect(database.client.userProfile.count()).resolves.toBe(0);
  });

  it('rejects a duplicate without changing its password or role', async () => {
    const first = await provision(
      databaseUrl,
      'parent@example.com',
      'PARENT',
      'original-password',
    );
    expect(first.exitCode).toBe(0);
    const before = await database.client.userProfile.findUniqueOrThrow({
      where: { email: 'parent@example.com' },
    });

    const duplicatePassword = 'replacement-password';
    const duplicate = await provision(
      databaseUrl,
      ' PARENT@EXAMPLE.COM ',
      'ADMIN',
      duplicatePassword,
    );
    const after = await database.client.userProfile.findUniqueOrThrow({
      where: { email: 'parent@example.com' },
    });

    expect(duplicate.exitCode).toBe(1);
    expect(`${duplicate.stdout}${duplicate.stderr}`).not.toContain(
      duplicatePassword,
    );
    expect(after.passwordHash).toBe(before.passwordHash);
    expect(after.role).toBe('PARENT');
    await expect(database.client.userProfile.count()).resolves.toBe(1);
  });

  it('allows one winner for concurrent normalized provisioning requests', async () => {
    const password = 'concurrent-password';
    const results = await Promise.all([
      provision(databaseUrl, ' Race@Example.com ', 'ADMIN', password),
      provision(databaseUrl, 'race@example.COM', 'ADMIN', password),
    ]);

    expect(results.map(({ exitCode }) => exitCode).sort()).toEqual([0, 1]);
    expect(results.map(({ stdout }) => stdout).sort()).toEqual([
      '',
      'Account created.\n',
    ]);
    expect(results.map(({ stderr }) => stderr).sort()).toEqual([
      '',
      'Account provisioning failed.\n',
    ]);
    expect(results.every((result) => !result.stdout.includes(password))).toBe(
      true,
    );
    await expect(database.client.userProfile.count()).resolves.toBe(1);
  });
});

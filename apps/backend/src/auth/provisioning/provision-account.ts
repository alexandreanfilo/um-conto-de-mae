import { PrismaPg } from '@prisma/adapter-pg';

import { DatabaseService } from '../../database/database.service';
import { PrismaClient } from '../../generated/prisma/client';
import { PrismaAccountRepository } from '../infrastructure/accounts/prisma-account-repository';
import { Argon2PasswordHasher } from '../infrastructure/password/argon2-password-hasher';
import { readPassword } from './password-input';
import { ProvisionAccountService } from './provision-account.service';

interface ProvisionArguments {
  email: string;
  role: string;
}

interface AccountProvisioner {
  execute(input: {
    email: string;
    password: string;
    role: string;
  }): Promise<unknown>;
}

export interface ProvisionAccountCommandDependencies {
  createDatabase(databaseUrl: string): DatabaseService;
  createProvisioner(database: DatabaseService): AccountProvisioner;
  readPassword(): Promise<string>;
  writeFailure(): void;
  writeSuccess(): void;
}

const defaultDependencies: ProvisionAccountCommandDependencies = {
  createDatabase: (databaseUrl) => {
    const adapter = new PrismaPg({ connectionString: databaseUrl });
    return new DatabaseService(new PrismaClient({ adapter }));
  },
  createProvisioner: (database) =>
    new ProvisionAccountService(
      new PrismaAccountRepository(database),
      new Argon2PasswordHasher(),
    ),
  readPassword: () => readPassword(process.stdin, process.stdout),
  writeFailure: () => process.stderr.write('Account provisioning failed.\n'),
  writeSuccess: () => process.stdout.write('Account created.\n'),
};

function parseArguments(arguments_: readonly string[]): ProvisionArguments {
  const values = new Map<string, string>();
  for (let index = 0; index < arguments_.length; index += 2) {
    const key = arguments_[index];
    const value = arguments_[index + 1];
    if (
      (key !== '--email' && key !== '--role') ||
      value === undefined ||
      values.has(key)
    ) {
      throw new Error('Invalid command arguments.');
    }
    values.set(key, value);
  }

  const email = values.get('--email');
  const role = values.get('--role');
  if (email === undefined || role === undefined || values.size !== 2) {
    throw new Error('Invalid command arguments.');
  }
  return { email, role };
}

export async function runProvisionAccount(
  arguments_: readonly string[],
  databaseUrl: string | undefined,
  dependencies: ProvisionAccountCommandDependencies = defaultDependencies,
): Promise<number> {
  let database: DatabaseService | undefined;
  let succeeded = false;
  try {
    const { email, role } = parseArguments(arguments_);
    if (databaseUrl === undefined || databaseUrl.length === 0) {
      throw new Error('Missing database configuration.');
    }
    const password = await dependencies.readPassword();
    database = dependencies.createDatabase(databaseUrl);
    await database.onModuleInit();
    const service = dependencies.createProvisioner(database);
    await service.execute({ email, password, role });
    succeeded = true;
  } catch {
    // Failures map to the generic command result below.
  } finally {
    try {
      await database?.onModuleDestroy();
    } catch {
      succeeded = false;
    }
  }

  if (succeeded) {
    dependencies.writeSuccess();
    return 0;
  }
  dependencies.writeFailure();
  return 1;
}

if (require.main === module) {
  void runProvisionAccount(
    process.argv.slice(2),
    process.env.DATABASE_URL,
  ).then((exitCode) => {
    process.exitCode = exitCode;
  });
}

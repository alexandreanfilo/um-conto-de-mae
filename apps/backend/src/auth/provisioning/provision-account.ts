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
): Promise<number> {
  let database: DatabaseService | undefined;
  try {
    const { email, role } = parseArguments(arguments_);
    if (databaseUrl === undefined || databaseUrl.length === 0) {
      throw new Error('Missing database configuration.');
    }
    const password = await readPassword(process.stdin, process.stdout);
    const adapter = new PrismaPg({ connectionString: databaseUrl });
    database = new DatabaseService(new PrismaClient({ adapter }));
    await database.onModuleInit();
    const service = new ProvisionAccountService(
      new PrismaAccountRepository(database),
      new Argon2PasswordHasher(),
    );
    await service.execute({ email, password, role });
    process.stdout.write('Account created.\n');
    return 0;
  } catch {
    process.stderr.write('Account provisioning failed.\n');
    return 1;
  } finally {
    await database?.onModuleDestroy();
  }
}

if (require.main === module) {
  void runProvisionAccount(
    process.argv.slice(2),
    process.env.DATABASE_URL,
  ).then((exitCode) => {
    process.exitCode = exitCode;
  });
}

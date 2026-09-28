import { PrismaPg } from '@prisma/adapter-pg';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import { FinalTrackImportService } from '../audio/import/final-track-import.service';
import { FfprobeFinalMedia } from '../audio/import/ffprobe-final-media';
import { PrismaFinalTrackRepository } from '../audio/import/prisma-final-track.repository';
import { PrismaAccountRepository } from '../auth/infrastructure/accounts/prisma-account-repository';
import { Argon2PasswordHasher } from '../auth/infrastructure/password/argon2-password-hasher';
import { readPassword } from '../auth/provisioning/password-input';
import { PrismaStarterCatalogRepository } from '../catalog/import/prisma-starter-catalog.repository';
import { StarterCatalogService } from '../catalog/import/starter-catalog.service';
import { DatabaseService } from '../database/database.service';
import { PrismaClient } from '../generated/prisma/client';
import { LocalAudioStorage } from '../storage/local-audio-storage';
import { NodeStorageFileSystem } from '../storage/node-storage-file-system';
import { StarterImportService } from './starter-import.service';
import { ManifestValidationError } from './starter-manifest';

export function parseStarterImportArguments(arguments_: readonly string[]): {
  email: string; manifestPath: string; developmentPreview: boolean;
} {
  if (arguments_[0] === '--') arguments_ = arguments_.slice(1);
  let email = '';
  let manifestPath = '';
  let developmentPreview = false;
  for (let index = 0; index < arguments_.length; index++) {
    const argument = arguments_[index];
    if (argument === '--email' && !email) email = arguments_[++index] ?? '';
    else if (argument === '--manifest' && !manifestPath) manifestPath = arguments_[++index] ?? '';
    else if (argument === '--development-preview' && !developmentPreview) developmentPreview = true;
    else throw new Error('Invalid import arguments.');
  }
  if (!email || !manifestPath) throw new Error('Invalid import arguments.');
  return { email, manifestPath: resolve(manifestPath), developmentPreview };
}

export async function runStarterImport(arguments_: readonly string[], environment: NodeJS.ProcessEnv = process.env): Promise<number> {
  let database: DatabaseService | undefined;
  try {
    const input = parseStarterImportArguments(arguments_);
    if (!environment.DATABASE_URL || !environment.STORAGE_LOCAL_PATH ||
      (input.developmentPreview && environment.NODE_ENV === 'production')) {
      throw new Error('Import configuration is invalid.');
    }
    const password = await readPassword(process.stdin, process.stdout);
    database = new DatabaseService(new PrismaClient({ adapter: new PrismaPg({ connectionString: environment.DATABASE_URL }) }));
    await database.onModuleInit();
    const account = await new PrismaAccountRepository(database).findByEmail(input.email);
    if (!account || account.role !== 'ADMIN' || !(await new Argon2PasswordHasher().verify(password, account.passwordHash))) {
      throw new Error('Import actor is invalid.');
    }
    const manifest = JSON.parse(await readFile(input.manifestPath, 'utf8')) as unknown;
    const storage = new LocalAudioStorage(new NodeStorageFileSystem(environment.STORAGE_LOCAL_PATH));
    const service = new StarterImportService(
      new StarterCatalogService(new PrismaStarterCatalogRepository(database)),
      new FinalTrackImportService(new PrismaFinalTrackRepository(database), storage, new FfprobeFinalMedia()),
    );
    const results = await service.run({ manifest, assetDirectory: dirname(input.manifestPath),
      actor: { id: account.id, email: account.email, role: account.role },
      developmentPreview: input.developmentPreview, now: new Date() });
    for (const result of results) process.stdout.write(`${result.importId}: ${result.status}\n`);
    return results.some((result) => result.status === 'FAILED') ? 1 : 0;
  } catch (error) {
    if (error instanceof ManifestValidationError) {
      process.stderr.write(`${error.importId}: FAILED\n`);
    } else {
      process.stderr.write('Starter import failed.\n');
    }
    return 1;
  } finally {
    await database?.onModuleDestroy();
  }
}

if (require.main === module) {
  void runStarterImport(process.argv.slice(2)).then((exitCode) => { process.exitCode = exitCode; });
}

import { isAbsolute } from 'node:path';

import type { AppConfig } from './app-config';

const DEFAULT_PORT = 3000;
const JWT_SECRET_PATTERN = /^[a-fA-F0-9]{64,}$/;

export class ConfigurationError extends Error {
  public constructor(public readonly invalidKeys: string[]) {
    super(`Invalid environment configuration: ${invalidKeys.join(', ')}.`);
    this.name = 'ConfigurationError';
  }
}

export function loadConfiguration(environment: NodeJS.ProcessEnv): AppConfig {
  const invalidKeys: string[] = [];
  const databaseUrl = validateDatabaseUrl(
    environment.DATABASE_URL,
    invalidKeys,
  );
  const storageLocalPath = validateStoragePath(
    environment.STORAGE_LOCAL_PATH,
    invalidKeys,
  );
  const jwtSecret = validateJwtSecret(environment.JWT_SECRET, invalidKeys);
  const corsOrigins = validateCorsOrigins(
    environment.CORS_ORIGINS,
    invalidKeys,
  );
  const port = validatePort(environment.PORT, invalidKeys);

  if (invalidKeys.length > 0) {
    throw new ConfigurationError(invalidKeys);
  }

  const elevenLabsApiKey = normalizeOptional(environment.ELEVENLABS_API_KEY);

  return {
    corsOrigins,
    databaseUrl,
    ...(elevenLabsApiKey === undefined ? {} : { elevenLabsApiKey }),
    jwtSecret,
    port,
    storageLocalPath,
  };
}

function validateDatabaseUrl(
  value: string | undefined,
  invalidKeys: string[],
): string {
  const normalized = value?.trim() ?? '';

  try {
    const url = new URL(normalized);
    if (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:') {
      throw new Error('Unsupported database protocol.');
    }
  } catch {
    invalidKeys.push('DATABASE_URL');
  }

  return normalized;
}

function validateStoragePath(
  value: string | undefined,
  invalidKeys: string[],
): string {
  const normalized = value?.trim() ?? '';
  if (!isAbsolute(normalized)) {
    invalidKeys.push('STORAGE_LOCAL_PATH');
  }
  return normalized;
}

function validateJwtSecret(
  value: string | undefined,
  invalidKeys: string[],
): string {
  const normalized = value?.trim() ?? '';
  if (!JWT_SECRET_PATTERN.test(normalized)) {
    invalidKeys.push('JWT_SECRET');
  }
  return normalized;
}

function validateCorsOrigins(
  value: string | undefined,
  invalidKeys: string[],
): string[] {
  const origins = (value ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const valid =
    origins.length > 0 &&
    origins.every((origin) => {
      try {
        const url = new URL(origin);
        return (
          (url.protocol === 'http:' || url.protocol === 'https:') &&
          url.origin === origin
        );
      } catch {
        return false;
      }
    });

  if (!valid) {
    invalidKeys.push('CORS_ORIGINS');
  }
  return origins;
}

function validatePort(
  value: string | undefined,
  invalidKeys: string[],
): number {
  if (value === undefined || value.trim() === '') {
    return DEFAULT_PORT;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    invalidKeys.push('PORT');
  }
  return port;
}

function normalizeOptional(value: string | undefined): string | undefined {
  const normalized = value?.trim();
  return normalized === '' ? undefined : normalized;
}

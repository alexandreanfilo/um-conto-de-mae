import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

import { PrismaClient } from '../generated/prisma/client';
import { DatabaseUnavailableError } from './database.error';

export interface DatabaseClient {
  $connect(): Promise<void>;
  $disconnect(): Promise<void>;
  $queryRawUnsafe<T>(query: string): Promise<T>;
}

export const DATABASE_CLIENT = Symbol('DATABASE_CLIENT');
export const DATABASE_PROBE_TIMEOUT_MS = 2_000;

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  public constructor(public readonly client: PrismaClient) {}

  public async onModuleInit(): Promise<void> {
    try {
      await this.client.$connect();
    } catch {
      throw new DatabaseUnavailableError();
    }
  }

  public async onModuleDestroy(): Promise<void> {
    await this.client.$disconnect();
  }

  public async probe(
    timeoutMs: number = DATABASE_PROBE_TIMEOUT_MS,
  ): Promise<void> {
    let timeout: NodeJS.Timeout | undefined;

    try {
      await Promise.race([
        this.client.$queryRawUnsafe('SELECT 1'),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(
            () => reject(new DatabaseUnavailableError()),
            timeoutMs,
          );
        }),
      ]);
    } catch {
      throw new DatabaseUnavailableError();
    } finally {
      if (timeout !== undefined) {
        clearTimeout(timeout);
      }
    }
  }
}

export type AdultRole = 'PARENT' | 'ADMIN';

export interface AdultAccount {
  id: string;
  email: string;
  passwordHash: string;
  role: AdultRole;
}

export interface CreateAdultAccount {
  email: string;
  passwordHash: string;
  role: AdultRole;
}

export interface AccountRepository {
  create(input: CreateAdultAccount): Promise<AdultAccount>;
  findByEmail(email: string): Promise<AdultAccount | null>;
  findById(id: string): Promise<AdultAccount | null>;
}

export const ACCOUNT_REPOSITORY = Symbol('ACCOUNT_REPOSITORY');

export class AccountAlreadyExistsError extends Error {
  public constructor() {
    super('An account with this email already exists.');
    this.name = 'AccountAlreadyExistsError';
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, passwordHash: string): Promise<boolean>;
}

export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');

export class PasswordHashingError extends Error {
  public constructor() {
    super('Password hashing failed.');
    this.name = 'PasswordHashingError';
  }
}

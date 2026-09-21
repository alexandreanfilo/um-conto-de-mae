import {
  argon2id,
  hash as hashWithArgon2,
  verify as verifyWithArgon2,
} from 'argon2';

import { PasswordHasher, PasswordHashingError } from './password-hasher';

export interface Argon2Operations {
  hash(password: string, options: { type: 0 | 1 | 2 }): Promise<string>;
  verify(passwordHash: string, password: string): Promise<boolean>;
}

const nodeArgon2: Argon2Operations = {
  hash: (password, options) => hashWithArgon2(password, options),
  verify: (passwordHash, password) => verifyWithArgon2(passwordHash, password),
};

export class Argon2PasswordHasher implements PasswordHasher {
  public constructor(private readonly argon2: Argon2Operations = nodeArgon2) {}

  public async hash(password: string): Promise<string> {
    try {
      return await this.argon2.hash(password, { type: argon2id });
    } catch {
      throw new PasswordHashingError();
    }
  }

  public async verify(
    password: string,
    passwordHash: string,
  ): Promise<boolean> {
    try {
      return await this.argon2.verify(passwordHash, password);
    } catch {
      return false;
    }
  }
}

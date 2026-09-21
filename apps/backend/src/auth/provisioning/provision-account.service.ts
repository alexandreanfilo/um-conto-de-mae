import {
  AccountRepository,
  AdultAccount,
  AdultRole,
  normalizeEmail,
} from '../infrastructure/accounts/account-repository';
import { PasswordHasher } from '../infrastructure/password/password-hasher';

export interface ProvisionAccountInput {
  email: string;
  password: string;
  role: string;
}

export class InvalidProvisioningInputError extends Error {
  public constructor() {
    super('Account provisioning input is invalid.');
    this.name = 'InvalidProvisioningInputError';
  }
}

function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isAdultRole(role: string): role is AdultRole {
  return role === 'PARENT' || role === 'ADMIN';
}

export class ProvisionAccountService {
  public constructor(
    private readonly accounts: AccountRepository,
    private readonly passwords: PasswordHasher,
  ) {}

  public async execute(input: ProvisionAccountInput): Promise<AdultAccount> {
    const email = normalizeEmail(input.email);
    if (
      !isValidEmail(email) ||
      input.password.length < 12 ||
      input.password.length > 128 ||
      !isAdultRole(input.role)
    ) {
      throw new InvalidProvisioningInputError();
    }

    const passwordHash = await this.passwords.hash(input.password);
    return this.accounts.create({ email, passwordHash, role: input.role });
  }
}

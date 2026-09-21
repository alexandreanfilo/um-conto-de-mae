import { DatabaseService } from '../../../database/database.service';
import {
  AccountAlreadyExistsError,
  AccountRepository,
  AdultAccount,
  CreateAdultAccount,
  normalizeEmail,
} from './account-repository';

const accountSelection = {
  id: true,
  email: true,
  passwordHash: true,
  role: true,
} as const;

function isUniqueConflict(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'P2002'
  );
}

export class PrismaAccountRepository implements AccountRepository {
  public constructor(private readonly database: DatabaseService) {}

  public async create(input: CreateAdultAccount): Promise<AdultAccount> {
    try {
      return await this.database.client.userProfile.create({
        data: {
          email: normalizeEmail(input.email),
          passwordHash: input.passwordHash,
          role: input.role,
        },
        select: accountSelection,
      });
    } catch (error) {
      if (isUniqueConflict(error)) {
        throw new AccountAlreadyExistsError();
      }

      throw error;
    }
  }

  public findByEmail(email: string): Promise<AdultAccount | null> {
    return this.database.client.userProfile.findUnique({
      where: { email: normalizeEmail(email) },
      select: accountSelection,
    });
  }

  public findById(id: string): Promise<AdultAccount | null> {
    return this.database.client.userProfile.findUnique({
      where: { id },
      select: accountSelection,
    });
  }
}

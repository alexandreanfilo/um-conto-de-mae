import { AdultRole } from './infrastructure/accounts/account-repository';

export interface AuthenticatedActor {
  id: string;
  email: string;
  role: AdultRole;
}

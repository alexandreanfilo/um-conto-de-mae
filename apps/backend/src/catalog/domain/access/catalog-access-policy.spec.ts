import { AuthenticatedActor } from '../../../auth/authenticated-actor';
import {
  assertAdmin,
  assertOwnerOrAdmin,
  ForbiddenAccessError,
} from './catalog-access-policy';

const parent: AuthenticatedActor = {
  id: 'parent-account',
  email: 'parent@example.com',
  role: 'PARENT',
};
const admin: AuthenticatedActor = {
  id: 'admin-account',
  email: 'admin@example.com',
  role: 'ADMIN',
};

describe('Catalog access policy', () => {
  it('allows a parent to access its own resource', () => {
    expect(() => assertOwnerOrAdmin(parent, parent.id)).not.toThrow();
  });

  it('rejects a parent accessing another owner resource', () => {
    expect(() => assertOwnerOrAdmin(parent, 'another-owner')).toThrow(
      new ForbiddenAccessError(),
    );
  });

  it('rejects a parent requesting an administrator-only operation', () => {
    expect(() => assertAdmin(parent)).toThrow(new ForbiddenAccessError());
  });

  it('allows an administrator to access another owner resource', () => {
    expect(() => assertOwnerOrAdmin(admin, 'another-owner')).not.toThrow();
  });

  it('allows an administrator to perform an administrator-only operation', () => {
    expect(() => assertAdmin(admin)).not.toThrow();
  });
});

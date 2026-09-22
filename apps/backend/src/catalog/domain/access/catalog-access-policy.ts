import { AuthenticatedActor } from '../../../auth/authenticated-actor';

export class ForbiddenAccessError extends Error {
  public readonly code = 'FORBIDDEN';

  public constructor() {
    super('The actor is not allowed to perform this operation.');
    this.name = 'ForbiddenAccessError';
  }
}

export function assertOwnerOrAdmin(
  actor: AuthenticatedActor,
  ownerId: string,
): void {
  if (actor.role !== 'ADMIN' && actor.id !== ownerId) {
    throw new ForbiddenAccessError();
  }
}

export function assertAdmin(actor: AuthenticatedActor): void {
  if (actor.role !== 'ADMIN') {
    throw new ForbiddenAccessError();
  }
}

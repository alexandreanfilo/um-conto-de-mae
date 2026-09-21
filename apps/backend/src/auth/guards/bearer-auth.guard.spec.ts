import { ExecutionContext } from '@nestjs/common';

import { AuthenticatedActorService } from './authenticated-actor.service';
import { AuthenticatedRequest, BearerAuthGuard } from './bearer-auth.guard';

describe('BearerAuthGuard', () => {
  it('attaches the resolved actor to the request and allows activation', async () => {
    const actor = {
      id: '7e59319e-e222-40f3-9241-c2080a3dd192',
      email: 'parent@example.com',
      role: 'PARENT' as const,
    };
    const actors = {
      resolve: jest.fn().mockResolvedValue(actor),
    } as unknown as AuthenticatedActorService;
    const request = {
      headers: { authorization: 'Bearer valid-token' },
    } as AuthenticatedRequest;
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as ExecutionContext;
    const guard = new BearerAuthGuard(actors);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(actors.resolve).toHaveBeenCalledWith('Bearer valid-token');
    expect(request.actor).toEqual(actor);
  });
});

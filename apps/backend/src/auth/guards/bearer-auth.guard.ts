import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';

import { AuthenticatedActor } from '../authenticated-actor';
import { AuthenticatedActorService } from './authenticated-actor.service';

export interface AuthenticatedRequest extends Request {
  actor?: AuthenticatedActor;
}

@Injectable()
export class BearerAuthGuard implements CanActivate {
  public constructor(private readonly actors: AuthenticatedActorService) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.actor = await this.actors.resolve(request.headers.authorization);
    return true;
  }
}

import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import type { PublicProfile } from '@story/contracts';

import {
  AuthenticatedRequest,
  BearerAuthGuard,
} from '../guards/bearer-auth.guard';

@Controller('auth')
@UseGuards(BearerAuthGuard)
export class ProfileController {
  @Get('me')
  public current(@Req() request: AuthenticatedRequest): PublicProfile {
    const actor = request.actor;
    if (actor === undefined) {
      throw new Error('Authenticated actor is missing.');
    }
    return { id: actor.id, email: actor.email, role: actor.role };
  }
}

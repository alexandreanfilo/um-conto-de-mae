import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import type { LoginResponse } from '@story/contracts';
import type { Request } from 'express';

import { LoginRateLimiter } from './login-rate-limiter';
import { parseLoginRequest } from './login-request';
import { LoginService } from './login.service';

@Controller('auth')
export class LoginController {
  public constructor(
    private readonly login: LoginService,
    private readonly rateLimiter: LoginRateLimiter,
  ) {}

  @Post('login')
  @HttpCode(200)
  public authenticate(
    @Body() body: unknown,
    @Req() request: Request,
  ): Promise<LoginResponse> {
    this.rateLimiter.consume(
      request.ip ?? request.socket.remoteAddress ?? 'unknown',
    );
    const input = parseLoginRequest(body);
    return this.login.execute(input.email, input.password);
  }
}

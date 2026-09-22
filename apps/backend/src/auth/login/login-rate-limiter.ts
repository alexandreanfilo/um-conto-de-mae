import { Inject, Injectable } from '@nestjs/common';

import { ApiError } from '../../bootstrap/api-error';

export interface RateLimitClock {
  now(): number;
}

interface AttemptWindow {
  count: number;
  startedAt: number;
}

export const LOGIN_ATTEMPT_LIMIT = 10;
export const LOGIN_WINDOW_MS = 60_000;
export const LOGIN_RATE_LIMIT_CLOCK = Symbol('LOGIN_RATE_LIMIT_CLOCK');
export const SYSTEM_RATE_LIMIT_CLOCK: RateLimitClock = {
  now: () => Date.now(),
};

@Injectable()
export class LoginRateLimiter {
  private readonly attempts = new Map<string, AttemptWindow>();

  public constructor(
    @Inject(LOGIN_RATE_LIMIT_CLOCK) private readonly clock: RateLimitClock,
  ) {}

  public consume(clientIp: string): void {
    const now = this.clock.now();
    const current = this.attempts.get(clientIp);
    if (current === undefined || now - current.startedAt >= LOGIN_WINDOW_MS) {
      this.attempts.set(clientIp, { count: 1, startedAt: now });
      return;
    }
    if (current.count >= LOGIN_ATTEMPT_LIMIT) {
      throw new ApiError(429, 'RATE_LIMITED', 'Too many login attempts.');
    }
    current.count += 1;
  }
}

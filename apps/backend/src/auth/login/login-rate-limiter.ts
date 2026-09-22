import { Injectable } from '@nestjs/common';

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

@Injectable()
export class LoginRateLimiter {
  private readonly attempts = new Map<string, AttemptWindow>();

  public constructor(
    private readonly clock: RateLimitClock = { now: () => Date.now() },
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

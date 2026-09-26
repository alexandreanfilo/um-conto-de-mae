import { ApiError } from '../../bootstrap/api-error';
import { LoginRateLimiter } from './login-rate-limiter';

describe('LoginRateLimiter', () => {
  it('accepts ten attempts and rejects the eleventh for one client', () => {
    let now = 1_000;
    const limiter = new LoginRateLimiter({ now: () => now });

    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect(() => limiter.consume('127.0.0.1')).not.toThrow();
    }
    expect(() => limiter.consume('127.0.0.1')).toThrow(
      new ApiError(429, 'RATE_LIMITED', 'Too many login attempts.'),
    );
    now += 1;
  });

  it('tracks different client addresses independently', () => {
    const limiter = new LoginRateLimiter({ now: () => 1_000 });
    for (let attempt = 0; attempt < 10; attempt += 1) {
      limiter.consume('127.0.0.1');
    }

    expect(() => limiter.consume('127.0.0.2')).not.toThrow();
  });

  it('resets the window after sixty seconds', () => {
    let now = 1_000;
    const limiter = new LoginRateLimiter({ now: () => now });
    for (let attempt = 0; attempt < 10; attempt += 1) {
      limiter.consume('127.0.0.1');
    }
    now += 59_999;

    expect(() => limiter.consume('127.0.0.1')).toThrow(
      new ApiError(429, 'RATE_LIMITED', 'Too many login attempts.'),
    );
    now += 1;

    expect(() => limiter.consume('127.0.0.1')).not.toThrow();
  });
});

import { decode, sign } from 'jsonwebtoken';

import { InvalidAccessTokenError } from '../src/auth/infrastructure/tokens/access-token';
import {
  ACCESS_TOKEN_AUDIENCE,
  ACCESS_TOKEN_EXPIRES_IN_SECONDS,
  ACCESS_TOKEN_ISSUER,
  Clock,
  JwtAccessTokenAdapter,
} from '../src/auth/infrastructure/tokens/jwt-access-token';

const secretHex = 'ab'.repeat(32);
const otherSecret = Buffer.from('cd'.repeat(32), 'hex');
const issuedAt = new Date('2026-09-21T12:00:00.000Z');
const accountId = '7e59319e-e222-40f3-9241-c2080a3dd192';

class MutableClock implements Clock {
  public constructor(private current: Date) {}

  public now(): Date {
    return this.current;
  }

  public set(date: Date): void {
    this.current = date;
  }
}

describe('JWT access tokens', () => {
  let clock: MutableClock;
  let adapter: JwtAccessTokenAdapter;

  beforeEach(() => {
    clock = new MutableClock(issuedAt);
    adapter = new JwtAccessTokenAdapter(secretHex, clock);
  });

  it('issues exact claims and verifies the signed account identifier', () => {
    const token = adapter.issue(accountId);
    const payload = decode(token, { json: true });

    expect(payload).toMatchObject({
      aud: ACCESS_TOKEN_AUDIENCE,
      exp:
        Math.floor(issuedAt.getTime() / 1_000) +
        ACCESS_TOKEN_EXPIRES_IN_SECONDS,
      iat: Math.floor(issuedAt.getTime() / 1_000),
      iss: ACCESS_TOKEN_ISSUER,
      sub: accountId,
    });
    expect(adapter.verify(token)).toEqual({ accountId });
  });

  it('accepts the token before expiry and rejects it at the expiry boundary', () => {
    const token = adapter.issue(accountId);
    clock.set(new Date(issuedAt.getTime() + 3_599_000));
    expect(adapter.verify(token)).toEqual({ accountId });

    clock.set(new Date(issuedAt.getTime() + 3_600_000));
    expect(() => adapter.verify(token)).toThrow(new InvalidAccessTokenError());
  });

  it('rejects malformed and incorrectly signed tokens', () => {
    expect(() => adapter.verify('not-a-jwt')).toThrow(
      new InvalidAccessTokenError(),
    );
    const wrongKeyToken = sign({}, otherSecret, {
      algorithm: 'HS256',
      audience: ACCESS_TOKEN_AUDIENCE,
      expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
      issuer: ACCESS_TOKEN_ISSUER,
      subject: accountId,
    });
    expect(() => adapter.verify(wrongKeyToken)).toThrow(
      new InvalidAccessTokenError(),
    );
  });

  it('rejects wrong algorithms, issuers, and audiences', () => {
    const signingKey = Buffer.from(secretHex, 'hex');
    const options = {
      audience: ACCESS_TOKEN_AUDIENCE,
      expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
      issuer: ACCESS_TOKEN_ISSUER,
      subject: accountId,
    } as const;
    const wrongAlgorithm = sign({}, signingKey, {
      ...options,
      algorithm: 'HS384',
    });
    const wrongIssuer = sign({}, signingKey, {
      ...options,
      algorithm: 'HS256',
      issuer: 'other-api',
    });
    const wrongAudience = sign({}, signingKey, {
      ...options,
      algorithm: 'HS256',
      audience: 'other-client',
    });

    expect(() => adapter.verify(wrongAlgorithm)).toThrow(
      new InvalidAccessTokenError(),
    );
    expect(() => adapter.verify(wrongIssuer)).toThrow(
      new InvalidAccessTokenError(),
    );
    expect(() => adapter.verify(wrongAudience)).toThrow(
      new InvalidAccessTokenError(),
    );
  });
});

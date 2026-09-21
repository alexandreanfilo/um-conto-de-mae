import { JwtPayload } from 'jsonwebtoken';

import {
  AccessTokenIssuingError,
  InvalidAccessTokenError,
} from './access-token';
import {
  ACCESS_TOKEN_AUDIENCE,
  ACCESS_TOKEN_EXPIRES_IN_SECONDS,
  ACCESS_TOKEN_ISSUER,
  Clock,
  JwtAccessTokenAdapter,
  JwtOperations,
} from './jwt-access-token';

const secretHex = 'ab'.repeat(32);
const now = new Date('2026-09-21T12:00:00.000Z');
const nowSeconds = Math.floor(now.getTime() / 1_000);

function createDependencies() {
  const clock: Clock = { now: jest.fn(() => now) };
  const jwt: jest.Mocked<JwtOperations> = {
    sign: jest.fn().mockReturnValue('signed-token'),
    verify: jest.fn().mockReturnValue({ sub: 'account-id' }),
  };
  const adapter = new JwtAccessTokenAdapter(secretHex, clock, jwt);
  return { adapter, clock, jwt };
}

describe('JwtAccessTokenAdapter', () => {
  it('issues an HS256 token with fixed claims and a 3600-second lifetime', () => {
    const { adapter, jwt } = createDependencies();

    expect(adapter.issue('account-id')).toBe('signed-token');
    expect(jwt.sign).toHaveBeenCalledWith(
      { iat: nowSeconds },
      Buffer.from(secretHex, 'hex'),
      {
        algorithm: 'HS256',
        audience: ACCESS_TOKEN_AUDIENCE,
        expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
        issuer: ACCESS_TOKEN_ISSUER,
        subject: 'account-id',
      },
    );
  });

  it('maps signing failures to a stable domain error', () => {
    const { adapter, jwt } = createDependencies();
    jwt.sign.mockImplementation(() => {
      throw new Error('signing failed');
    });

    expect(() => adapter.issue('account-id')).toThrow(
      new AccessTokenIssuingError(),
    );
  });

  it('verifies with the exact algorithm, issuer, audience, key, and clock', () => {
    const { adapter, jwt } = createDependencies();

    expect(adapter.verify('signed-token')).toEqual({ accountId: 'account-id' });
    expect(jwt.verify).toHaveBeenCalledWith(
      'signed-token',
      Buffer.from(secretHex, 'hex'),
      {
        algorithms: ['HS256'],
        audience: ACCESS_TOKEN_AUDIENCE,
        clockTimestamp: nowSeconds,
        issuer: ACCESS_TOKEN_ISSUER,
      },
    );
  });

  it('rejects dependency verification failures', () => {
    const { adapter, jwt } = createDependencies();
    jwt.verify.mockImplementation(() => {
      throw new Error('invalid signature');
    });

    expect(() => adapter.verify('invalid-token')).toThrow(
      new InvalidAccessTokenError(),
    );
  });

  it.each([
    ['a string payload', 'payload'],
    ['a missing subject', {}],
    ['an empty subject', { sub: '' }],
  ])('rejects %s', (_case, payload) => {
    const { adapter, jwt } = createDependencies();
    jwt.verify.mockReturnValue(payload as string | JwtPayload);

    expect(() => adapter.verify('signed-token')).toThrow(
      new InvalidAccessTokenError(),
    );
  });
});

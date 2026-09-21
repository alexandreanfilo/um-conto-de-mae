import {
  JwtPayload,
  SignOptions,
  VerifyOptions,
  sign as signJwt,
  verify as verifyJwt,
} from 'jsonwebtoken';

import {
  AccessTokenIssuer,
  AccessTokenIssuingError,
  AccessTokenVerifier,
  AuthenticatedToken,
  InvalidAccessTokenError,
} from './access-token';

export const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 3_600;
export const ACCESS_TOKEN_ISSUER = 'story-api';
export const ACCESS_TOKEN_AUDIENCE = 'story-client';

export interface Clock {
  now(): Date;
}

export interface JwtOperations {
  sign(payload: object, secret: Buffer, options: SignOptions): string;
  verify(
    token: string,
    secret: Buffer,
    options: VerifyOptions,
  ): string | JwtPayload;
}

const systemClock: Clock = { now: () => new Date() };
const jsonWebToken: JwtOperations = {
  sign: (payload, secret, options) => signJwt(payload, secret, options),
  verify: (token, secret, options) => verifyJwt(token, secret, options),
};

export class JwtAccessTokenAdapter
  implements AccessTokenIssuer, AccessTokenVerifier
{
  private readonly secret: Buffer;

  public constructor(
    secretHex: string,
    private readonly clock: Clock = systemClock,
    private readonly jwt: JwtOperations = jsonWebToken,
  ) {
    this.secret = Buffer.from(secretHex, 'hex');
  }

  public issue(accountId: string): string {
    try {
      return this.jwt.sign({ iat: this.currentTimeSeconds() }, this.secret, {
        algorithm: 'HS256',
        audience: ACCESS_TOKEN_AUDIENCE,
        expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
        issuer: ACCESS_TOKEN_ISSUER,
        subject: accountId,
      });
    } catch {
      throw new AccessTokenIssuingError();
    }
  }

  public verify(token: string): AuthenticatedToken {
    try {
      const payload = this.jwt.verify(token, this.secret, {
        algorithms: ['HS256'],
        audience: ACCESS_TOKEN_AUDIENCE,
        clockTimestamp: this.currentTimeSeconds(),
        issuer: ACCESS_TOKEN_ISSUER,
      });
      if (
        typeof payload === 'string' ||
        typeof payload.sub !== 'string' ||
        payload.sub.length === 0
      ) {
        throw new InvalidAccessTokenError();
      }
      return { accountId: payload.sub };
    } catch {
      throw new InvalidAccessTokenError();
    }
  }

  private currentTimeSeconds(): number {
    return Math.floor(this.clock.now().getTime() / 1_000);
  }
}

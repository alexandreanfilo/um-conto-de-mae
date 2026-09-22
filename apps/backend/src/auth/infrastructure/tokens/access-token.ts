export interface AuthenticatedToken {
  accountId: string;
}

export interface AccessTokenIssuer {
  issue(accountId: string): string;
}

export interface AccessTokenVerifier {
  verify(token: string): AuthenticatedToken;
}

export const ACCESS_TOKEN_ISSUER = Symbol('ACCESS_TOKEN_ISSUER');
export const ACCESS_TOKEN_VERIFIER = Symbol('ACCESS_TOKEN_VERIFIER');

export class AccessTokenIssuingError extends Error {
  public constructor() {
    super('Access token issuing failed.');
    this.name = 'AccessTokenIssuingError';
  }
}

export class InvalidAccessTokenError extends Error {
  public constructor() {
    super('Access token is invalid.');
    this.name = 'InvalidAccessTokenError';
  }
}

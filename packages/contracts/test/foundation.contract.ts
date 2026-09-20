import type {
  ApiErrorResponse,
  HealthResponse,
  LoginRequest,
  LoginResponse,
  PublicProfile,
} from '../src';

export const loginRequest: LoginRequest = {
  email: 'parent@example.test',
  password: 'long-enough-password',
};

export const loginResponse: LoginResponse = {
  accessToken: 'access-token',
  expiresIn: 3600,
  tokenType: 'Bearer',
};

export const publicProfile: PublicProfile = {
  email: 'parent@example.test',
  id: 'profile-id',
  role: 'PARENT',
};

export const healthResponse: HealthResponse = { status: 'ok' };

export const errorResponse: ApiErrorResponse = {
  code: 'VALIDATION_ERROR',
  message: 'Request data is invalid.',
};

export const invalidPublicProfile: PublicProfile = {
  email: 'parent@example.test',
  id: 'profile-id',
  // @ts-expect-error Public profiles must never expose password hashes.
  passwordHash: 'not-public',
  role: 'PARENT',
};

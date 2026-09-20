export type UserRole = 'PARENT' | 'ADMIN';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: 3600;
  tokenType: 'Bearer';
}

export interface PublicProfile {
  email: string;
  id: string;
  role: UserRole;
}

export interface HealthResponse {
  status: 'ok';
}

export const FOUNDATION_ERROR_CODES = [
  'FORBIDDEN',
  'INTERNAL_ERROR',
  'INVALID_CREDENTIALS',
  'PAYLOAD_TOO_LARGE',
  'RATE_LIMITED',
  'SERVICE_UNAVAILABLE',
  'STORAGE_NOT_FOUND',
  'UNAUTHORIZED',
  'VALIDATION_ERROR',
] as const;

export type FoundationErrorCode = (typeof FOUNDATION_ERROR_CODES)[number];

export interface ApiErrorResponse {
  code: FoundationErrorCode;
  message: string;
}

import { ApiError } from '../../bootstrap/api-error';
import { normalizeEmail } from '../infrastructure/accounts/account-repository';

export interface ValidatedLoginRequest {
  email: string;
  password: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseLoginRequest(body: unknown): ValidatedLoginRequest {
  if (
    !isRecord(body) ||
    Object.keys(body).sort().join(',') !== 'email,password'
  ) {
    throw validationError();
  }

  const { email, password } = body;
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw validationError();
  }

  const normalizedEmail = normalizeEmail(email);
  if (
    normalizedEmail.length === 0 ||
    normalizedEmail.length > 254 ||
    !EMAIL_PATTERN.test(normalizedEmail) ||
    password.length < 12 ||
    password.length > 128
  ) {
    throw validationError();
  }

  return { email: normalizedEmail, password };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validationError(): ApiError {
  return new ApiError(400, 'VALIDATION_ERROR', 'Request body is invalid.');
}

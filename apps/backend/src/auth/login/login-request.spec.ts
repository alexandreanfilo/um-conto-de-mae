import { ApiError } from '../../bootstrap/api-error';
import { parseLoginRequest } from './login-request';

describe('parseLoginRequest', () => {
  it('normalizes a valid email without changing the password', () => {
    expect(
      parseLoginRequest({
        email: ' Parent@Example.COM ',
        password: ' valid-password ',
      }),
    ).toEqual({
      email: 'parent@example.com',
      password: ' valid-password ',
    });
  });

  it.each([
    undefined,
    [],
    { email: 'parent@example.com' },
    { email: 'parent@example.com', password: 'valid-password', role: 'ADMIN' },
    { email: 1, password: 'valid-password' },
    { email: 'invalid', password: 'valid-password' },
    { email: 'parent@example.com', password: 'a'.repeat(11) },
    { email: 'parent@example.com', password: 'a'.repeat(129) },
  ])('rejects a body outside the DTO contract', (body) => {
    expect(() => parseLoginRequest(body)).toThrow(
      new ApiError(400, 'VALIDATION_ERROR', 'Request body is invalid.'),
    );
  });

  it.each(['a'.repeat(12), 'a'.repeat(128)])(
    'accepts a password at an exact boundary',
    (password) => {
      expect(
        parseLoginRequest({ email: 'parent@example.com', password }),
      ).toEqual({ email: 'parent@example.com', password });
    },
  );
});

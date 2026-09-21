import { argon2id } from 'argon2';

import {
  Argon2Operations,
  Argon2PasswordHasher,
} from './argon2-password-hasher';
import { PasswordHashingError } from './password-hasher';

describe('Argon2PasswordHasher', () => {
  const createArgon2 = (): jest.Mocked<Argon2Operations> => ({
    hash: jest.fn(),
    verify: jest.fn(),
  });

  it('hashes with Argon2id and returns the generated digest', async () => {
    const argon2 = createArgon2();
    argon2.hash.mockResolvedValue('$argon2id$generated');
    const hasher = new Argon2PasswordHasher(argon2);

    await expect(hasher.hash('valid-password')).resolves.toBe(
      '$argon2id$generated',
    );
    expect(argon2.hash).toHaveBeenCalledWith('valid-password', {
      type: argon2id,
    });
  });

  it('maps hashing dependency failures to a stable domain error', async () => {
    const argon2 = createArgon2();
    argon2.hash.mockRejectedValue(new Error('native failure'));
    const hasher = new Argon2PasswordHasher(argon2);

    await expect(hasher.hash('valid-password')).rejects.toEqual(
      new PasswordHashingError(),
    );
  });

  it('returns the verification result for a valid digest', async () => {
    const argon2 = createArgon2();
    argon2.verify.mockResolvedValue(true);
    const hasher = new Argon2PasswordHasher(argon2);

    await expect(
      hasher.verify('valid-password', '$argon2id$stored'),
    ).resolves.toBe(true);
    expect(argon2.verify).toHaveBeenCalledWith(
      '$argon2id$stored',
      'valid-password',
    );
  });

  it('returns false when verification rejects a malformed digest', async () => {
    const argon2 = createArgon2();
    argon2.verify.mockRejectedValue(new Error('malformed digest'));
    const hasher = new Argon2PasswordHasher(argon2);

    await expect(
      hasher.verify('valid-password', 'not-an-argon2-digest'),
    ).resolves.toBe(false);
  });
});

import { Argon2PasswordHasher } from '../src/auth/infrastructure/password/argon2-password-hasher';

describe('Argon2 password hashing', () => {
  const hasher = new Argon2PasswordHasher();
  const password = 'a-secure-local-password';

  it('creates different salted Argon2id hashes for the same password', async () => {
    const firstHash = await hasher.hash(password);
    const secondHash = await hasher.hash(password);

    expect(firstHash).toMatch(/^\$argon2id\$/);
    expect(secondHash).toMatch(/^\$argon2id\$/);
    expect(firstHash).not.toBe(secondHash);
  });

  it('verifies the original password and rejects a different password', async () => {
    const passwordHash = await hasher.hash(password);

    await expect(hasher.verify(password, passwordHash)).resolves.toBe(true);
    await expect(
      hasher.verify('a-different-password', passwordHash),
    ).resolves.toBe(false);
  });

  it('rejects malformed hashes without exposing a dependency error', async () => {
    await expect(hasher.verify(password, 'not-an-argon2-digest')).resolves.toBe(
      false,
    );
  });
});

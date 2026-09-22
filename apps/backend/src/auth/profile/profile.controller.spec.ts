import { AuthenticatedRequest } from '../guards/bearer-auth.guard';
import { ProfileController } from './profile.controller';

describe('ProfileController', () => {
  it.each(['PARENT', 'ADMIN'] as const)(
    'returns only the public fields for a %s actor',
    (role) => {
      const request = {
        actor: {
          id: '7e59319e-e222-40f3-9241-c2080a3dd192',
          email: 'parent@example.com',
          role,
          passwordHash: '$argon2id$secret',
        },
      } as unknown as AuthenticatedRequest;

      const result = new ProfileController().current(request);

      expect(result).toEqual({
        id: '7e59319e-e222-40f3-9241-c2080a3dd192',
        email: 'parent@example.com',
        role,
      });
      expect(result).not.toHaveProperty('passwordHash');
    },
  );

  it('fails closed when invoked without the guard-provided actor', () => {
    expect(() =>
      new ProfileController().current({} as AuthenticatedRequest),
    ).toThrow('Authenticated actor is missing.');
  });
});

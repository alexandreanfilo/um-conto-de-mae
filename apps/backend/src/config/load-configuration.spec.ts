import { ConfigurationError, loadConfiguration } from './load-configuration';

function validEnvironment(): NodeJS.ProcessEnv {
  return {
    CORS_ORIGINS: 'http://localhost:8081, https://story.test',
    DATABASE_URL: 'postgresql://story:password@database:5432/story',
    JWT_SECRET: 'a'.repeat(64),
    STORAGE_LOCAL_PATH: '/var/lib/story/audio',
  };
}

describe('loadConfiguration', () => {
  it('returns typed settings with the default port and no provider key', () => {
    const result = loadConfiguration(validEnvironment());

    expect(result).toEqual({
      corsOrigins: ['http://localhost:8081', 'https://story.test'],
      databaseUrl: 'postgresql://story:password@database:5432/story',
      jwtSecret: 'a'.repeat(64),
      port: 3000,
      storageLocalPath: '/var/lib/story/audio',
    });
    expect(result).not.toHaveProperty('elevenLabsApiKey');
  });

  it('normalizes an optional provider key without exposing it elsewhere', () => {
    const result = loadConfiguration({
      ...validEnvironment(),
      ELEVENLABS_API_KEY: '  provider-secret  ',
    });

    expect(result.elevenLabsApiKey).toBe('provider-secret');
  });

  it('reports every missing required key without including a value', () => {
    expect(() => loadConfiguration({})).toThrow(
      new ConfigurationError([
        'DATABASE_URL',
        'STORAGE_LOCAL_PATH',
        'JWT_SECRET',
        'CORS_ORIGINS',
      ]),
    );
  });

  it('rejects a database URL with a non-PostgreSQL protocol', () => {
    expect(() =>
      loadConfiguration({
        ...validEnvironment(),
        DATABASE_URL: 'https://database.test/story',
      }),
    ).toThrow('Invalid environment configuration: DATABASE_URL.');
  });

  it('rejects a relative local storage path', () => {
    expect(() =>
      loadConfiguration({
        ...validEnvironment(),
        STORAGE_LOCAL_PATH: '../audio',
      }),
    ).toThrow('Invalid environment configuration: STORAGE_LOCAL_PATH.');
  });

  it('rejects a JWT secret shorter than 64 hexadecimal characters', () => {
    expect(() =>
      loadConfiguration({ ...validEnvironment(), JWT_SECRET: 'abc123' }),
    ).toThrow('Invalid environment configuration: JWT_SECRET.');
  });

  it('rejects a non-hexadecimal JWT secret at the length boundary', () => {
    expect(() =>
      loadConfiguration({ ...validEnvironment(), JWT_SECRET: 'z'.repeat(64) }),
    ).toThrow('Invalid environment configuration: JWT_SECRET.');
  });

  it.each(['0', '65536', '1.5', 'not-a-number'])(
    'rejects the invalid port %s',
    (port) => {
      expect(() =>
        loadConfiguration({ ...validEnvironment(), PORT: port }),
      ).toThrow('Invalid environment configuration: PORT.');
    },
  );

  it('accepts both inclusive port boundaries', () => {
    const first = loadConfiguration({ ...validEnvironment(), PORT: '1' });
    const last = loadConfiguration({ ...validEnvironment(), PORT: '65535' });

    expect(first.port).toBe(1);
    expect(last.port).toBe(65_535);
  });

  it('rejects empty, wildcard, and path-bearing CORS origins', () => {
    for (const corsOrigins of ['', '*', 'https://story.test/path']) {
      expect(() =>
        loadConfiguration({
          ...validEnvironment(),
          CORS_ORIGINS: corsOrigins,
        }),
      ).toThrow('Invalid environment configuration: CORS_ORIGINS.');
    }
  });
});

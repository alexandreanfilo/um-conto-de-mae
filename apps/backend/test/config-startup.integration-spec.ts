import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const mainPath = resolve(__dirname, '../dist/main.js');

function runBackend(environment: NodeJS.ProcessEnv) {
  return spawnSync(process.execPath, [mainPath], {
    encoding: 'utf8',
    env: environment,
    timeout: 5_000,
  });
}

describe('configuration startup boundary', () => {
  it('exits with code 1 before listening when required values are absent', () => {
    const result = runBackend({ NODE_ENV: 'test' });

    expect(result.status).toBe(1);
    expect(result.signal).toBeNull();
    expect(`${result.stdout}${result.stderr}`).toContain(
      'Invalid environment configuration: DATABASE_URL, STORAGE_LOCAL_PATH, JWT_SECRET, CORS_ORIGINS.',
    );
  });

  it('exits with code 1 and does not print invalid configuration values', () => {
    const result = runBackend({
      CORS_ORIGINS: 'http://localhost:8081',
      DATABASE_URL: 'visible-invalid-database-value',
      JWT_SECRET: 'visible-invalid-jwt-value',
      NODE_ENV: 'test',
      STORAGE_LOCAL_PATH: 'visible-relative-storage-value',
    });
    const output = `${result.stdout}${result.stderr}`;

    expect(result.status).toBe(1);
    expect(output).toContain(
      'Invalid environment configuration: DATABASE_URL, STORAGE_LOCAL_PATH, JWT_SECRET.',
    );
    expect(output).not.toContain('visible-invalid-database-value');
    expect(output).not.toContain('visible-invalid-jwt-value');
    expect(output).not.toContain('visible-relative-storage-value');
  });
});

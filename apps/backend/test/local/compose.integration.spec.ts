import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const repositoryRoot = resolve(__dirname, '../../../..');
const projectName = `story_phase2_${process.pid}`;
const composeFile = resolve(repositoryRoot, 'docker-compose.yml');
const baseEnvironment = {
  ...process.env,
  API_PORT: '0',
  JWT_SECRET: 'ab'.repeat(32),
  POSTGRES_PASSWORD: 'isolated_test_password',
};

function compose(
  arguments_: string[],
  environment: NodeJS.ProcessEnv = baseEnvironment,
): string {
  return execFileSync(
    'docker',
    [
      'compose',
      '--project-name',
      projectName,
      '--file',
      composeFile,
      ...arguments_,
    ],
    {
      cwd: repositoryRoot,
      encoding: 'utf8',
      env: environment,
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  ).trim();
}

function composeFailure(
  arguments_: string[],
  environment: NodeJS.ProcessEnv,
): ReturnType<typeof spawnSync> {
  return spawnSync(
    'docker',
    [
      'compose',
      '--project-name',
      projectName,
      '--file',
      composeFile,
      ...arguments_,
    ],
    {
      cwd: repositoryRoot,
      encoding: 'utf8',
      env: environment,
      timeout: 60_000,
    },
  );
}

function removeTestProject(deleteVolumes: boolean): void {
  const arguments_ = ['down', '--remove-orphans', '--timeout', '1'];
  if (deleteVolumes) {
    arguments_.push('--volumes');
  }
  spawnSync(
    'docker',
    [
      'compose',
      '--project-name',
      projectName,
      '--file',
      composeFile,
      ...arguments_,
    ],
    {
      cwd: repositoryRoot,
      encoding: 'utf8',
      env: baseEnvironment,
      timeout: 60_000,
    },
  );
}

describe('local Compose runtime', () => {
  beforeEach(() => {
    removeTestProject(true);
  });

  afterEach(() => {
    removeTestProject(true);
  });

  it('renders valid configuration and starts after a successful migration', () => {
    expect(() => compose(['config', '--quiet'])).not.toThrow();

    compose(['up', '--detach', '--build', '--wait', 'api']);

    expect(compose(['ps', '--status', 'running', '--services', 'api'])).toBe(
      'api',
    );
    expect(
      compose(['ps', '--status', 'running', '--services', 'postgres']),
    ).toBe('postgres');
    expect(
      execFileSync(
        'docker',
        [
          'inspect',
          '--format',
          '{{.State.Status}} {{.State.ExitCode}}',
          `${projectName}-migrate-1`,
        ],
        { encoding: 'utf8' },
      ).trim(),
    ).toBe('exited 0');
  });

  it('does not start the API while PostgreSQL is unhealthy', () => {
    const result = composeFailure(['up', '--detach', 'api'], {
      ...baseEnvironment,
      POSTGRES_HEALTHCHECK_TEST: 'exit 1',
    });

    expect(result.status).not.toBe(0);
    expect(compose(['ps', '--status', 'running', '--services', 'api'])).toBe(
      '',
    );
  });

  it('does not start the API when migration fails', () => {
    const result = composeFailure(['up', '--detach', 'api'], {
      ...baseEnvironment,
      MIGRATION_COMMAND: 'exit 17',
    });

    expect(result.status).not.toBe(0);
    expect(compose(['ps', '--status', 'running', '--services', 'api'])).toBe(
      '',
    );
    expect(
      execFileSync(
        'docker',
        [
          'inspect',
          '--format',
          '{{.State.ExitCode}}',
          `${projectName}-migrate-1`,
        ],
        { encoding: 'utf8' },
      ).trim(),
    ).toBe('17');
  });

  it('retains relational and audio data across recreation without deleting volumes', () => {
    compose(['up', '--detach', '--build', '--wait', 'api']);
    const audio = 'persistent-audio-fixture';
    const checksum = createHash('sha256').update(audio).digest('hex');
    compose([
      'exec',
      '--no-TTY',
      'postgres',
      'psql',
      '--username',
      'story_app',
      '--dbname',
      'story',
      '--command',
      "INSERT INTO user_profiles (id, email, password_hash, role) VALUES ('50000000-0000-4000-8000-000000000001', 'persistent@example.test', 'hash', 'PARENT');",
    ]);
    compose([
      'exec',
      '--no-TTY',
      'api',
      'sh',
      '-c',
      `printf %s '${audio}' > /data/audio/persistence.bin`,
    ]);

    removeTestProject(false);
    compose(['up', '--detach', '--wait', 'api']);

    expect(
      compose([
        'exec',
        '--no-TTY',
        'postgres',
        'psql',
        '--tuples-only',
        '--no-align',
        '--username',
        'story_app',
        '--dbname',
        'story',
        '--command',
        "SELECT email FROM user_profiles WHERE id = '50000000-0000-4000-8000-000000000001';",
      ]),
    ).toBe('persistent@example.test');
    expect(
      compose([
        'exec',
        '--no-TTY',
        'api',
        'sha256sum',
        '/data/audio/persistence.bin',
      ]).split(' ')[0],
    ).toBe(checksum);
  });
});

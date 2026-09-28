import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const repositoryRoot = resolve(__dirname, '../../../..');
const imageName = 'story-backend:stage-1-phase-2-test';

function docker(arguments_: string[]): string {
  return execFileSync('docker', arguments_, {
    cwd: repositoryRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

describe('backend container image', () => {
  beforeAll(() => {
    docker([
      'build',
      '--tag',
      imageName,
      '--file',
      'apps/backend/Dockerfile',
      '.',
    ]);
  });

  it('runs with the dedicated non-root user', () => {
    expect(
      docker(['image', 'inspect', '--format', '{{.Config.User}}', imageName]),
    ).toBe('story');
    expect(
      docker(['run', '--rm', '--entrypoint', 'id', imageName, '-u']),
    ).not.toBe('0');
  });

  it('contains FFmpeg and ffprobe', () => {
    expect(
      docker(['run', '--rm', '--entrypoint', 'ffmpeg', imageName, '-version']),
    ).toContain('ffmpeg version');
    expect(
      docker(['run', '--rm', '--entrypoint', 'ffprobe', imageName, '-version']),
    ).toContain('ffprobe version');
  });

  it('contains the private starter manifest and synthetic development assets', () => {
    expect(docker(['run', '--rm', '--entrypoint', 'sh', imageName, '-c',
      'test -s /app/assets/catalog/manifest.json && test -s /app/assets/catalog/synthetic-tone.wav && test -s /app/assets/catalog/synthetic-art.svg && printf present'])).toBe('present');
  });

  it('can write the private audio volume as its runtime user', () => {
    expect(
      docker([
        'run',
        '--rm',
        '--entrypoint',
        'sh',
        imageName,
        '-c',
        'touch /data/audio/probe && test -f /data/audio/probe && printf writable',
      ]),
    ).toBe('writable');
  });

  it('creates and decodes an MP3 with measured background attenuation', () => {
    const fixture =
      process.env.MEDIA_CHECK_FIXTURE ??
      resolve(__dirname, 'container-media-check.cjs');
    const result = JSON.parse(
      docker([
        'run',
        '--rm',
        '--mount',
        `type=bind,source=${fixture},target=/app/container-media-check.cjs,readonly`,
        '--entrypoint',
        'node',
        imageName,
        '/app/container-media-check.cjs',
        '/tmp/media-check',
      ]),
    ) as {
      attenuationDb: number;
      codec: string;
      decoded: boolean;
      duration: number;
    };

    expect(result.codec).toBe('mp3');
    expect(result.decoded).toBe(true);
    expect(result.duration).toBeGreaterThanOrEqual(1.9);
    expect(result.duration).toBeLessThanOrEqual(2.1);
    expect(result.attenuationDb).toBeGreaterThanOrEqual(17.5);
    expect(result.attenuationDb).toBeLessThanOrEqual(18.5);
  });
});

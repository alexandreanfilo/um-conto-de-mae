import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { Pool } from 'pg';

const backendRoot = resolve(__dirname, '../..');
const prismaBinary = resolve(backendRoot, 'node_modules/.bin/prisma');
const ownerId = '10000000-0000-4000-8000-000000000001';

describe('foundation migration', () => {
  let container: StartedPostgreSqlContainer;
  let pool: Pool;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine')
      .withDatabase('story_test')
      .withUsername('story_test')
      .withPassword('story_test_password')
      .start();

    const databaseUrl = container.getConnectionUri();
    applyMigrations(databaseUrl);
    applyMigrations(databaseUrl);
    pool = new Pool({ connectionString: databaseUrl });

    await pool.query(
      `INSERT INTO user_profiles (id, email, password_hash, role)
       VALUES ($1, $2, $3, 'PARENT')`,
      [ownerId, 'owner@example.test', 'password-hash'],
    );
  });

  afterAll(async () => {
    await pool?.end();
    await container?.stop();
  });

  it('creates exactly the five foundation tables', async () => {
    const result = await pool.query<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public'
         AND table_name IN ('user_profiles', 'stories', 'categories', 'story_categories', 'audio_tracks')
       ORDER BY table_name`,
    );

    expect(result.rows.map((row) => row.table_name)).toEqual([
      'audio_tracks',
      'categories',
      'stories',
      'story_categories',
      'user_profiles',
    ]);
  });

  it('records the versioned migration only once after repeat deployment', async () => {
    const result = await pool.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM _prisma_migrations WHERE finished_at IS NOT NULL',
    );

    expect(result.rows[0]?.count).toBe('1');
  });

  it('enforces unique normalized account identity at the database boundary', async () => {
    await expect(
      pool.query(
        `INSERT INTO user_profiles (id, email, password_hash, role)
         VALUES ($1, $2, $3, 'ADMIN')`,
        [
          '10000000-0000-4000-8000-000000000002',
          'owner@example.test',
          'other-password-hash',
        ],
      ),
    ).rejects.toMatchObject({
      code: '23505',
      constraint: 'user_profiles_email_key',
    });
  });

  it('enforces the category dimension and slug unique key', async () => {
    await pool.query(
      `INSERT INTO categories (id, name, slug, dimension)
       VALUES ($1, 'Calm', 'calm', 'EMOTION')`,
      ['20000000-0000-4000-8000-000000000001'],
    );

    await expect(
      pool.query(
        `INSERT INTO categories (id, name, slug, dimension)
         VALUES ($1, 'Other calm', 'calm', 'EMOTION')`,
        ['20000000-0000-4000-8000-000000000002'],
      ),
    ).rejects.toMatchObject({
      code: '23505',
      constraint: 'categories_dimension_slug_key',
    });
  });

  it('applies story and audio validation defaults', async () => {
    const storyId = '30000000-0000-4000-8000-000000000001';
    const story = await insertStory(storyId);
    const audio = await pool.query<{ validation_status: string }>(
      `INSERT INTO audio_tracks (
         id, story_id, kind, storage_key, mime_type, size_bytes,
         checksum, codec, sample_rate
       ) VALUES ($1, $2, 'FINAL', 'final/story.mp3', 'audio/mpeg', 128, 'checksum', 'mp3', 44100)
       RETURNING validation_status`,
      ['40000000-0000-4000-8000-000000000001', storyId],
    );

    expect(story.rows[0]).toMatchObject({ status: 'DRAFT' });
    expect(story.rows[0]?.created_at).toBeInstanceOf(Date);
    expect(story.rows[0]?.updated_at).toBeInstanceOf(Date);
    expect(audio.rows[0]?.validation_status).toBe('PENDING');
  });

  it('creates the specified foreign keys and deletion rules', async () => {
    const result = await pool.query<{
      constraint_name: string;
      delete_rule: string;
    }>(
      `SELECT constraint_name, delete_rule
       FROM information_schema.referential_constraints
       WHERE constraint_schema = 'public'
       ORDER BY constraint_name`,
    );

    expect(result.rows).toEqual([
      {
        constraint_name: 'audio_tracks_story_id_fkey',
        delete_rule: 'RESTRICT',
      },
      {
        constraint_name: 'stories_owner_id_fkey',
        delete_rule: 'RESTRICT',
      },
      {
        constraint_name: 'story_categories_category_id_fkey',
        delete_rule: 'RESTRICT',
      },
      {
        constraint_name: 'story_categories_story_id_fkey',
        delete_rule: 'CASCADE',
      },
    ]);
  });

  function applyMigrations(databaseUrl: string): void {
    execFileSync(
      prismaBinary,
      ['migrate', 'deploy', '--config', 'prisma.config.ts'],
      {
        cwd: backendRoot,
        env: { ...process.env, DATABASE_URL: databaseUrl },
        stdio: 'pipe',
      },
    );
  }

  async function insertStory(storyId: string) {
    return pool.query<{
      created_at: Date;
      status: string;
      updated_at: Date;
    }>(
      `INSERT INTO stories (
         id, owner_id, title, synopsis, author, language, source_url, rights_note
       ) VALUES ($1, $2, 'Story', 'Synopsis', 'Author', 'en', 'https://example.test/story', 'Public domain')
       RETURNING status, created_at, updated_at`,
      [storyId, ownerId],
    );
  }
});

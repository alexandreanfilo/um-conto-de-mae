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

    expect(result.rows[0]?.count).toBe('2');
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

  it('enforces unique audio storage keys', async () => {
    const storyId = '30000000-0000-4000-8000-000000000002';
    await insertStory(storyId);
    await insertAudioTrack(
      '40000000-0000-4000-8000-000000000002',
      storyId,
      'final/unique-story.mp3',
    );

    await expect(
      insertAudioTrack(
        '40000000-0000-4000-8000-000000000003',
        storyId,
        'final/unique-story.mp3',
      ),
    ).rejects.toMatchObject({
      code: '23505',
      constraint: 'audio_tracks_storage_key_key',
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

  it('keeps imported identifiers unique while allowing unrelated rows without keys', async () => {
    const firstId = '30000000-0000-4000-8000-000000000010';
    const secondId = '30000000-0000-4000-8000-000000000011';
    await insertStory(firstId);
    await insertStory(secondId);
    await pool.query('UPDATE stories SET import_key = $1 WHERE id = $2', ['dev-first', firstId]);

    await expect(
      pool.query('UPDATE stories SET import_key = $1 WHERE id = $2', ['dev-first', secondId]),
    ).rejects.toMatchObject({ code: '23505', constraint: 'stories_import_key_key' });

    await insertAudioTrack('40000000-0000-4000-8000-000000000010', firstId, 'final/import-first.mp3');
    await insertAudioTrack('40000000-0000-4000-8000-000000000011', secondId, 'final/import-second.mp3');
    await pool.query('UPDATE audio_tracks SET import_key = $1 WHERE id = $2', [
      'dev-first', '40000000-0000-4000-8000-000000000010',
    ]);
    await expect(pool.query('UPDATE audio_tracks SET import_key = $1 WHERE id = $2', [
      'dev-first', '40000000-0000-4000-8000-000000000011',
    ])).rejects.toMatchObject({ code: '23505', constraint: 'audio_tracks_import_key_key' });
  });

  it('links a reviewed story to its selected final track', async () => {
    const storyId = '30000000-0000-4000-8000-000000000012';
    const trackId = '40000000-0000-4000-8000-000000000012';
    await insertStory(storyId);
    await insertAudioTrack(trackId, storyId, 'final/reviewed-story.mp3');
    const result = await pool.query<{
      published_track_id: string;
      reviewed_by_id: string;
      reviewed_at: Date;
      published_at: Date;
    }>(
      `UPDATE stories SET published_track_id = $1, reviewed_by_id = $2,
        reviewed_at = NOW(), published_at = NOW(), status = 'PUBLISHED'
       WHERE id = $3
       RETURNING published_track_id, reviewed_by_id, reviewed_at, published_at`,
      [trackId, ownerId, storyId],
    );
    expect(result.rows[0]).toEqual({
      published_track_id: trackId,
      reviewed_by_id: ownerId,
      reviewed_at: expect.any(Date),
      published_at: expect.any(Date),
    });
  });

  it('rejects a selected track that does not exist', async () => {
    const storyId = '30000000-0000-4000-8000-000000000013';
    await insertStory(storyId);
    await expect(pool.query(
      'UPDATE stories SET published_track_id = $1 WHERE id = $2',
      ['40000000-0000-4000-8000-000000000099', storyId],
    )).rejects.toMatchObject({
      code: '23503', constraint: 'stories_published_track_id_fkey',
    });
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
        constraint_name: 'stories_published_track_id_fkey',
        delete_rule: 'RESTRICT',
      },
      {
        constraint_name: 'stories_reviewed_by_id_fkey',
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

  it('creates the exact primary keys, including the composite join key', async () => {
    const result = await pool.query<{
      definition: string;
      table_name: string;
    }>(
      `SELECT table_name, pg_get_constraintdef(pg_constraint.oid) AS definition
       FROM information_schema.tables
       JOIN pg_class ON pg_class.relname = table_name
       JOIN pg_namespace ON pg_namespace.oid = pg_class.relnamespace
       JOIN pg_constraint ON pg_constraint.conrelid = pg_class.oid
       WHERE table_schema = 'public'
         AND pg_namespace.nspname = 'public'
         AND table_name IN ('user_profiles', 'stories', 'categories', 'story_categories', 'audio_tracks')
         AND pg_constraint.contype = 'p'
       ORDER BY table_name`,
    );

    expect(result.rows).toEqual([
      { definition: 'PRIMARY KEY (id)', table_name: 'audio_tracks' },
      { definition: 'PRIMARY KEY (id)', table_name: 'categories' },
      { definition: 'PRIMARY KEY (id)', table_name: 'stories' },
      {
        definition: 'PRIMARY KEY (story_id, category_id)',
        table_name: 'story_categories',
      },
      { definition: 'PRIMARY KEY (id)', table_name: 'user_profiles' },
    ]);
  });

  it('creates every enum with its exact ordered members', async () => {
    const result = await pool.query<{ label: string; type_name: string }>(
      `SELECT pg_type.typname AS type_name, pg_enum.enumlabel AS label
       FROM pg_type
       JOIN pg_enum ON pg_enum.enumtypid = pg_type.oid
       WHERE pg_type.typname IN (
         'user_role', 'story_status', 'category_dimension',
         'audio_track_kind', 'audio_validation_status'
       )
       ORDER BY pg_type.typname, pg_enum.enumsortorder`,
    );

    expect(result.rows.map((row) => `${row.type_name}:${row.label}`)).toEqual([
      'audio_track_kind:RAW',
      'audio_track_kind:VOICE',
      'audio_track_kind:BACKGROUND',
      'audio_track_kind:FINAL',
      'audio_validation_status:PENDING',
      'audio_validation_status:VALID',
      'audio_validation_status:INVALID',
      'category_dimension:EMOTION',
      'category_dimension:TIME_OF_DAY',
      'category_dimension:CLASSIC_CHARACTER',
      'story_status:DRAFT',
      'story_status:PUBLISHED',
      'story_status:ARCHIVED',
      'user_role:PARENT',
      'user_role:ADMIN',
    ]);
  });

  it('creates the required owner and audio lookup indexes', async () => {
    const result = await pool.query<{
      index_definition: string;
      index_name: string;
      is_unique: boolean;
      table_name: string;
    }>(
      `SELECT table_class.relname AS table_name,
              index_class.relname AS index_name,
              pg_index.indisunique AS is_unique,
              pg_get_indexdef(pg_index.indexrelid) AS index_definition
       FROM pg_index
       JOIN pg_class AS table_class ON table_class.oid = pg_index.indrelid
       JOIN pg_class AS index_class ON index_class.oid = pg_index.indexrelid
       JOIN pg_namespace ON pg_namespace.oid = table_class.relnamespace
       WHERE pg_namespace.nspname = 'public'
         AND index_class.relname IN ('stories_owner_id_idx', 'audio_tracks_story_id_idx')
       ORDER BY index_class.relname`,
    );

    expect(
      result.rows.map(({ index_name, is_unique, table_name }) => ({
        index_name,
        is_unique,
        table_name,
      })),
    ).toEqual([
      {
        index_name: 'audio_tracks_story_id_idx',
        is_unique: false,
        table_name: 'audio_tracks',
      },
      {
        index_name: 'stories_owner_id_idx',
        is_unique: false,
        table_name: 'stories',
      },
    ]);
    expect(result.rows[0]?.index_definition).toContain('(story_id)');
    expect(result.rows[1]?.index_definition).toContain('(owner_id)');
  });

  it('keeps existing fields and adds nullable publication linkage fields', async () => {
    const result = await pool.query<{
      columns: string[];
      table_name: string;
    }>(
      `SELECT table_name,
              array_agg(column_name::text ORDER BY ordinal_position) AS columns
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name IN ('user_profiles', 'stories', 'categories', 'story_categories', 'audio_tracks')
       GROUP BY table_name
       ORDER BY table_name`,
    );
    const nullable = await pool.query<{
      column_name: string;
      table_name: string;
    }>(
      `SELECT table_name, column_name
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name IN ('user_profiles', 'stories', 'categories', 'story_categories', 'audio_tracks')
         AND is_nullable = 'YES'
       ORDER BY table_name, column_name`,
    );

    expect(result.rows).toEqual([
      {
        columns: [
          'id',
          'story_id',
          'kind',
          'storage_key',
          'mime_type',
          'size_bytes',
          'checksum',
          'duration_ms',
          'codec',
          'sample_rate',
          'validation_status',
          'created_at',
          'updated_at',
          'import_key',
        ],
        table_name: 'audio_tracks',
      },
      {
        columns: ['id', 'name', 'slug', 'dimension'],
        table_name: 'categories',
      },
      {
        columns: [
          'id',
          'owner_id',
          'title',
          'synopsis',
          'author',
          'language',
          'text_content',
          'source_url',
          'rights_note',
          'status',
          'created_at',
          'updated_at',
          'import_key',
          'published_track_id',
          'published_at',
          'reviewed_by_id',
          'reviewed_at',
        ],
        table_name: 'stories',
      },
      {
        columns: ['story_id', 'category_id'],
        table_name: 'story_categories',
      },
      {
        columns: [
          'id',
          'email',
          'password_hash',
          'role',
          'created_at',
          'updated_at',
        ],
        table_name: 'user_profiles',
      },
    ]);
    expect(nullable.rows).toEqual([
      { column_name: 'duration_ms', table_name: 'audio_tracks' },
      { column_name: 'import_key', table_name: 'audio_tracks' },
      { column_name: 'import_key', table_name: 'stories' },
      { column_name: 'published_at', table_name: 'stories' },
      { column_name: 'published_track_id', table_name: 'stories' },
      { column_name: 'reviewed_at', table_name: 'stories' },
      { column_name: 'reviewed_by_id', table_name: 'stories' },
      { column_name: 'text_content', table_name: 'stories' },
    ]);
  });

  it('uses the designed database types and length bounds', async () => {
    const result = await pool.query<{
      character_maximum_length: number | null;
      column_name: string;
      data_type: string;
      table_name: string;
    }>(
      `SELECT table_name, column_name, data_type, character_maximum_length
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND (
           column_name IN ('id', 'owner_id', 'story_id', 'category_id')
           OR (table_name = 'user_profiles' AND column_name = 'email')
           OR (table_name = 'stories' AND column_name = 'language')
           OR (table_name = 'audio_tracks' AND column_name IN ('size_bytes', 'duration_ms', 'sample_rate'))
         )
         AND table_name IN ('user_profiles', 'stories', 'categories', 'story_categories', 'audio_tracks')
       ORDER BY table_name, column_name`,
    );

    expect(
      result.rows.map(
        (row) =>
          `${row.table_name}.${row.column_name}:${row.data_type}:${row.character_maximum_length ?? '-'}`,
      ),
    ).toEqual([
      'audio_tracks.duration_ms:integer:-',
      'audio_tracks.id:uuid:-',
      'audio_tracks.sample_rate:integer:-',
      'audio_tracks.size_bytes:bigint:-',
      'audio_tracks.story_id:uuid:-',
      'categories.id:uuid:-',
      'stories.id:uuid:-',
      'stories.language:character varying:35',
      'stories.owner_id:uuid:-',
      'story_categories.category_id:uuid:-',
      'story_categories.story_id:uuid:-',
      'user_profiles.email:character varying:254',
      'user_profiles.id:uuid:-',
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

  async function insertAudioTrack(
    audioTrackId: string,
    storyId: string,
    storageKey: string,
  ) {
    return pool.query(
      `INSERT INTO audio_tracks (
         id, story_id, kind, storage_key, mime_type, size_bytes,
         checksum, codec, sample_rate
       ) VALUES ($1, $2, 'FINAL', $3, 'audio/mpeg', 128, 'checksum', 'mp3', 44100)`,
      [audioTrackId, storyId, storageKey],
    );
  }
});

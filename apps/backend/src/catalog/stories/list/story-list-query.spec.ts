import { AudioFinalQuery } from '../../../audio/readiness/audio-final-query';
import {
  InvalidStoryListQueryError,
  parseStoryListQuery,
  PublishedStoryCandidateRepository,
  StoryListQuery,
} from './story-list-query';

describe('published story list', () => {
  const now = new Date('2026-09-28T12:00:00.000Z');
  const candidates = [
    {
      id: 'a',
      title: 'First',
      author: 'Author A',
      publishedAt: now,
      publishedTrackId: 'track-a',
    },
    {
      id: 'b',
      title: 'Second',
      author: 'Author B',
      publishedAt: now,
      publishedTrackId: 'track-b',
    },
    {
      id: 'c',
      title: 'Third',
      author: 'Author C',
      publishedAt: now,
      publishedTrackId: 'track-c',
    },
  ];
  let stories: jest.Mocked<PublishedStoryCandidateRepository>;
  let audio: jest.Mocked<AudioFinalQuery>;
  let service: StoryListQuery;
  beforeEach(() => {
    stories = { findCandidates: jest.fn().mockResolvedValue(candidates) };
    audio = {
      findReady: jest.fn().mockResolvedValue(
        candidates.map((story) => ({
          id: story.publishedTrackId,
          storyId: story.id,
          durationMs: 1000,
          storageKey: `objects/${story.id}`,
          mimeType: 'audio/wav',
          sizeBytes: 100,
        })),
      ),
    };
    service = new StoryListQuery(stories, audio, false);
  });

  it('defaults to page 1 and page size 12', () => {
    expect(parseStoryListQuery({})).toEqual({
      page: 1,
      pageSize: 12,
      filters: {},
    });
  });

  it('maps all three dimension filters to English category names', () => {
    expect(
      parseStoryListQuery({
        emotion: 'calm',
        timeOfDay: 'night',
        classicCharacter: 'fox',
      }),
    ).toEqual({
      page: 1,
      pageSize: 12,
      filters: {
        EMOTION: 'calm',
        TIME_OF_DAY: 'night',
        CLASSIC_CHARACTER: 'fox',
      },
    });
  });

  it('normalizes a text query and treats a blank query as unfiltered', () => {
    expect(parseStoryListQuery({ q: '  Quiet   cloud  ' })).toEqual({
      page: 1,
      pageSize: 12,
      filters: {},
      search: 'Quiet cloud',
    });
    expect(parseStoryListQuery({ q: '  ' })).toEqual({
      page: 1,
      pageSize: 12,
      filters: {},
    });
  });

  it('accepts 100 Unicode code points and rejects an oversized query', () => {
    expect(parseStoryListQuery({ q: '🌙'.repeat(100) }).search).toBe(
      '🌙'.repeat(100),
    );
    expect(() => parseStoryListQuery({ q: '🌙'.repeat(101) })).toThrow(
      InvalidStoryListQueryError,
    );
  });

  it.each([{ q: ['cloud', 'forest'] }, { q: 42 }, { q: 'cloud\u0000forest' }])(
    'rejects malformed text query %p',
    (query) => {
      expect(() => parseStoryListQuery(query)).toThrow(
        InvalidStoryListQueryError,
      );
    },
  );

  it.each([
    { page: '0' },
    { page: '-1' },
    { page: '1.5' },
    { pageSize: '0' },
    { pageSize: '51' },
    { emotion: 'Calm' },
    { timeOfDay: '../night' },
    { classicCharacter: ['fox', 'bear'] },
    { unexpected: 'value' },
  ])('rejects malformed page, bound, or dimension input %p', (query) => {
    expect(() => parseStoryListQuery(query)).toThrow(
      InvalidStoryListQueryError,
    );
  });

  it('returns the matching total and stable page slice from public candidates', async () => {
    const result = await service.list({ page: 2, pageSize: 1, filters: {} });
    expect(result).toEqual({
      items: [
        {
          id: 'b',
          title: 'Second',
          author: 'Author B',
          durationMs: 1000,
          artworkUrl: null,
          publishedAt: now.toISOString(),
        },
      ],
      page: 2,
      pageSize: 1,
      total: 3,
    });
  });

  it('returns an empty page with the matching total', async () => {
    expect(await service.list({ page: 4, pageSize: 1, filters: {} })).toEqual({
      items: [],
      page: 4,
      pageSize: 1,
      total: 3,
    });
  });

  it('excludes a selected track that is invalid or belongs to another story before counting', async () => {
    audio.findReady.mockResolvedValue([
      {
        id: 'track-a',
        storyId: 'a',
        durationMs: 1000,
        storageKey: 'objects/a',
        mimeType: 'audio/wav',
        sizeBytes: 100,
      },
      {
        id: 'track-b',
        storyId: 'other',
        durationMs: 1000,
        storageKey: 'objects/b',
        mimeType: 'audio/wav',
        sizeBytes: 100,
      },
    ]);
    const result = await service.list({ page: 1, pageSize: 12, filters: {} });
    expect(result.items.map((item) => item.id)).toEqual(['a']);
    expect(result.total).toBe(1);
  });

  it('passes dimensions and the synthetic fixture visibility flag to Catalog', async () => {
    await service.list({
      page: 1,
      pageSize: 12,
      filters: { EMOTION: 'calm', TIME_OF_DAY: 'night' },
    });
    expect(stories.findCandidates).toHaveBeenCalledWith(
      { EMOTION: 'calm', TIME_OF_DAY: 'night' },
      false,
      undefined,
    );
  });

  it('passes normalized text together with category filters before pagination', async () => {
    const query = parseStoryListQuery({
      q: '  CLOUD ',
      emotion: 'calm',
      page: '2',
      pageSize: '1',
    });
    const result = await service.list(query);
    expect(stories.findCandidates).toHaveBeenCalledWith(
      { EMOTION: 'calm' },
      false,
      'CLOUD',
    );
    expect(result).toEqual({
      items: [
        {
          id: 'b',
          title: 'Second',
          author: 'Author B',
          durationMs: 1000,
          artworkUrl: null,
          publishedAt: now.toISOString(),
        },
      ],
      page: 2,
      pageSize: 1,
      total: 3,
    });
  });

  it('propagates Audio query failure without exposing media metadata', async () => {
    audio.findReady.mockRejectedValue(new Error('private database failure'));
    await expect(
      service.list({ page: 1, pageSize: 12, filters: {} }),
    ).rejects.toThrow('private database failure');
  });
});

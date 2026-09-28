import { AudioFinalQuery } from '../../../audio/readiness/audio-final-query';
import { PublishedStoryDetailRepository, StoryDetailQuery } from './story-detail-query';

const id = '11111111-1111-4111-8111-111111111111';
const trackId = '22222222-2222-4222-8222-222222222222';
const publishedAt = new Date('2026-09-28T12:00:00.000Z');
const candidate = { id, title: 'A story', synopsis: 'A calm story', author: 'Author',
  language: 'en', sourceUrl: 'https://example.test/story', publishedAt,
  publishedTrackId: trackId, categories: [{ id: 'cat-1', name: 'Calm', slug: 'calm', dimension: 'EMOTION' as const }] };

describe('published story detail', () => {
  let stories: jest.Mocked<PublishedStoryDetailRepository>;
  let audio: jest.Mocked<AudioFinalQuery>;
  let query: StoryDetailQuery;
  beforeEach(() => {
    stories = { findCandidate: jest.fn().mockResolvedValue(candidate) };
    audio = { findReady: jest.fn().mockResolvedValue([{ id: trackId, storyId: id, durationMs: 1250,
      storageKey: 'objects/aa/key', mimeType: 'audio/wav', sizeBytes: 100 }]) };
    query = new StoryDetailQuery(stories, audio, false);
  });

  it('returns synopsis, credits, categories, duration, and the selected media ID', async () => {
    expect(await query.get(id)).toEqual({ id, title: 'A story', synopsis: 'A calm story',
      author: 'Author', language: 'en', sourceCredit: 'https://example.test/story',
      categories: [{ id: 'cat-1', name: 'Calm', slug: 'calm', dimension: 'EMOTION' }],
      finalMediaId: trackId, durationMs: 1250, artworkUrl: null, publishedAt: publishedAt.toISOString() });
  });

  it('returns no detail for an unpublished or unknown story', async () => {
    stories.findCandidate.mockResolvedValue(null);
    expect(await query.get(id)).toBeNull();
    expect(audio.findReady).not.toHaveBeenCalled();
  });

  it('returns no detail for an invalid path ID without accessing private data', async () => {
    expect(await query.get('../private')).toBeNull();
    expect(stories.findCandidate).not.toHaveBeenCalled();
  });

  it('returns no detail when the selected final media is invalid', async () => {
    audio.findReady.mockResolvedValue([]);
    expect(await query.get(id)).toBeNull();
  });

  it('returns no detail when a selected media ID belongs to another Story', async () => {
    audio.findReady.mockResolvedValue([{ id: trackId, storyId: 'other', durationMs: 1250,
      storageKey: 'objects/aa/key', mimeType: 'audio/wav', sizeBytes: 100 }]);
    expect(await query.get(id)).toBeNull();
  });

  it('passes the fixture visibility policy into Catalog', async () => {
    await query.get(id);
    expect(stories.findCandidate).toHaveBeenCalledWith(id, false);
  });

  it('propagates repository failures to the redacting API boundary', async () => {
    stories.findCandidate.mockRejectedValue(new Error('secret database path'));
    await expect(query.get(id)).rejects.toThrow('secret database path');
  });
});

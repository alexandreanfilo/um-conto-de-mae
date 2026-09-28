import type { StoryDetailResponse, StoryCategory } from '@story/contracts';

import { AudioFinalQuery } from '../../../audio/readiness/audio-final-query';

export interface PublishedStoryDetailCandidate {
  id: string;
  title: string;
  synopsis: string;
  author: string;
  language: string;
  sourceUrl: string;
  publishedAt: Date;
  publishedTrackId: string;
  categories: StoryCategory[];
}

export interface PublishedStoryDetailRepository {
  findCandidate(id: string, includeDevelopmentFixtures: boolean): Promise<PublishedStoryDetailCandidate | null>;
}

export class StoryDetailQuery {
  constructor(
    private readonly stories: PublishedStoryDetailRepository,
    private readonly audio: AudioFinalQuery,
    private readonly includeDevelopmentFixtures: boolean,
  ) {}

  async get(id: string): Promise<StoryDetailResponse | null> {
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)) return null;
    const story = await this.stories.findCandidate(id, this.includeDevelopmentFixtures);
    if (!story) return null;
    const [track] = await this.audio.findReady([story.publishedTrackId]);
    if (!track || track.id !== story.publishedTrackId || track.storyId !== story.id) return null;
    return { id: story.id, title: story.title, synopsis: story.synopsis,
      author: story.author, language: story.language, sourceCredit: story.sourceUrl,
      categories: story.categories, finalMediaId: track.id, durationMs: track.durationMs,
      artworkUrl: null, publishedAt: story.publishedAt.toISOString() };
  }
}

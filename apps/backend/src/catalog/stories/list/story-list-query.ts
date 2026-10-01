import type { CategoryDimension, StoryListResponse } from '@story/contracts';

import { AudioFinalQuery } from '../../../audio/readiness/audio-final-query';

export interface StoryListFilters {
  EMOTION?: string;
  TIME_OF_DAY?: string;
  CLASSIC_CHARACTER?: string;
}

export interface PublishedStoryCandidate {
  id: string;
  title: string;
  author: string;
  publishedAt: Date;
  publishedTrackId: string;
}

export interface PublishedStoryCandidateRepository {
  findCandidates(
    filters: StoryListFilters,
    includeDevelopmentFixtures: boolean,
    search?: string,
  ): Promise<PublishedStoryCandidate[]>;
}

export class InvalidStoryListQueryError extends Error {
  constructor() {
    super('Story list query is invalid.');
  }
}

export interface ParsedStoryListQuery {
  page: number;
  pageSize: number;
  filters: StoryListFilters;
  search?: string;
}

const queryDimensions: Record<string, CategoryDimension> = {
  emotion: 'EMOTION',
  timeOfDay: 'TIME_OF_DAY',
  classicCharacter: 'CLASSIC_CHARACTER',
};

export function parseStoryListQuery(
  input: Record<string, unknown>,
): ParsedStoryListQuery {
  if (
    Object.keys(input).some(
      (key) =>
        !['page', 'pageSize', 'q', ...Object.keys(queryDimensions)].includes(
          key,
        ),
    )
  ) {
    throw new InvalidStoryListQueryError();
  }
  const page = parseBoundedInteger(input.page, 1, Number.MAX_SAFE_INTEGER, 1);
  const pageSize = parseBoundedInteger(input.pageSize, 1, 50, 12);
  const filters: StoryListFilters = {};
  for (const [key, dimension] of Object.entries(queryDimensions)) {
    const value = input[key];
    if (value === undefined) continue;
    if (typeof value !== 'string' || !/^[a-z0-9-]+$/.test(value)) {
      throw new InvalidStoryListQueryError();
    }
    filters[dimension] = value;
  }
  const search = parseSearch(input.q);
  return { page, pageSize, filters, ...(search ? { search } : {}) };
}

function parseSearch(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || /\p{Cc}/u.test(value)) {
    throw new InvalidStoryListQueryError();
  }
  const normalized = value.trim().replace(/\s+/gu, ' ');
  if (Array.from(normalized).length > 100)
    throw new InvalidStoryListQueryError();
  return normalized || undefined;
}

function parseBoundedInteger(
  value: unknown,
  min: number,
  max: number,
  defaultValue: number,
): number {
  if (value === undefined) return defaultValue;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value))
    throw new InvalidStoryListQueryError();
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max)
    throw new InvalidStoryListQueryError();
  return parsed;
}

export class StoryListQuery {
  constructor(
    private readonly stories: PublishedStoryCandidateRepository,
    private readonly audio: AudioFinalQuery,
    private readonly includeDevelopmentFixtures: boolean,
  ) {}

  async list(query: ParsedStoryListQuery): Promise<StoryListResponse> {
    const candidates = await this.stories.findCandidates(
      query.filters,
      this.includeDevelopmentFixtures,
      query.search,
    );
    const tracks = new Map(
      (
        await this.audio.findReady(
          candidates.map((story) => story.publishedTrackId),
        )
      ).map((track) => [track.id, track]),
    );
    const publicStories = candidates.flatMap((story) => {
      const track = tracks.get(story.publishedTrackId);
      if (!track || track.storyId !== story.id) return [];
      return [
        {
          id: story.id,
          title: story.title,
          author: story.author,
          durationMs: track.durationMs,
          artworkUrl: null,
          publishedAt: story.publishedAt.toISOString(),
        },
      ];
    });
    const offset = (query.page - 1) * query.pageSize;
    return {
      items: publicStories.slice(offset, offset + query.pageSize),
      page: query.page,
      pageSize: query.pageSize,
      total: publicStories.length,
    };
  }
}

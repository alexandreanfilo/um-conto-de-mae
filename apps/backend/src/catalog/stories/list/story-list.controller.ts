import { Controller, Get, Query } from '@nestjs/common';
import type { StoryListResponse } from '@story/contracts';

import { ApiError } from '../../../bootstrap/api-error';
import { InvalidStoryListQueryError, parseStoryListQuery, StoryListQuery } from './story-list-query';

@Controller('stories')
export class StoryListController {
  constructor(private readonly stories: StoryListQuery) {}

  @Get()
  list(@Query() query: Record<string, unknown>): Promise<StoryListResponse> {
    try {
      return this.stories.list(parseStoryListQuery(query));
    } catch (error) {
      if (error instanceof InvalidStoryListQueryError) {
        throw new ApiError(400, 'VALIDATION_ERROR', 'Story list query is invalid.');
      }
      throw error;
    }
  }
}

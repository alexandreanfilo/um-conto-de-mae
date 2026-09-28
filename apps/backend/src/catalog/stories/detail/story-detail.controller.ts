import { Controller, Get, Param } from '@nestjs/common';
import type { StoryDetailResponse } from '@story/contracts';

import { ApiError } from '../../../bootstrap/api-error';
import { StoryDetailQuery } from './story-detail-query';

@Controller('stories')
export class StoryDetailController {
  constructor(private readonly stories: StoryDetailQuery) {}

  @Get(':id')
  async get(@Param('id') id: string): Promise<StoryDetailResponse> {
    const story = await this.stories.get(id);
    if (!story) throw new ApiError(404, 'NOT_FOUND', 'Story was not found.');
    return story;
  }
}

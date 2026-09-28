import { Controller, Get } from '@nestjs/common';
import type { PublicCategoriesResponse } from '@story/contracts';

import { PublicCategoriesService } from './public-categories.service';

@Controller('categories')
export class PublicCategoriesController {
  constructor(private readonly categories: PublicCategoriesService) {}

  @Get()
  list(): Promise<PublicCategoriesResponse> {
    return this.categories.list();
  }
}

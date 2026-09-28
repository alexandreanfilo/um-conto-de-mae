import type { PublicCategoriesResponse, PublicCategory, CategoryDimension } from '@story/contracts';

export interface PublicCategoryRepository {
  findAll(): Promise<Array<PublicCategory & { dimension: CategoryDimension }>>;
}

export class PublicCategoriesService {
  constructor(private readonly repository: PublicCategoryRepository) {}

  async list(): Promise<PublicCategoriesResponse> {
    const result: PublicCategoriesResponse = {
      EMOTION: [], TIME_OF_DAY: [], CLASSIC_CHARACTER: [],
    };
    for (const category of await this.repository.findAll()) {
      result[category.dimension].push({ id: category.id, name: category.name, slug: category.slug });
    }
    return result;
  }
}

import {
  FOUNDATION_CATEGORIES,
  FoundationCategory,
} from './foundation-categories';

export interface CategorySeedRepository {
  upsertMany(categories: readonly FoundationCategory[]): Promise<void>;
}

export class CategorySeedService {
  public constructor(private readonly repository: CategorySeedRepository) {}

  public async seed(): Promise<void> {
    await this.repository.upsertMany(FOUNDATION_CATEGORIES);
  }
}

import { DatabaseService } from '../../database/database.service';
import { FoundationCategory } from './foundation-categories';
import { CategorySeedRepository } from './category-seed.service';

export class PrismaCategorySeedRepository implements CategorySeedRepository {
  public constructor(private readonly database: DatabaseService) {}

  public async upsertMany(
    categories: readonly FoundationCategory[],
  ): Promise<void> {
    await this.database.client.$transaction(
      categories.map((category) =>
        this.database.client.category.upsert({
          where: {
            dimension_slug: {
              dimension: category.dimension,
              slug: category.slug,
            },
          },
          create: category,
          update: { name: category.name },
        }),
      ),
    );
  }
}

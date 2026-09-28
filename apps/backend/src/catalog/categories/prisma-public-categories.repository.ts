import { DatabaseService } from '../../database/database.service';
import { PublicCategoryRepository } from './public-categories.service';

export class PrismaPublicCategoriesRepository implements PublicCategoryRepository {
  constructor(private readonly database: DatabaseService) {}

  findAll() {
    return this.database.client.category.findMany({
      orderBy: [{ dimension: 'asc' }, { name: 'asc' }, { id: 'asc' }],
      select: { id: true, name: true, slug: true, dimension: true },
    });
  }
}

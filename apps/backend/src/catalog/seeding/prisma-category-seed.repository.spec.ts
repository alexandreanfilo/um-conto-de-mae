import { DatabaseService } from '../../database/database.service';
import { CategoryDimension } from '../../generated/prisma/enums';
import { FOUNDATION_CATEGORIES } from './foundation-categories';
import { PrismaCategorySeedRepository } from './prisma-category-seed.repository';

function createDatabase() {
  const upsert = jest.fn((arguments_: unknown) => Promise.resolve(arguments_));
  const transaction = jest.fn((operations: Promise<unknown>[]) =>
    Promise.all(operations),
  );
  const database = {
    client: {
      $transaction: transaction,
      category: { upsert },
    },
  } as unknown as DatabaseService;

  return { database, transaction, upsert };
}

describe('PrismaCategorySeedRepository', () => {
  it('maps every category to its exact composite key and values', async () => {
    const { database, upsert } = createDatabase();
    const repository = new PrismaCategorySeedRepository(database);

    await repository.upsertMany(FOUNDATION_CATEGORIES);

    expect(upsert).toHaveBeenNthCalledWith(1, {
      where: {
        dimension_slug: {
          dimension: CategoryDimension.EMOTION,
          slug: 'calm',
        },
      },
      create: {
        dimension: CategoryDimension.EMOTION,
        name: 'Calm',
        slug: 'calm',
      },
      update: { name: 'Calm' },
    });
    expect(upsert).toHaveBeenNthCalledWith(2, {
      where: {
        dimension_slug: {
          dimension: CategoryDimension.TIME_OF_DAY,
          slug: 'bedtime',
        },
      },
      create: {
        dimension: CategoryDimension.TIME_OF_DAY,
        name: 'Bedtime',
        slug: 'bedtime',
      },
      update: { name: 'Bedtime' },
    });
    expect(upsert).toHaveBeenNthCalledWith(3, {
      where: {
        dimension_slug: {
          dimension: CategoryDimension.CLASSIC_CHARACTER,
          slug: 'classic-tales',
        },
      },
      create: {
        dimension: CategoryDimension.CLASSIC_CHARACTER,
        name: 'Classic tales',
        slug: 'classic-tales',
      },
      update: { name: 'Classic tales' },
    });
  });

  it('submits all configured upserts in one transaction', async () => {
    const { database, transaction, upsert } = createDatabase();
    const repository = new PrismaCategorySeedRepository(database);

    await repository.upsertMany(FOUNDATION_CATEGORIES);

    expect(upsert).toHaveBeenCalledTimes(3);
    expect(transaction).toHaveBeenCalledTimes(1);
    expect(transaction.mock.calls[0]?.[0]).toHaveLength(3);
  });

  it('propagates a transaction failure', async () => {
    const failure = new Error('transaction failed');
    const { database, transaction } = createDatabase();
    transaction.mockRejectedValueOnce(failure as never);
    const repository = new PrismaCategorySeedRepository(database);

    await expect(repository.upsertMany(FOUNDATION_CATEGORIES)).rejects.toBe(
      failure,
    );
  });
});

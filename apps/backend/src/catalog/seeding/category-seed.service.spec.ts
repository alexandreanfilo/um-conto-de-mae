import { CategoryDimension } from '../../generated/prisma/enums';
import {
  CategorySeedRepository,
  CategorySeedService,
} from './category-seed.service';

describe('CategorySeedService', () => {
  it('seeds the three configured dimension and slug pairs', async () => {
    const repository: CategorySeedRepository = {
      upsertMany: jest.fn().mockResolvedValue(undefined),
    };
    const service = new CategorySeedService(repository);

    await service.seed();

    expect(repository.upsertMany).toHaveBeenCalledWith([
      { dimension: CategoryDimension.EMOTION, name: 'Calm', slug: 'calm' },
      {
        dimension: CategoryDimension.TIME_OF_DAY,
        name: 'Bedtime',
        slug: 'bedtime',
      },
      {
        dimension: CategoryDimension.CLASSIC_CHARACTER,
        name: 'Classic tales',
        slug: 'classic-tales',
      },
    ]);
  });

  it('delegates all categories as one repository operation', async () => {
    const repository: CategorySeedRepository = {
      upsertMany: jest.fn().mockResolvedValue(undefined),
    };
    const service = new CategorySeedService(repository);

    await service.seed();

    expect(repository.upsertMany).toHaveBeenCalledTimes(1);
  });

  it('propagates persistence failures', async () => {
    const failure = new Error('seed failed');
    const repository: CategorySeedRepository = {
      upsertMany: jest.fn().mockRejectedValue(failure),
    };
    const service = new CategorySeedService(repository);

    await expect(service.seed()).rejects.toBe(failure);
  });
});

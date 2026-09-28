import { PublicCategoriesService, PublicCategoryRepository } from './public-categories.service';

describe('public categories', () => {
  let repository: jest.Mocked<PublicCategoryRepository>;
  let service: PublicCategoriesService;

  beforeEach(() => {
    repository = { findAll: jest.fn().mockResolvedValue([]) };
    service = new PublicCategoriesService(repository);
  });

  it('returns only the three category dimensions with public fields', async () => {
    repository.findAll.mockResolvedValue([
      { id: '1', dimension: 'EMOTION', name: 'Calm', slug: 'calm' },
      { id: '2', dimension: 'TIME_OF_DAY', name: 'Night', slug: 'night' },
      { id: '3', dimension: 'CLASSIC_CHARACTER', name: 'Fox', slug: 'fox' },
    ]);
    expect(await service.list()).toEqual({
      EMOTION: [{ id: '1', name: 'Calm', slug: 'calm' }],
      TIME_OF_DAY: [{ id: '2', name: 'Night', slug: 'night' }],
      CLASSIC_CHARACTER: [{ id: '3', name: 'Fox', slug: 'fox' }],
    });
  });

  it('returns explicit empty groups when no categories exist', async () => {
    expect(await service.list()).toEqual({ EMOTION: [], TIME_OF_DAY: [], CLASSIC_CHARACTER: [] });
  });

  it('propagates a repository failure for the API error boundary', async () => {
    repository.findAll.mockRejectedValue(new Error('private database detail'));
    await expect(service.list()).rejects.toThrow('private database detail');
  });
});

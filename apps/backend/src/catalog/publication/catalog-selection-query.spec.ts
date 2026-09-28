import { DatabaseService } from '../../database/database.service';
import { PrismaCatalogSelectionQuery } from './catalog-selection-query';

describe('Catalog selected publication query', () => {
  it('requires published state, selected track, review, and excludes development content by default', async () => {
    const count = jest.fn().mockResolvedValue(1);
    const database = { client: { story: { count } } } as unknown as DatabaseService;
    expect(await new PrismaCatalogSelectionQuery(database, false).isSelectedPublishedFinal('track-1')).toBe(true);
    expect(count).toHaveBeenCalledWith({ where: {
      publishedTrackId: 'track-1', status: 'PUBLISHED', publishedAt: { not: null },
      reviewedById: { not: null }, reviewedAt: { not: null },
      rightsNote: { not: 'DEVELOPMENT_ONLY' },
    } });
  });

  it('returns false when no published Story selects the track', async () => {
    const database = { client: { story: { count: jest.fn().mockResolvedValue(0) } } } as unknown as DatabaseService;
    expect(await new PrismaCatalogSelectionQuery(database, true).isSelectedPublishedFinal('track-1')).toBe(false);
  });

  it('requires that the selected track belongs to the published Story', async () => {
    const count = jest.fn().mockResolvedValue(0);
    const database = { client: { story: { count } } } as unknown as DatabaseService;
    expect(await new PrismaCatalogSelectionQuery(database, false).isSelectedPublishedFinal('track-1', 'story-1')).toBe(false);
    expect(count).toHaveBeenCalledWith({ where: expect.objectContaining({ id: 'story-1', publishedTrackId: 'track-1' }) });
  });
});

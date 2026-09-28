import { DatabaseService } from '../../database/database.service';
import { PrismaAudioFinalQuery } from './audio-final-query';

describe('Audio final readiness query', () => {
  it('requests only validated FINAL tracks and maps transport-safe metadata', async () => {
    const findMany = jest.fn().mockResolvedValue([{ id: 'track-1', storyId: 'story-1',
      durationMs: 1250, storageKey: 'objects/aa/key', mimeType: 'audio/wav', sizeBytes: 300n }]);
    const database = { client: { audioTrack: { findMany } } } as unknown as DatabaseService;
    expect(await new PrismaAudioFinalQuery(database).findReady(['track-1'])).toEqual([{ id: 'track-1', storyId: 'story-1',
      durationMs: 1250, storageKey: 'objects/aa/key', mimeType: 'audio/wav', sizeBytes: 300 }]);
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: {
      id: { in: ['track-1'] }, kind: 'FINAL', validationStatus: 'VALID', durationMs: { not: null },
    } }));
  });

  it('does not query Prisma for an empty selection', async () => {
    const findMany = jest.fn();
    const database = { client: { audioTrack: { findMany } } } as unknown as DatabaseService;
    expect(await new PrismaAudioFinalQuery(database).findReady([])).toEqual([]);
    expect(findMany).not.toHaveBeenCalled();
  });
});

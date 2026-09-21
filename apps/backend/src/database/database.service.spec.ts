import { DatabaseUnavailableError } from './database.error';
import {
  DatabaseClient,
  DatabaseService,
} from './database.service';

function createClient(
  overrides: Partial<DatabaseClient> = {},
): DatabaseClient {
  return {
    $connect: jest.fn().mockResolvedValue(undefined),
    $disconnect: jest.fn().mockResolvedValue(undefined),
    $queryRawUnsafe: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    ...overrides,
  };
}

describe('DatabaseService', () => {
  it('connects when its module initializes', async () => {
    const client = createClient();
    const service = new DatabaseService(client as never);

    await service.onModuleInit();

    expect(client.$connect).toHaveBeenCalledTimes(1);
  });

  it('maps connection failures without exposing dependency details', async () => {
    const secret = 'postgresql://user:secret@database/story';
    const client = createClient({
      $connect: jest.fn().mockRejectedValue(new Error(secret)),
    });
    const service = new DatabaseService(client as never);

    await expect(service.onModuleInit()).rejects.toEqual(
      new DatabaseUnavailableError(),
    );
    await expect(service.onModuleInit()).rejects.not.toThrow(secret);
  });

  it('disconnects when its module is destroyed', async () => {
    const client = createClient();
    const service = new DatabaseService(client as never);

    await service.onModuleDestroy();

    expect(client.$disconnect).toHaveBeenCalledTimes(1);
  });

  it('executes the connectivity probe', async () => {
    const client = createClient();
    const service = new DatabaseService(client as never);

    await service.probe();

    expect(client.$queryRawUnsafe).toHaveBeenCalledWith('SELECT 1');
  });

  it('maps probe failures without exposing dependency details', async () => {
    const client = createClient({
      $queryRawUnsafe: jest
        .fn()
        .mockRejectedValue(new Error('host=private-database password=secret')),
    });
    const service = new DatabaseService(client as never);

    await expect(service.probe()).rejects.toEqual(
      new DatabaseUnavailableError(),
    );
  });

  it('fails a probe that exceeds its configured bound', async () => {
    jest.useFakeTimers();
    const client = createClient({
      $queryRawUnsafe: jest.fn().mockReturnValue(new Promise(() => undefined)),
    });
    const service = new DatabaseService(client as never);
    const result = service.probe(2_000);
    const expectation = expect(result).rejects.toEqual(
      new DatabaseUnavailableError(),
    );

    await jest.advanceTimersByTimeAsync(2_000);

    await expectation;
    jest.useRealTimers();
  });
});

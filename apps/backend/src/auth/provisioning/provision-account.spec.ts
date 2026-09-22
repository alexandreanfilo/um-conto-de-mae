import { DatabaseService } from '../../database/database.service';
import {
  ProvisionAccountCommandDependencies,
  runProvisionAccount,
} from './provision-account';

function createDependencies() {
  const database = {
    onModuleDestroy: jest.fn().mockResolvedValue(undefined),
    onModuleInit: jest.fn().mockResolvedValue(undefined),
  } as unknown as DatabaseService;
  const execute = jest.fn().mockResolvedValue(undefined);
  const output = { stderr: '', stdout: '' };
  const dependencies: ProvisionAccountCommandDependencies = {
    createDatabase: jest.fn(() => database),
    createProvisioner: jest.fn(() => ({ execute })),
    readPassword: jest.fn().mockResolvedValue('valid-password'),
    writeFailure: jest.fn(() => {
      output.stderr += 'Account provisioning failed.\n';
    }),
    writeSuccess: jest.fn(() => {
      output.stdout += 'Account created.\n';
    }),
  };
  return { database, dependencies, execute, output };
}

describe('runProvisionAccount', () => {
  it('contains cleanup failures inside the generic command boundary', async () => {
    const secret = 'postgresql://admin:fixture-secret@database/story';
    const { database, dependencies, output } = createDependencies();
    jest.mocked(database.onModuleDestroy).mockRejectedValue(new Error(secret));

    await expect(
      runProvisionAccount(
        ['--email', 'parent@example.com', '--role', 'PARENT'],
        'postgresql://database/story',
        dependencies,
      ),
    ).resolves.toBe(1);
    expect(output).toEqual({
      stderr: 'Account provisioning failed.\n',
      stdout: '',
    });
    expect(JSON.stringify(output)).not.toContain(secret);
    expect(dependencies.writeSuccess).not.toHaveBeenCalled();
  });
});

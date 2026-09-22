import { DatabaseService } from '../../database/database.service';
import { AccountAlreadyExistsError } from '../infrastructure/accounts/account-repository';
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
  it('provisions with parsed arguments and reports success after cleanup', async () => {
    const { database, dependencies, execute, output } = createDependencies();

    await expect(
      runProvisionAccount(
        ['--email', 'parent@example.com', '--role', 'PARENT'],
        'postgresql://database/story',
        dependencies,
      ),
    ).resolves.toBe(0);
    expect(dependencies.createDatabase).toHaveBeenCalledWith(
      'postgresql://database/story',
    );
    expect(database.onModuleInit).toHaveBeenCalledTimes(1);
    expect(execute).toHaveBeenCalledWith({
      email: 'parent@example.com',
      password: 'valid-password',
      role: 'PARENT',
    });
    expect(database.onModuleDestroy).toHaveBeenCalledTimes(1);
    expect(output).toEqual({ stderr: '', stdout: 'Account created.\n' });
  });

  it('rejects invalid arguments before reading credentials or opening the database', async () => {
    const { dependencies, output } = createDependencies();

    await expect(
      runProvisionAccount(
        ['--email', 'parent@example.com', '--password', 'secret'],
        'postgresql://database/story',
        dependencies,
      ),
    ).resolves.toBe(1);
    expect(dependencies.readPassword).not.toHaveBeenCalled();
    expect(dependencies.createDatabase).not.toHaveBeenCalled();
    expect(output).toEqual({
      stderr: 'Account provisioning failed.\n',
      stdout: '',
    });
    expect(JSON.stringify(output)).not.toContain('secret');
  });

  it('maps dependency startup failures without exposing their details', async () => {
    const secret = 'postgresql://admin:fixture-secret@database/story';
    const { dependencies, output } = createDependencies();
    jest.mocked(dependencies.createDatabase).mockImplementation(() => {
      throw new Error(secret);
    });

    await expect(
      runProvisionAccount(
        ['--email', 'parent@example.com', '--role', 'PARENT'],
        secret,
        dependencies,
      ),
    ).resolves.toBe(1);
    expect(output).toEqual({
      stderr: 'Account provisioning failed.\n',
      stdout: '',
    });
    expect(JSON.stringify(output)).not.toContain(secret);
  });

  it('maps duplicate failures and still closes the database', async () => {
    const password = 'replacement-password';
    const { database, dependencies, execute, output } = createDependencies();
    jest.mocked(dependencies.readPassword).mockResolvedValue(password);
    execute.mockRejectedValue(new AccountAlreadyExistsError());

    await expect(
      runProvisionAccount(
        ['--email', 'parent@example.com', '--role', 'ADMIN'],
        'postgresql://database/story',
        dependencies,
      ),
    ).resolves.toBe(1);
    expect(database.onModuleDestroy).toHaveBeenCalledTimes(1);
    expect(output).toEqual({
      stderr: 'Account provisioning failed.\n',
      stdout: '',
    });
    expect(JSON.stringify(output)).not.toContain(password);
  });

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

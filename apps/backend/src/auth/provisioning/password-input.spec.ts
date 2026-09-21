import { PassThrough } from 'node:stream';

import { readPassword } from './password-input';

describe('readPassword', () => {
  it('reads a piped password without trimming meaningful whitespace', async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const result = readPassword(input, output);

    input.end(' secret with spaces \n');

    await expect(result).resolves.toBe(' secret with spaces ');
  });

  it('masks terminal input and restores terminal mode', async () => {
    const input = new PassThrough() as PassThrough & {
      isTTY: boolean;
      setRawMode: jest.Mock;
    };
    input.isTTY = true;
    input.setRawMode = jest.fn();
    const output = new PassThrough();
    let rendered = '';
    output.on('data', (chunk) => {
      rendered += chunk.toString();
    });
    const result = readPassword(input, output);

    input.write('secret\n');

    await expect(result).resolves.toBe('secret');
    expect(rendered).toBe('Password: ******\n');
    expect(rendered).not.toContain('secret');
    expect(input.setRawMode.mock.calls).toEqual([[true], [false]]);
  });
});

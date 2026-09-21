import { Readable, Writable } from 'node:stream';

interface TerminalInput extends Readable {
  isTTY?: boolean;
  setRawMode?(enabled: boolean): void;
}

async function readFromPipe(input: Readable): Promise<string> {
  let password = '';
  input.setEncoding('utf8');
  for await (const chunk of input) {
    password += chunk;
  }
  return password.replace(/\r?\n$/, '');
}

export async function readPassword(
  input: TerminalInput,
  output: Writable,
): Promise<string> {
  if (!input.isTTY) {
    return readFromPipe(input);
  }

  output.write('Password: ');
  input.setEncoding('utf8');
  input.setRawMode?.(true);
  input.resume();

  return new Promise<string>((resolve, reject) => {
    let password = '';

    const finish = (error?: Error) => {
      input.off('data', onData);
      input.setRawMode?.(false);
      input.pause();
      output.write('\n');
      if (error !== undefined) {
        reject(error);
      } else {
        resolve(password);
      }
    };

    const onData = (chunk: string | Buffer) => {
      for (const character of chunk.toString()) {
        if (character === '\u0003') {
          finish(new Error('Password input cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          finish();
          return;
        }
        if (character === '\u007f' || character === '\b') {
          if (password.length > 0) {
            password = password.slice(0, -1);
            output.write('\b \b');
          }
          continue;
        }
        password += character;
        output.write('*');
      }
    };

    input.on('data', onData);
  });
}

import { readdir, readFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { assertNoServerImports } from './server-import-policy.mjs';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = join(packageRoot, 'src');

for (const filePath of await listTypeScriptFiles(sourceRoot)) {
  const source = await readFile(filePath, 'utf8');
  assertNoServerImports(source, filePath);
}

async function listTypeScriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listTypeScriptFiles(entryPath)));
    } else if (extname(entry.name) === '.ts') {
      files.push(entryPath);
    }
  }

  return files;
}

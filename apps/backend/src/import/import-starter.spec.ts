import { resolve } from 'node:path';

import { parseStarterImportArguments } from './import-starter';

describe('starter import command arguments', () => {
  it('accepts the separator forwarded by pnpm before the ADMIN email and manifest', () => {
    expect(parseStarterImportArguments(['--', '--email', 'admin@example.test', '--manifest', 'assets/catalog/manifest.json']))
      .toEqual({ email: 'admin@example.test', manifestPath: resolve('assets/catalog/manifest.json'), developmentPreview: false });
  });

  it('accepts explicit development preview after the separator', () => {
    expect(parseStarterImportArguments(['--', '--email', 'admin@example.test', '--manifest', 'assets/catalog/manifest.json', '--development-preview']).developmentPreview)
      .toBe(true);
  });

  it('rejects an unknown option instead of silently ignoring it', () => {
    expect(() => parseStarterImportArguments(['--', '--email', 'admin@example.test', '--manifest', 'manifest.json', '--unknown']))
      .toThrow('Invalid import arguments.');
  });
});

import assert from 'node:assert/strict';
import test from 'node:test';

import { assertNoServerImports } from './server-import-policy.mjs';

test('accepts transport-only imports', () => {
  assert.doesNotThrow(() =>
    assertNoServerImports(
      "export type { LoginRequest } from './foundation';",
      'index.ts',
    ),
  );
});

test('rejects server-only imports', () => {
  assert.throws(
    () =>
      assertNoServerImports(
        "import { PrismaClient } from '@prisma/client';",
        'invalid.ts',
      ),
    /Server-only import found in invalid\.ts\./,
  );
});

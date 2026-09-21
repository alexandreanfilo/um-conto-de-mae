import { isAbsolute, win32 } from 'node:path';

import { InvalidStorageKeyError } from './audio-storage';

export function assertSafeStorageKey(key: string): void {
  const segments = key.split(/[\\/]/);
  if (
    key.length === 0 ||
    isAbsolute(key) ||
    win32.isAbsolute(key) ||
    segments.some(
      (segment) => segment === '' || segment === '.' || segment === '..',
    )
  ) {
    throw new InvalidStorageKeyError();
  }
}

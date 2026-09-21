import { InvalidStorageKeyError } from './audio-storage';
import { assertSafeStorageKey } from './storage-key-policy';

describe('assertSafeStorageKey', () => {
  it('accepts a nested relative object key', () => {
    expect(() => assertSafeStorageKey('objects/ab/opaque-id')).not.toThrow();
  });

  it.each([
    ['', 'an empty key'],
    ['/outside/audio.mp3', 'a POSIX absolute path'],
    ['C:\\outside\\audio.mp3', 'a Windows absolute path'],
    ['../outside.mp3', 'leading traversal'],
    ['objects/../outside.mp3', 'nested traversal'],
    ['objects/./audio.mp3', 'a current-directory segment'],
    ['objects//audio.mp3', 'an empty segment'],
    ['objects\\..\\outside.mp3', 'backslash traversal'],
  ])('rejects %s (%s)', (key) => {
    expect(() => assertSafeStorageKey(key)).toThrow(InvalidStorageKeyError);
  });
});

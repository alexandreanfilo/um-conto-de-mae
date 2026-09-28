import { parseByteRange, UnsatisfiableByteRangeError } from './byte-range';

describe('single byte range', () => {
  it.each([
    ['bytes=0-3', { start: 0, end: 3 }],
    ['bytes=4-', { start: 4, end: 9 }],
    ['bytes=-3', { start: 7, end: 9 }],
    ['bytes=-20', { start: 0, end: 9 }],
    ['bytes=8-20', { start: 8, end: 9 }],
  ])('maps %s to the exact inclusive bytes', (header, expected) => {
    expect(parseByteRange(header as string, 10)).toEqual(expected);
  });

  it.each(['bytes=10-', 'bytes=8-7', 'bytes=-0', 'bytes=0-1,3-4',
    'bytes=', 'items=0-1', 'bytes=999999999999999999999-'])(
    'rejects unsatisfiable or multipart range %s', (header) => {
      expect(() => parseByteRange(header, 10)).toThrow(UnsatisfiableByteRangeError);
    },
  );
});

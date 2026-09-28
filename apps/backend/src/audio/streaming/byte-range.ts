export interface ByteRange { start: number; end: number }

export class UnsatisfiableByteRangeError extends Error {
  constructor() { super('The requested byte range is not satisfiable.'); }
}

export function parseByteRange(header: string, size: number): ByteRange {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || size <= 0 || (!match[1] && !match[2])) throw new UnsatisfiableByteRangeError();
  let start: number;
  let end: number;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix < 1) throw new UnsatisfiableByteRangeError();
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : size - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || end < start) {
      throw new UnsatisfiableByteRangeError();
    }
    end = Math.min(end, size - 1);
  }
  return { start, end };
}

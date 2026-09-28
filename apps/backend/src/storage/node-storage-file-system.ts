import { createReadStream, createWriteStream } from 'node:fs';
import { lstat, mkdir, rename, rm } from 'node:fs/promises';
import { dirname, parse, relative, resolve, sep } from 'node:path';
import { Readable, Writable } from 'node:stream';

import {
  AudioObjectStat,
  InvalidStorageKeyError,
  StorageNotFoundError,
} from './audio-storage';
import { assertSafeStorageKey } from './storage-key-policy';
import { StorageFileSystem } from './storage-file-system';

interface FileMetadata {
  isDirectory(): boolean;
  isFile(): boolean;
  isSymbolicLink(): boolean;
  size: number;
}

export interface NodeStorageOperations {
  createReadStream(path: string, options?: { start: number; end: number }): Readable;
  createWriteStream(path: string, options: { flags: string }): Writable;
  lstat(path: string): Promise<FileMetadata>;
  mkdir(path: string, options: { recursive: true }): Promise<unknown>;
  rename(source: string, destination: string): Promise<void>;
  rm(path: string, options?: { force: boolean }): Promise<void>;
}

const nodeStorageOperations: NodeStorageOperations = {
  createReadStream,
  createWriteStream,
  lstat,
  mkdir,
  rename,
  rm,
};

export class NodeStorageFileSystem implements StorageFileSystem {
  private readonly root: string;

  public constructor(
    root: string,
    private readonly operations: NodeStorageOperations = nodeStorageOperations,
  ) {
    this.root = resolve(root);
  }

  public async prepareWrite(
    finalKey: string,
    temporaryKey: string,
  ): Promise<void> {
    const finalPath = this.resolveKey(finalKey);
    const temporaryPath = this.resolveKey(temporaryKey);
    await this.ensureRoot();
    await this.assertNoSymlinks(dirname(finalPath), true);
    await this.operations.mkdir(dirname(finalPath), { recursive: true });
    await this.assertNoSymlinks(dirname(finalPath), false);
    await this.assertAbsentOrRegular(finalPath);
    await this.assertAbsentOrRegular(temporaryPath);
  }

  public async createWriteStream(key: string): Promise<Writable> {
    const path = this.resolveKey(key);
    await this.assertRootIsSafe();
    await this.assertNoSymlinks(path, true);
    return this.operations.createWriteStream(path, { flags: 'wx' });
  }

  public async publish(temporaryKey: string, finalKey: string): Promise<void> {
    await this.assertRootIsSafe();
    await this.operations.rename(
      this.resolveKey(temporaryKey),
      this.resolveKey(finalKey),
    );
  }

  public async removeTemporary(key: string): Promise<void> {
    await this.assertRootIsSafe();
    await this.operations.rm(this.resolveKey(key), { force: true });
  }

  public async createReadStream(key: string, range?: { start: number; end: number }): Promise<Readable> {
    const path = this.resolveKey(key);
    await this.assertRootIsSafe();
    await this.assertExistingSafePath(path);
    return range === undefined ? this.operations.createReadStream(path) :
      this.operations.createReadStream(path, range);
  }

  public async stat(key: string): Promise<AudioObjectStat> {
    const path = this.resolveKey(key);
    await this.assertRootIsSafe();
    await this.assertExistingSafePath(path);
    const metadata = await this.operations.lstat(path);
    return { sizeBytes: metadata.size };
  }

  public async delete(key: string): Promise<void> {
    const path = this.resolveKey(key);
    try {
      await this.assertRootIsSafe();
      await this.assertExistingSafePath(path);
      await this.operations.rm(path);
    } catch (error) {
      if (error instanceof StorageNotFoundError) {
        return;
      }
      throw error;
    }
  }

  private resolveKey(key: string): string {
    assertSafeStorageKey(key);
    const path = resolve(this.root, key);
    if (!path.startsWith(`${this.root}${sep}`)) {
      throw new InvalidStorageKeyError();
    }
    return path;
  }

  private async ensureRoot(): Promise<void> {
    await this.assertRootIsSafe(true);
    await this.operations.mkdir(this.root, { recursive: true });
    await this.assertRootIsSafe();
  }

  private async assertRootIsSafe(allowMissing = false): Promise<void> {
    const fileSystemRoot = parse(this.root).root;
    const segments = relative(fileSystemRoot, this.root)
      .split(sep)
      .filter(Boolean);
    let current = fileSystemRoot;

    try {
      for (const [index, segment] of segments.entries()) {
        current = resolve(current, segment);
        const metadata = await this.operations.lstat(current);
        if (metadata.isSymbolicLink()) {
          throw new InvalidStorageKeyError();
        }
        if (index === segments.length - 1 && !metadata.isDirectory()) {
          throw new InvalidStorageKeyError();
        }
      }
    } catch (error) {
      if (isMissingFileError(error)) {
        if (allowMissing) {
          return;
        }
        throw new StorageNotFoundError();
      }
      throw error;
    }
  }

  private async assertExistingSafePath(path: string): Promise<void> {
    try {
      await this.assertNoSymlinks(path, false);
      const metadata = await this.operations.lstat(path);
      if (!metadata.isFile()) {
        throw new StorageNotFoundError();
      }
    } catch (error) {
      if (isMissingFileError(error)) {
        throw new StorageNotFoundError();
      }
      throw error;
    }
  }

  private async assertAbsentOrRegular(path: string): Promise<void> {
    try {
      const metadata = await this.operations.lstat(path);
      if (metadata.isSymbolicLink() || !metadata.isFile()) {
        throw new InvalidStorageKeyError();
      }
    } catch (error) {
      if (!isMissingFileError(error)) {
        throw error;
      }
    }
  }

  private async assertNoSymlinks(
    path: string,
    allowMissing: boolean,
  ): Promise<void> {
    const relative = path.slice(this.root.length).split(sep).filter(Boolean);
    let current = this.root;

    for (const segment of relative) {
      current = resolve(current, segment);
      try {
        const metadata = await this.operations.lstat(current);
        if (metadata.isSymbolicLink()) {
          throw new InvalidStorageKeyError();
        }
      } catch (error) {
        if (allowMissing && isMissingFileError(error)) {
          return;
        }
        throw error;
      }
    }
  }
}

function isMissingFileError(error: unknown): error is NodeJS.ErrnoException {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as NodeJS.ErrnoException).code === 'ENOENT'
  );
}

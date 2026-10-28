import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { URL } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(
  new URL('../src/features/player/playback-adapter.ts', import.meta.url),
  'utf8',
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

class FakeAudio {
  static instances = [];
  listeners = new Map();
  currentTime = 0;
  duration = 107;
  paused = true;
  ended = false;
  error = null;
  readyState = 4;
  networkState = 1;
  src = '';
  constructor() {
    FakeAudio.instances.push(this);
  }
  addEventListener(name, callback) {
    this.listeners.set(name, callback);
  }
  removeEventListener(name) {
    this.listeners.delete(name);
  }
  emit(name) {
    this.listeners.get(name)?.();
  }
  load() {
    this.currentTime = 0;
    this.ended = false;
    this.emit('loadedmetadata');
  }
  async play() {
    this.paused = false;
    this.ended = false;
    this.emit('playing');
  }
  pause() {
    this.paused = true;
    this.emit('pause');
  }
  removeAttribute(name) {
    if (name === 'src') this.src = '';
  }
}

function loadAdapter(platform, nativePlayer = null) {
  const module = { exports: {} };
  vm.runInNewContext(compiled, {
    module,
    exports: module.exports,
    Audio: FakeAudio,
    require(name) {
      if (name === 'react-native') return { Platform: { OS: platform } };
      if (name === 'expo-audio')
        return {
          createAudioPlayer: () => nativePlayer,
          setAudioModeAsync: async () => {},
        };
      throw new Error(`Unexpected import: ${name}`);
    },
  });
  return module.exports;
}

const metadata = { title: 'Test story', artist: 'Test narrator' };

test('web adapter reuses one audio instance across story selection', async () => {
  const { createPlaybackAdapter } = loadAdapter('web');
  const statuses = [];
  const initialCount = FakeAudio.instances.length;
  const adapter = createPlaybackAdapter((status) => statuses.push(status));
  adapter.load('https://example.test/first.mp3', metadata);
  await adapter.play();
  assert.equal(statuses.at(-1).playing, true);
  adapter.pause();
  assert.equal(statuses.at(-1).playing, false);
  adapter.load('https://example.test/second.mp3', metadata);
  assert.equal(FakeAudio.instances.length, initialCount + 1);
  assert.equal(statuses.at(-1).position, 0);
  assert.equal(statuses.at(-1).ended, false);
  adapter.dispose();
});

test('web completion is distinct from pause and replay starts at zero', async () => {
  const { createPlaybackAdapter } = loadAdapter('web');
  let latest;
  const adapter = createPlaybackAdapter((status) => {
    latest = status;
  });
  adapter.load('https://example.test/story.mp3', metadata);
  const audio = FakeAudio.instances.at(-1);
  audio.currentTime = 107;
  audio.ended = true;
  audio.paused = true;
  audio.emit('ended');
  assert.equal(latest.ended, true);
  assert.equal(latest.playing, false);
  await adapter.play();
  assert.equal(audio.currentTime, 0);
  assert.equal(latest.ended, false);
  assert.equal(latest.playing, true);
  adapter.dispose();
});

test('web seek preserves position and disposal detaches all event listeners', async () => {
  const { createPlaybackAdapter } = loadAdapter('web');
  let latest;
  const adapter = createPlaybackAdapter((status) => {
    latest = status;
  });
  adapter.load('https://example.test/story.mp3', metadata);
  await adapter.seek(42);
  assert.equal(latest.position, 42);
  const audio = FakeAudio.instances.at(-1);
  adapter.dispose();
  assert.equal(audio.listeners.size, 0);
  assert.equal(audio.src, '');
});

test('web media failures and buffering are reported explicitly', () => {
  const { createPlaybackAdapter } = loadAdapter('web');
  let latest;
  const adapter = createPlaybackAdapter((status) => {
    latest = status;
  });
  const audio = FakeAudio.instances.at(-1);
  audio.networkState = 2;
  audio.readyState = 1;
  audio.emit('waiting');
  assert.equal(latest.loading, true);
  audio.error = { code: 4 };
  audio.emit('error');
  assert.equal(latest.error, true);
  assert.equal(latest.playing, false);
  adapter.dispose();
});

test('native completion persists through paused updates and replay seeks to zero', async () => {
  let report;
  const seeks = [];
  const player = {
    addListener(_name, callback) {
      report = callback;
      return { remove() {} };
    },
    pause() {},
    clearLockScreenControls() {},
    replace() {},
    setActiveForLockScreen() {},
    remove() {},
    async seekTo(position) {
      seeks.push(position);
    },
    play() {
      report({
        currentTime: 0,
        duration: 107,
        playing: true,
        isBuffering: false,
        isLoaded: true,
        error: null,
        didJustFinish: false,
      });
    },
  };
  const { createPlaybackAdapter } = loadAdapter('android', player);
  let latest;
  const adapter = createPlaybackAdapter((status) => {
    latest = status;
  });
  adapter.load('test.mp3', metadata);
  const paused = {
    currentTime: 107,
    duration: 107,
    playing: false,
    isLoaded: true,
    isBuffering: false,
    error: null,
  };
  report({ ...paused, didJustFinish: true });
  assert.equal(latest.ended, true);
  report({ ...paused, didJustFinish: false });
  assert.equal(latest.ended, true);
  await adapter.play();
  assert.deepEqual(seeks, [0]);
  assert.equal(latest.playing, true);
  assert.equal(latest.ended, false);
  adapter.dispose();
});

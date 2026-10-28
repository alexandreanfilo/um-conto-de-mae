import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { URL } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';

function load(path, dependencies = {}) {
  const module = { exports: {} };
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  vm.runInNewContext(compiled, {
    module,
    exports: module.exports,
    require: (name) => {
      if (!(name in dependencies))
        throw new Error(`Unexpected dependency: ${name}`);
      return dependencies[name];
    },
  });
  return module.exports;
}

const locale = load('../src/locales/pt-BR.ts');
const { playbackAction } = load(
  '../src/features/player/playback-presentation.ts',
  {
    '../../locales/pt-BR': locale,
  },
);
const base = {
  loading: false,
  playing: false,
  ended: false,
  error: false,
  position: 0,
  duration: 107,
};
const cases = [
  [
    'unselected story offers first listen',
    null,
    'listenToStory',
    'play',
    false,
  ],
  ['paused story offers resume', base, 'playAudio', 'play', false],
  [
    'playing story offers pause',
    { ...base, playing: true },
    'pauseAudio',
    'pause',
    false,
  ],
  [
    'initial loading prevents repeated play',
    { ...base, loading: true },
    'audioLoading',
    'play',
    true,
  ],
  [
    'buffering playback still permits pause',
    { ...base, playing: true, loading: true },
    'pauseAudio',
    'pause',
    false,
  ],
  [
    'completed story offers replay',
    { ...base, ended: true },
    'replayStory',
    'rotate-ccw',
    false,
  ],
  [
    'failure offers retry even with stale loading and completion',
    { ...base, error: true, loading: true, ended: true },
    'retryAudio',
    'rotate-ccw',
    false,
  ],
];
for (const [name, status, key, icon, disabled] of cases) {
  test(name, () => {
    const result = playbackAction(status);
    assert.equal(result.label, locale.ptBR[key]);
    assert.equal(result.icon, icon);
    assert.equal(result.disabled, disabled);
  });
}

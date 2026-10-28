import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { URL } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(
  new URL('../assets/brand/story-family.ts', import.meta.url),
  'utf8',
);
const svg = readFileSync(
  new URL('../assets/brand/story-family.svg', import.meta.url),
  'utf8',
).trim();

test('bundled brand vector matches its editable SVG source', () => {
  const module = { exports: {} };
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  vm.runInNewContext(compiled, { module, exports: module.exports });
  assert.equal(module.exports.storyFamilySvg, svg);
});

test('brand remains a local vector rather than a raster or remote resource', () => {
  assert.match(svg, /viewBox="0 0 320 400"/u);
  assert.equal([...svg.matchAll(/<path\s/gu)].length, 21);
  assert.doesNotMatch(svg, /<image|data:image|<script|href=|<foreignObject/iu);
});

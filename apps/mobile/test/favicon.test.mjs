import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { URL } from 'node:url';

const config = JSON.parse(
  readFileSync(new URL('../app.json', import.meta.url), 'utf8'),
);
const svg = readFileSync(
  new URL('../assets/brand/favicon.svg', import.meta.url),
  'utf8',
);
const png = readFileSync(
  new URL('../assets/brand/favicon.png', import.meta.url),
);

test('Expo web uses the local branded favicon', () => {
  assert.equal(config.expo.web.favicon, './assets/brand/favicon.png');
});

test('favicon vector is minimal and uses the brand palette', () => {
  assert.match(svg, /viewBox="0 0 256 256"/u);
  for (const color of ['#40624C', '#FFF8EB', '#E8A48B'])
    assert.ok(svg.includes(color));
  assert.equal([...svg.matchAll(/<path\s/gu)].length, 3);
  assert.doesNotMatch(svg, /<image|data:image|<script|href=|<foreignObject/iu);
});

test('favicon source is a 512 pixel PNG', () => {
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), 512);
  assert.equal(png.readUInt32BE(20), 512);
});

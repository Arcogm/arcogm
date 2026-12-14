import test from 'node:test';
import assert from 'node:assert/strict';
import { sprite, pixelText, textWidth, svgDoc } from '../scripts/lib/pixel.mjs';

test('horizontal runs merge into one shape', () => {
  const out = sprite(['aaa'], { a: '#fff' }, 0, 0, 1);
  assert.equal((out.match(/M/g) || []).length, 1);
});

test('unknown glyphs render as a question mark', () => {
  assert.equal(pixelText('日', 0, 0), pixelText('?', 0, 0));
});

test('text width excludes the trailing gap', () => {
  assert.equal(textWidth('AB', 2), 22);
});

test('documents escape titles and respect reduced motion', () => {
  const svg = svgDoc({ width: 10, height: 10, title: 'A & <B>', body: '' });
  assert.match(svg, /<title>A &amp; &lt;B&gt;<\/title>/);
  assert.match(svg, /role="img"/);
  assert.match(svg, /prefers-reduced-motion/);
});

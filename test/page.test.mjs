import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';

const names = ['title', 'materia', 'quest-chemlab', 'quest-phmap', 'quest-unicruise', 'quest-archipelago', 'quest-portfolio', 'quest-more', 'savepoint'];
const tech = ['JavaScript', 'TypeScript', 'PHP', 'MySQL', 'C#', 'Python', 'HTML5', 'CSS3', 'Unity', 'Android', 'Blender', 'Cloudflare', 'Vite', 'Leaflet', 'Git', 'GitHub'];

for (const n of names) {
  test(`${n}.svg is self-contained`, () => {
    const path = `assets/${n}.svg`;
    const svg = readFileSync(path, 'utf8');
    assert.ok(statSync(path).size < 300 * 1024);
    assert.match(svg, /width="840"/);
    assert.match(svg, /prefers-reduced-motion/);
    assert.doesNotMatch(svg, /<script|<text|<foreignObject|NaN|undefined/);
    assert.doesNotMatch(svg.replaceAll('http://www.w3.org/2000/svg', ''), /https?:/);
  });
}

test('materia lists every technology', () => {
  const title = readFileSync('assets/materia.svg', 'utf8').match(/<title>(.*?)<\/title>/)[1];
  for (const t of tech) assert.ok(title.includes(t), t);
});

test('README assets exist, images have alt text, project links survive', () => {
  const md = readFileSync('README.md', 'utf8');
  const imgs = md.match(/<img[^>]+>/g);
  for (const i of imgs) assert.match(i, /alt="[^"]+"/, i);
  for (const [, src] of md.matchAll(/src="(assets\/[^"]+)"/g)) assert.ok(existsSync(src), src);
  for (const u of ['chemlab-ar', 'ph-live-map', 'unicruise', '?tab=repositories'.slice(1)]) assert.ok(md.includes(u), u);
  for (const u of ['archipelago-1898.retro-pixel-portfolio.workers.dev', 'jdcaladiao-portfolio.pages.dev']) assert.ok(md.includes(u), u);
  // Both repos are private: link to the live sites, never to their source.
  assert.doesNotMatch(md, /github\.com\/Arcogm\/(archipelago-1898|portfolio)\b/);
  assert.doesNotMatch(md, /capsule-render|readme-typing|streak-stats|summary-cards|snake/);
});

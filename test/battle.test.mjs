import test from 'node:test';
import assert from 'node:assert/strict';
import { planBattle, renderBattle } from '../scripts/lib/battle.mjs';

const DAY = 86400000;
export function makeDays(n, countFor, start = '2025-12-14') {
  const t0 = Date.parse(start);
  const first = new Date(t0).getUTCDay();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(t0 + i * DAY);
    const count = countFor(i);
    return {
      date: d.toISOString().slice(0, 10), count,
      level: count === 0 ? 0 : Math.min(4, Math.ceil(count / 5)),
      week: Math.floor((first + i) / 7), weekday: d.getUTCDay(),
    };
  });
}
const monsters = svg => (svg.match(/class="mon /g) || []).length;

test('fights run in date order and total every contribution', () => {
  const plan = planBattle(makeDays(100, i => (i % 10 === 0 ? i + 1 : 0)).reverse());
  const dates = plan.fights.map(f => f.date);
  assert.deepEqual(dates, [...dates].sort());
  assert.equal(plan.fights.length, 10);
  assert.equal(plan.total, 460);
});

test('a full year keeps the 24 biggest days within 45 seconds and 300 KB', () => {
  const days = makeDays(365, i => i + 1);
  const plan = planBattle(days);
  assert.equal(plan.fights.length, 24);
  assert.equal(Math.min(...plan.fights.map(f => f.count)), 342);
  assert.equal(plan.sweeps.length, 341);
  assert.ok(plan.duration <= 45);
  const svg = renderBattle(days);
  assert.ok(Buffer.byteLength(svg) < 300 * 1024, `${Buffer.byteLength(svg)} bytes`);
  assert.equal(monsters(svg), 24);
});

test('an empty year is a quiet field', () => {
  const svg = renderBattle(makeDays(365, () => 0));
  assert.equal(monsters(svg), 0);
  assert.match(svg, /NO ENCOUNTERS YET/);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
});

test('partial first weeks and 54-week years stay inside the frame', () => {
  const days = makeDays(372, () => 1, '2025-12-13');
  assert.equal(days.at(-1).week, 53);
  const svg = renderBattle(days);
  const cells = [...svg.matchAll(/data-c="(\d+)-(\d+)" x="([\d.]+)" y="([\d.]+)"/g)];
  assert.equal(cells.length, 372);
  const rows = new Map();
  for (const [, , wd, x, y] of cells) {
    assert.ok(+x >= 16 && +x + 11 <= 824, `x ${x}`);
    if (rows.has(wd)) assert.equal(rows.get(wd), y); else rows.set(wd, y);
  }
  assert.equal(rows.size, 7);
});

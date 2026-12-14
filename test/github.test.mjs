import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseProfile } from '../scripts/lib/github.mjs';
import { renderStatus } from '../scripts/lib/status.mjs';

const day = (date, contributionCount, contributionLevel, weekday) => ({ date, contributionCount, contributionLevel, weekday });
const fixture = () => ({ data: { user: {
  login: 'Arcogm',
  followers: { totalCount: 3 },
  repositories: { totalCount: 4, nodes: [
    { name: 'arcogm', languages: { edges: [{ size: 9000, node: { name: 'JavaScript' } }] } },
    { name: 'app', languages: { edges: [{ size: 300, node: { name: 'C & <X>' } }, { size: 100, node: { name: 'CSS' } }] } },
  ] },
  contributionsCollection: { contributionCalendar: { totalContributions: 10, weeks: [{ contributionDays: [
    day('2026-01-04', 1, 'FIRST_QUARTILE', 0), day('2026-01-05', 2, 'SECOND_QUARTILE', 1),
    day('2026-01-06', 0, 'NONE', 2), day('2026-01-07', 3, 'THIRD_QUARTILE', 3), day('2026-01-08', 4, 'FOURTH_QUARTILE', 4),
  ] }] } },
} } });

test('parses levels, streak and languages, leaving out the profile repo', () => {
  const p = parseProfile(fixture());
  assert.deepEqual(p.days.map(d => d.level), [1, 2, 0, 3, 4]);
  assert.equal(p.streak, 2);
  assert.equal(p.total, 10);
  assert.deepEqual(p.languages, [{ name: 'C & <X>', share: 0.75 }, { name: 'CSS', share: 0.25 }]);
});

test('GraphQL errors and missing users throw', () => {
  assert.throws(() => parseProfile({ errors: [{ message: 'bad' }] }), /bad/);
  assert.throws(() => parseProfile({ data: { user: null } }), /not found/i);
});

test('status renders with odd or no languages', () => {
  const p = parseProfile(fixture());
  assert.doesNotMatch(renderStatus(p), /<X>/);
  assert.match(renderStatus(p), /best streak in that time 2 days/);
  assert.doesNotMatch(renderStatus({ ...p, languages: [] }), /NaN|undefined/);
});

test('without a token the generator fails before writing', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'live-'));
  const env = { ...process.env }; delete env.GITHUB_TOKEN;
  const r = spawnSync(process.execPath, [resolve('scripts/generate-live.mjs')], { cwd, env, encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /GITHUB_TOKEN/);
  assert.equal(existsSync(join(cwd, 'dist')), false);
});

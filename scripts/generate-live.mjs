// Builds the two SVGs that show live GitHub data. Run by .github/workflows/battle.yml.
import { mkdirSync, writeFileSync } from 'node:fs';
import { renderBattle } from './lib/battle.mjs';
import { fetchProfile } from './lib/github.mjs';
import { renderStatus } from './lib/status.mjs';

try {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set');
  const profile = await fetchProfile(process.env.PROFILE_LOGIN || 'Arcogm', token);
  // Render everything first: a failure must leave the published images alone.
  const files = { 'battle.svg': renderBattle(profile.days), 'status.svg': renderStatus(profile) };
  mkdirSync('dist', { recursive: true });
  for (const [name, svg] of Object.entries(files)) writeFileSync(`dist/${name}`, svg);
  console.log(`${profile.total} contributions, ${profile.days.filter(d => d.count).length} active days`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}

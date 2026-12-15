// Draws the static panels into assets/. Run `npm run build` after changing anything here.
import { mkdirSync, writeFileSync } from 'node:fs';
import { C, cursor, flip, mirror, pixelText, raster, sprite, svgDoc, textWidth, windowFrame } from './lib/pixel.mjs';
import { FLICKER, neonFloor, rng, skyline } from './lib/scenery.mjs';
import { blade, BLADE_COLORS, HERO, HERO_COLORS } from './lib/sprites.mjs';

const W = 840;

function title() {
  const H = 400, horizon = 262;
  const r = rng(5);
  const stars = Array.from({ length: 70 }, () => `M${Math.floor(r() * 420) * 2} ${Math.floor(r() * 90) * 2}h2v2h-2z`).join('');
  const floor = neonFloor({ width: W, top: horizon, height: 78 });

  // Banded sun: whole pixel rows, with gaps widening toward the horizon.
  let sun = '';
  const cx = 420, cy = 196, R = 92;
  for (let y = -R; y < R; y += 4) {
    if (y > 0 && (y / 4) % 6 < 1 + y / 30) continue;
    const half = Math.round(Math.sqrt(R * R - (y + 2) ** 2) / 4) * 4;
    sun += `M${cx - half} ${cy + y}h${half * 2}v4h${-half * 2}z`;
  }

  const lines = ['Building websites and apps with AI models and coding agents', 'Cum Laude IT graduate, Pampanga State University', 'Open to entry-level remote roles'];
  let typed = '', css = floor.style + FLICKER, clips = '';
  lines.forEach((line, i) => {
    const w = textWidth(line) + 4, a = (i * 100) / 3, n = line.length;
    css += `@keyframes ty${i}{0%,${a.toFixed(2)}%{transform:scaleX(0);animation-timing-function:steps(${n},end)}${(a + 15).toFixed(2)}%{transform:none}${(a + 32.8).toFixed(2)}%{transform:none;animation-timing-function:step-end}${(a + 33).toFixed(2)}%,100%{transform:scaleX(0)}}`;
    clips += `<clipPath id="t${i}"><rect x="36" y="358" width="${w}" height="20" style="transform-origin:36px 0;animation:ty${i} 15s infinite${i ? ';transform:scaleX(0)' : ''}"/></clipPath>`;
    typed += `<g clip-path="url(#t${i})">${pixelText(line, 36, 361)}</g>`;
  });

  const name = (dx, dy, fill) => pixelText('JUSTIN DAVE CALADIAO', W / 2 + dx, 34 + dy, { scale: 6, fill, anchor: 'middle' });
  const hero = flip(HERO), hx = 92, hy = 188, S = 4;
  const rooftop = `<path fill="#080616" d="M0 276h224v12h-12v132h-212z"/><path fill="${C.cyan}" d="M0 276h224v2h-224z"/><path fill="#1c1547" d="M16 296h24v14h-24zM56 296h24v14h-24zM96 296h24v14h-24zM136 296h24v14h-24zM176 296h24v14h-24z"/>`;
  const menu = ['NEW GAME', 'CONTINUE', 'CONFIG'].map((t, i) => pixelText(t, 668, 178 + i * 24, { fill: i ? C.dim : C.border })).join('');

  return svgDoc({
    width: W, height: H,
    title: 'Justin Dave Caladiao. Building websites and apps with AI models and coding agents. Cum Laude IT graduate, Pampanga State University. Open to entry-level remote roles.',
    style: css + '.pick{animation:pick 1s steps(1,end) infinite}@keyframes pick{50%{transform:translateX(4px)}}.tw{animation:tw 2.4s steps(1,end) infinite}@keyframes tw{50%{opacity:.4}}',
    defs: `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0a1f"/><stop offset=".55" stop-color="#2b1060"/><stop offset="1" stop-color="#8a1c86"/></linearGradient>` +
      `<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.amber}"/><stop offset="1" stop-color="${C.magenta}"/></linearGradient>` +
      `<linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#7fe9ff"/><stop offset=".5" stop-color="#2a3bb0"/><stop offset="1" stop-color="#d9e2ff"/></linearGradient>` + clips,
    body: `<rect width="${W}" height="${horizon}" fill="url(#sky)"/><path class="tw" fill="#cdd6ff" d="${stars}"/><path fill="url(#sun)" d="${sun}"/>` +
      skyline({ seed: 41, width: W, base: horizon, min: 40, max: 120, fill: '#3a1a72', lights: ['#7a4bd1'], lit: 0.18 }) +
      skyline({ seed: 8, width: W, base: horizon, min: 20, max: 84, fill: '#120c38', lights: [C.cyan, C.amber], lit: 0.16 }) +
      floor.body + rooftop + sprite(blade(58), BLADE_COLORS, hx + 14 * S - 88, hy + 15 * S - 88, 4) + sprite(hero, HERO_COLORS, hx, hy, S) +
      name(4, 4, '#05040f') + name(2, 2, C.magenta) + name(0, 0, 'url(#chrome)') +
      windowFrame(626, 160, 190, 94) + menu + `<g class="pick">${cursor(644, 177)}</g>` +
      windowFrame(8, 346, W - 16, 46) + typed,
  });
}

// --- materia ---
const orb = (x, y, [light, mid, dark]) => sprite(raster(13, 13, (px, py) => {
  const d = Math.hypot(px - 6, py - 6);
  if (d > 6.4) return '';
  if (Math.hypot(px - 4, py - 4) < 1.5) return 'W';
  const shade = Math.hypot(px - 4, py - 3.5);
  return shade < 4 ? 'l' : shade < 6.6 ? 'm' : 'd';
}), { W: '#ffffff', l: light, m: mid, d: dark }, x, y, 2);

const GREEN = ['#9dffc4', '#2fd67b', '#0f6b4a'], PINK = ['#ffb0dc', '#ff2fa0', '#7d1560'], YELLOW = ['#fff0b0', '#ffc83d', '#8f5a12'];
const MATERIA = [
  { name: 'Languages', color: GREEN, items: ['JavaScript', 'TypeScript', 'PHP', 'MySQL', 'C#', 'Python', 'HTML5', 'CSS3'] },
  { name: 'Platforms', color: PINK, items: ['Unity', 'Android', 'Blender', 'Cloudflare'] },
  { name: 'Tools', color: YELLOW, items: ['Vite', 'Leaflet', 'Git', 'GitHub'] },
];

function materia() {
  const H = 220;
  let body = '', x = 8;
  MATERIA.forEach((group, g) => {
    const cols = Math.ceil(group.items.length / 4), w = cols === 2 ? 400 : 206;
    body += windowFrame(x, 8, w, H - 16) + pixelText(group.name, x + 20, 26, { fill: C.cyan });
    group.items.forEach((item, i) => {
      const ix = x + 20 + Math.floor(i / 4) * 188, iy = 54 + (i % 4) * 36;
      // Paired slots are linked, as in the old equipment screens.
      if (i % 2 === 0) body += `<rect x="${ix + 11}" y="${iy + 20}" width="4" height="24" fill="#7c86c4"/>`;
      body += `<rect x="${ix - 3}" y="${iy - 3}" width="32" height="32" rx="16" fill="#05040f"/><g class="orb" style="animation-delay:${(-(i * 0.7 + g * 0.5)).toFixed(1)}s">${orb(ix, iy, group.color)}</g>` + pixelText(item, ix + 40, iy + 6);
    });
    x += w + 6;
  });
  return svgDoc({
    width: W, height: H, body,
    style: '.orb{animation:orb 2.8s steps(4,end) infinite alternate}@keyframes orb{from{opacity:1}to{opacity:.6}}',
    title: `Materia: ${MATERIA.map(g => `${g.name}: ${g.items.join(', ')}`).join('. ')}.`,
  });
}

// --- quest cards ---
const FLASK = mirror(['...WWWWW', '...W....', '....W...', '....W...', '....W...', '....W...', '...W....', '..W.....', '..WGGGGG', '.WGGLGGG', '.WGGGGGG', 'WGGGGLGG', 'WGLGGGGG', 'WGGGGGGG', 'WWGGGGGG', '.WWWWWWW']);
const PIN = mirror(['....RRRR', '...RRRRR', '..RRRRRR', '..RRRWWW', '..RRRWWW', '..RRRWWW', '..RRRRRR', '...RRRRR', '...RRRRR', '....RRRR', '.....RRR', 'CC....RR', 'C..CC..R', 'C..C....', 'CC..CCCC', '..CCCCCC']);
const CAP = ['.......SS.......', '.....SSSSSS.....', '...SSSSSSSSSS...', '.SSSSSSSSSSSSSS.', 'SSSSSSSSYYYYYYYY', '.SSSSSSSSSSSSSY.', '...SSSSSSSSSS.Y.', '...sSSSSSSSSs.Y.', '...ssSSSSSSss.Y.', '...sssSSSSsss.Y.', '...ssssssssss.Y.', '...ssssssssss.YY', '....ssssssss..YY', '..............YY', '................', '................'];
const CHEST = mirror(['........', '...BBBBB', '..BbbbbB', '.BbbbbbB', '.BbbbbbB', '.BBBBBBB', '.YYYYYYY', '.BBBBBYY', '.BbbbbYK', '.BbbbbYK', '.BbbbbYY', '.BbbbbbB', '.BbbbbbB', '.BBBBBBB', '.YY....Y', '........']);

const SHIP = ['.......F........', '.......FFF......', '.......FFFF.....', '.......F........', '...WWWWWWWWW....', '....WWWWWWWW....', '.....WWWWWWW....', '.......M........', '..WWWWWMWWWWWW..', '...WWWWMWWWWW...', '.......M........', 'BBBBBBBBBBBBBBBB', '.BbbbbbbbbbbbbB.', '..BBBBBBBBBBBB..', '~~..~~~..~~~..~~', '.~~~..~~~..~~~..'];
const CRT = ['.GGGGGGGGGGGGGG.', 'GGKKKKKKKKKKKKGG', 'GKKKKKKKKKKKKKKG', 'GKKWWKKKKKKWWKKG', 'GKKWWKKKKKKWWKKG', 'GKKKKKKKKKKKKKKG', 'GKKKKKKKKKKKKKKG', 'GKKWKKKKKKKKWKKG', 'GKKKWWWWWWWWKKKG', 'GKKKKKKKKKKKKKKG', 'GGKKKKKKKKKKKKGG', '.GGGGGGGGGGGGGG.', '.....GGGGGG..mm.', '....GGGGGGGG.mm.', '...gggggggggg...', '................'];

const QUESTS = [
  { file: 'quest-chemlab', no: '01', name: 'ChemLab AR', line: 'An AR chemistry lab that works offline', tags: ['Unity', 'C#', 'ARCore', 'Blender'], icon: FLASK, colors: { W: C.border, G: '#3df58f', L: '#d6ffe6' } },
  { file: 'quest-phmap', no: '02', name: 'PH Live Map', line: 'Live earthquakes and weather, mapped', tags: ['JavaScript', 'Vite', 'Leaflet'], icon: PIN, colors: { R: C.magenta, W: '#ffffff', C: C.cyan } },
  { file: 'quest-unicruise', no: '03', name: 'UniCruise', line: 'Matches students to university programs', tags: ['HTML', 'CSS', 'JavaScript'], icon: CAP, colors: { S: '#b48cff', s: '#6a3fc4', Y: C.amber } },
  { file: 'quest-archipelago', no: '04', name: 'Archipelago 1898', line: 'Turn-based strategy in an alternate 1898', tags: ['TypeScript', 'React', 'PixiJS', 'Vite'], icon: SHIP, colors: { F: C.amber, W: C.border, M: '#8a4a2a', B: '#8a4a2a', b: '#c9773f', '~': C.cyan } },
  { file: 'quest-portfolio', no: '05', name: 'Pixel Portfolio', line: 'Retro pixel-art portfolio with an AI chatbot', tags: ['JavaScript', 'Cloudflare', 'Supabase'], icon: CRT, colors: { G: '#c3cbf2', g: '#6a74b8', K: '#14123a', W: C.cyan, m: C.magenta } },
  { file: 'quest-more', no: '??', name: 'More on GitHub', line: 'Experiments, coursework, works in progress', tags: ['JavaScript', 'TypeScript', 'PHP'], icon: CHEST, colors: { B: '#8a4a2a', b: '#c9773f', Y: C.amber, K: C.void } },
];

function quest({ no, name, line, tags, icon, colors }) {
  const H = 132;
  let body = windowFrame(8, 8, 116, H - 16) + `<g class="float">${sprite(icon, colors, 26, 28, 5)}</g>` + windowFrame(130, 8, W - 138, H - 16) +
    pixelText(name, 154, 26, { scale: 4 }) + pixelText(`QUEST ${no}`, 808, 28, { fill: C.amber, anchor: 'end' }) + pixelText(line, 154, 66, { fill: '#c4ccff' });
  let x = 154;
  for (const t of tags) {
    const w = textWidth(t) + 16;
    body += `<rect x="${x}" y="88" width="${w}" height="24" fill="#05040f"/><rect x="${x}" y="110" width="${w}" height="2" fill="${C.cyan}"/>` + pixelText(t, x + 8, 92, { fill: C.cyan });
    x += w + 8;
  }
  return svgDoc({
    width: W, height: H, body: body + `<g class="pick">${cursor(794, 92)}</g>`,
    style: '.float{animation:float 1.6s steps(1,end) infinite}@keyframes float{50%{transform:translateY(-5px)}}.pick{animation:pick 1s steps(1,end) infinite}@keyframes pick{50%{transform:translateX(4px)}}',
    title: `${name}: ${line}. Built with ${tags.join(', ')}.`,
  });
}

function savepoint() {
  const H = 190, floor = neonFloor({ width: W, top: 120, height: 70, color: C.cyan, fill: '#07142e' });
  const crystal = mirror(['.....W', '....WL', '....WL', '...WLL', '...WLL', '..WLLC', '..WLLC', '.WLLCC', '.WLLCC', 'WLLCCC', 'bbbCCC', '.bbbCC', '.bbbCC', '..bbbC', '..bbbC', '...bbb', '...bbb', '....bb', '....bb', '.....b']);
  const r = rng(12);
  const sparks = Array.from({ length: 14 }, (_, i) => `<rect class="spark" style="animation-delay:${(-r() * 3).toFixed(2)}s" x="${94 + Math.floor(r() * 30) * 4}" y="${130 - (i % 7) * 14}" width="4" height="4" fill="${i % 3 ? C.cyan : '#fff'}"/>`).join('');
  return svgDoc({
    width: W, height: H,
    title: 'Save point. Open to entry-level remote roles and collaboration.',
    style: floor.style + '.hover{animation:hover 2s steps(4,end) infinite alternate}@keyframes hover{to{transform:translateY(-8px)}}.spark{animation:spark 3s linear infinite}@keyframes spark{from{transform:translateY(20px);opacity:1}to{transform:translateY(-50px);opacity:0}}',
    body: floor.body + `<ellipse cx="156" cy="146" rx="76" ry="14" fill="none" stroke="${C.cyan}" stroke-width="4"/><ellipse cx="156" cy="146" rx="52" ry="8" fill="${C.cyan}" opacity=".35"/>` + sparks +
      `<g class="hover">${sprite(crystal, { W: '#ffffff', L: '#b8fbff', C: C.cyan, b: '#1a8fc4' }, 126, 30, 5)}</g>` +
      windowFrame(290, 34, W - 314, 118) + pixelText('SAVE POINT', 316, 54, { scale: 4, fill: C.cyan }) +
      pixelText('Open to entry-level remote roles.', 316, 96) + pixelText('Reach out on GitHub. I reply.', 316, 120),
  });
}

mkdirSync('assets', { recursive: true });
const files = { title: title(), materia: materia(), savepoint: savepoint() };
for (const q of QUESTS) files[q.file] = quest(q);
for (const [name, svg] of Object.entries(files)) writeFileSync(`assets/${name}.svg`, svg);
console.log(Object.entries(files).map(([k, v]) => `${k} ${(v.length / 1024).toFixed(0)}KB`).join(', '));

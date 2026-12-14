import { C, cursor, pixelText, silhouette, sprite, svgDoc, textWidth, windowFrame } from './pixel.mjs';
import { FLICKER, neonFloor, skyline } from './scenery.mjs';
import { blade, BLADE_COLORS, HERO, HERO_COLORS, MONSTERS, SLASH, SLASH_COLORS, WALKER } from './sprites.mjs';

const MAX_FIGHTS = 24, MAX_SECONDS = 45;
const INTRO = 2, OUTRO = 4.5, LONGEST_SLOT = 1.9;
// Moments inside one fight, as fractions of its slot.
const ARRIVE = 0.28, LUNGE = 0.46, HIT = 0.56, GONE = 0.74, LEAVE = 0.94;

const W = 840, H = 428;
const PITCH = 14, CELL = 11, GRID_Y = 46;
const LEVEL_FILL = ['#2c3284', '#0f6f8f', '#19b3cc', '#29f3ff', '#ff2fa0'];
const CLEARED = '#6b4fc9';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const shortDate = iso => `${MONTHS[+iso.slice(5, 7) - 1]} ${iso.slice(8)}`;

/** days: {date, count, level, week, weekday}[] in any order. */
export function planBattle(days) {
  const active = days.filter(d => d.count > 0).sort((a, b) => a.date.localeCompare(b.date));
  const chosen = new Set([...active].sort((a, b) => b.count - a.count || b.date.localeCompare(a.date)).slice(0, MAX_FIGHTS));
  const fights = active.filter(d => chosen.has(d));
  const sweeps = active.filter(d => !chosen.has(d));
  const slot = fights.length ? Math.min(LONGEST_SLOT, (MAX_SECONDS - INTRO - OUTRO) / fights.length) : 0;
  return { fights, sweeps, slot, duration: INTRO + slot * fights.length + OUTRO, total: active.reduce((s, d) => s + d.count, 0) };
}

// When each active day gets cleared: fights on the hit, the rest as the hero runs past.
function clearTimes({ fights, sweeps, slot }, start) {
  const times = new Map(fights.map((d, i) => [d, start(i) + slot * HIT]));
  const ms = d => Date.parse(d.date);
  for (const d of sweeps) {
    const next = fights.findIndex(f => f.date > d.date);
    const i = next === -1 ? fights.length : next;
    const from = i ? ms(fights[i - 1]) : ms(sweeps[0]) - 1;
    const to = i < fights.length ? ms(fights[i]) : ms(sweeps.at(-1)) + 1;
    const t0 = i ? start(i) : 0.3, t1 = start(i) + slot * ARRIVE;
    times.set(d, t0 + ((ms(d) - from) / (to - from)) * (t1 - t0));
  }
  return times;
}

export function renderBattle(days) {
  const plan = planBattle(days);
  const { fights, sweeps, slot, duration, total } = plan;
  const start = i => INTRO + i * slot;
  const end = start(fights.length);
  const clearedAt = clearTimes(plan, start);

  let css = '';
  const at = t => `${+((Math.min(Math.max(t, 0), duration) / duration) * 100).toFixed(3)}%`;
  const keyframes = (name, frames) => { css += `@keyframes ${name}{${frames.map(([t, rule]) => `${at(t)}{${rule}}`).join('')}}`; };
  const loop = (name, timing = 'step-end') => `animation:${name} ${duration.toFixed(2)}s ${timing} infinite`;

  // --- overworld map ---
  const weeks = Math.max(0, ...days.map(d => d.week)) + 1;
  const gridX = Math.round((W - weeks * PITCH) / 2);
  const cellX = d => gridX + d.week * PITCH;
  const cellY = d => GRID_Y + d.weekday * PITCH;

  let cells = '', n = 0;
  for (const d of days) {
    const fill = LEVEL_FILL[d.level];
    let anim = '';
    if (clearedAt.has(d)) {
      const name = `c${n++}`, t = clearedAt.get(d);
      keyframes(name, [[0, `fill:${fill}`], [t - 0.12, 'fill:#fff'], [t, `fill:${CLEARED}`], [duration - 0.1, `fill:${fill}`], [duration, `fill:${fill}`]]);
      anim = ` style="${loop(name)}"`;
    }
    cells += `<rect data-c="${d.week}-${d.weekday}" x="${cellX(d)}" y="${cellY(d)}" width="${CELL}" height="${CELL}" rx="2" fill="${fill}"${anim}/>`;
  }
  let body = windowFrame(8, 8, W - 16, 152) +
    pixelText('FIELD MAP', 26, 22, { fill: C.cyan }) +
    pixelText(`${plural(total, 'contribution')} in the last year`, W - 26, 22, { anchor: 'end' }) + cells;

  // --- battle stage backdrop ---
  const floor = neonFloor({ width: W, top: 276, height: 58, color: '#8a2be2', fill: '#160d38' });
  css += floor.style + FLICKER;
  body += `<svg x="8" y="166" width="${W - 16}" height="168" viewBox="8 166 ${W - 16} 168">` +
    `<rect y="166" width="${W}" height="170" fill="url(#sky)"/>` +
    skyline({ seed: 77, width: W, base: 276, min: 30, max: 92, fill: '#2a1c66', lights: ['#5b48b8'], lit: 0.2 }) +
    skyline({ seed: 19, width: W, base: 276, min: 14, max: 58, fill: '#170f42', lights: ['#29f3ff', '#ff2fa0'], lit: 0.14 }) +
    floor.body + '</svg>';

  const S = 5, heroX = 590, heroY = 206;
  const sword = angle => sprite(blade(angle), BLADE_COLORS, heroX + 2 * S - 88, heroY + 15 * S - 88, 4);
  const heroBody = sprite(HERO, HERO_COLORS, heroX, heroY, S);

  if (!fights.length) {
    body += `${sword(122)}${heroBody}` + windowFrame(8, 340, W - 16, 80) +
      pixelText('NO ENCOUNTERS YET', 34, 358, { fill: C.amber }) + pixelText('The field is quiet. A new quest starts soon.', 34, 386);
    return finish(css, body, 'NO ENCOUNTERS YET: no contributions in the last year');
  }

  // Hero on the map: walks to each day, then waits out the fight.
  const spot = d => `transform:translate(${cellX(d) - 3}px,${cellY(d) - 6}px)`;
  const last = fights.at(-1);
  const offstage = `transform:translate(${gridX - 24}px,${cellY(fights[0]) - 6}px)`;
  const path = [[0, offstage], [0.3, offstage]];
  fights.forEach((d, i) => {
    if (i) path.push([start(i), spot(fights[i - 1])]);
    path.push([start(i) + slot * ARRIVE, spot(d)]);
  });
  keyframes('walk', [...path, [duration, spot(last)]]);
  css += '@keyframes bob{50%{transform:translateY(-2px)}}.bob{animation:bob .4s steps(1,end) infinite}';
  body += `<g style="${spot(last)};${loop('walk', 'linear')}"><g class="bob">${silhouette(WALKER, C.void, -1, 1, 2)}${silhouette(WALKER, C.void, 3, 1, 2)}${sprite(WALKER, HERO_COLORS, 1, 0, 2)}</g></g>`;

  // Every fight reuses one set of keyframes, delayed to its own start time.
  const p = f => slot * f;
  const show = (name, from, to) => keyframes(name, [[0, 'opacity:0'], [p(from), 'opacity:1'], [p(to), 'opacity:0'], [duration, 'opacity:0']]);
  keyframes('mon', [[0, 'opacity:0'], [p(ARRIVE), 'opacity:1'], [p(ARRIVE + 0.04), 'opacity:0'], [p(ARRIVE + 0.07), 'opacity:1'],
    [p(GONE - 0.08), 'opacity:.2'], [p(GONE - 0.04), 'opacity:.8'], [p(GONE), 'opacity:0'], [duration, 'opacity:0']]);
  show('hurt', HIT, HIT + 0.07);
  show('slash', HIT - 0.04, HIT + 0.08);
  show('meet', ARRIVE, HIT);
  show('won', HIT, LEAVE);
  keyframes('pop', [[0, 'opacity:0;transform:none'], [p(HIT) - 0.01, 'opacity:0;transform:none'], [p(HIT), 'opacity:1;transform:none'],
    [p(HIT + 0.1), 'opacity:1;transform:translateY(-26px)'], [p(HIT + 0.16), 'opacity:1;transform:translateY(-20px)'],
    [p(LEAVE), 'opacity:1;transform:translateY(-20px)'], [p(LEAVE) + 0.01, 'opacity:0;transform:translateY(-20px)'], [duration, 'opacity:0;transform:none']]);
  css += '.mon,.hurt,.slash,.meet,.won,.pop{opacity:0}' + ['mon', 'hurt', 'slash', 'meet', 'won'].map(k => `.${k}{${loop(k)}}`).join('') + `.pop{${loop('pop', 'linear')}}`;

  const monX = 220, ground = 318;
  let defs = `<g id="sl">${sprite(SLASH, SLASH_COLORS, monX - 75, ground - 135, S)}</g>`;
  for (const [level, m] of Object.entries(MONSTERS)) {
    const x = monX - (m.rows[0].length * S) / 2, y = ground - m.rows.length * S;
    defs += `<g id="m${level}">${sprite(m.rows, m.colors, x, y, S)}</g><g id="h${level}">${silhouette(m.rows, '#fff', x, y, S)}</g>`;
  }
  // Words repeated across fights are drawn once and reused to keep the file small.
  const phrases = new Map();
  const say = (parts, fill) => {
    let x = 34;
    return parts.map(text => {
      if (!phrases.has(text)) phrases.set(text, `w${phrases.size}`);
      const out = `<use href="#${phrases.get(text)}" x="${x}" y="358" fill="${fill}"/>`;
      x += textWidth(text) + 2;
      return out;
    }).join('');
  };

  let stage = '', words = '', counter = '';
  const gains = [...clearedAt].map(([d, t]) => [t, d.count]);
  const expText = value => pixelText(String(value), 792, 358, { anchor: 'end', fill: C.amber });
  fights.forEach((d, i) => {
    const level = MONSTERS[d.level] ? d.level : 1;
    const delay = `style="animation-delay:${start(i).toFixed(2)}s"`;
    const exp = pixelText(`+${d.count} EXP`, monX, 216, { scale: 4, fill: 'inherit', anchor: 'middle' });
    defs += `<g id="e${i}">${exp}</g>`;
    stage += `<g class="mon l${level}" ${delay}><use href="#m${level}"/></g><g class="hurt" ${delay}><use href="#h${level}"/></g><g class="slash" ${delay}><use href="#sl"/></g>` +
      `<g class="pop" ${delay}><use href="#e${i}" x="3" y="3" fill="${C.void}"/><use href="#e${i}" fill="${C.amber}"/></g>`;
    words += `<g class="meet" ${delay}>${say([`${MONSTERS[level].name} appeared!  `, shortDate(d.date)], C.border)}</g>` +
      `<g class="won" ${delay}>${say(['Cleared ', String(d.count), ` contribution${d.count === 1 ? '' : 's'}!`], C.cyan)}</g>`;

    const isLast = d === last;
    const until = isLast ? Infinity : clearedAt.get(fights[i + 1]);
    const value = gains.reduce((s, [t, c]) => (t < until ? s + c : s), 0);
    keyframes(`x${i}`, [[0, 'opacity:0'], [clearedAt.get(d), 'opacity:1'], ...(isLast ? [] : [[until, 'opacity:0']]), [duration, 'opacity:0']]);
    counter += `<g opacity="${isLast ? 1 : 0}" style="${loop(`x${i}`)}">${expText(value)}</g>`;
  });
  keyframes('x', [[0, 'opacity:1'], [clearedAt.get(fights[0]), 'opacity:0'], [duration, 'opacity:0']]);
  counter += `<g opacity="0" style="${loop('x')}">${expText(0)}</g>`;

  // Hero on the stage: dash in, swing, hop back. Blade frames swap, so pixels stay square.
  const dash = [[0, 'transform:none']], ready = [[0, 'opacity:1']], swing = [[0, 'opacity:0']], atb = [[0, 'transform:scaleX(0)']];
  fights.forEach((_, i) => {
    const t = f => start(i) + slot * f;
    dash.push([t(LUNGE), 'transform:none'], [t(HIT - 0.04), 'transform:translateX(-235px)'], [t(HIT + 0.1), 'transform:translateX(-235px)'], [t(GONE), 'transform:none']);
    ready.push([t(HIT - 0.04), 'opacity:0'], [t(HIT + 0.1), 'opacity:1']);
    swing.push([t(HIT - 0.04), 'opacity:1'], [t(HIT + 0.1), 'opacity:0']);
    atb.push([i ? t(0) : 0.4, 'transform:scaleX(0)'], [t(LUNGE), 'transform:scaleX(1)'], [t(HIT), 'transform:scaleX(1)'], [t(HIT) + 0.02, 'transform:scaleX(0)']);
  });
  keyframes('dash', [...dash, [duration, 'transform:none']]);
  keyframes('ready', [...ready, [end, 'opacity:0'], [duration, 'opacity:0']]);
  keyframes('swing', [...swing, [duration, 'opacity:0']]);
  keyframes('atb', [...atb, [end, 'transform:scaleX(0)'], [end + 0.6, 'transform:scaleX(1)'], [duration, 'transform:scaleX(1)']]);
  keyframes('victory', [[0, 'opacity:0'], [end, 'opacity:1'], [duration - 0.1, 'opacity:0'], [duration, 'opacity:0']]);
  css += `.vic{${loop('victory')}}@keyframes cheer{50%{transform:translateY(-6px)}}.cheer{animation:cheer .7s steps(1,end) infinite}`;

  for (const [text, id] of phrases) defs += `<g id="${id}">${pixelText(text, 0, 0, { fill: 'inherit' })}</g>`;
  body += `<defs>${defs}</defs>` + stage +
    `<g style="${loop('dash', 'linear')}"><g opacity="0" style="${loop('ready')}">${sword(122)}${heroBody}</g><g opacity="0" style="${loop('swing')}">${heroBody}${sword(205)}</g></g>` +
    `<g class="vic"><g class="cheer">${heroBody}${sword(97)}</g></g>` +
    `<g class="vic">${windowFrame(50, 186, 496, 116)}${pixelText('VICTORY!', 76, 204, { scale: 4, fill: C.amber })}` +
    `${pixelText(`${plural(total, 'contribution')} in the last year`, 76, 246)}${pixelText(`${plural(clearedAt.size, 'active day')} cleared`, 76, 272, { fill: C.cyan })}</g>`;

  body += windowFrame(8, 340, 524, 80) + words + `<g class="vic">${pixelText('The party is ready for more.', 34, 358)}</g>` +
    ['Commit', 'Push', 'Merge', 'Deploy'].map((c, i) => pixelText(c, 54 + i * 122, 390, { fill: i ? C.dim : C.border })).join('') + cursor(36, 389);
  body += windowFrame(538, 340, W - 546, 80) + pixelText('JUSTIN', 562, 358) + pixelText('EXP', 668, 358, { fill: C.cyan }) + counter +
    pixelText('ATB', 562, 390, { fill: C.cyan }) + `<rect x="612" y="390" width="182" height="14" rx="3" fill="${C.border}"/><rect x="614" y="392" width="178" height="10" fill="#14123a"/>` +
    `<rect x="614" y="392" width="178" height="10" fill="${C.amber}" style="transform-origin:614px 0;${loop('atb', 'linear')}"/>`;

  return finish(css, body, `Contribution graph as a role-playing battle: ${plural(total, 'contribution')} in the last year across ${plural(clearedAt.size, 'active day')}`);
}

const finish = (style, body, title) => svgDoc({
  width: W, height: H, style, body, title,
  defs: '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120a36"/><stop offset=".45" stop-color="#4a1a7a"/><stop offset=".68" stop-color="#c22f8f"/></linearGradient>',
});

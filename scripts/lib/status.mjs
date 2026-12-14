import { C, pixelText, sprite, svgDoc, windowFrame } from './pixel.mjs';
import { HERO, HERO_COLORS } from './sprites.mjs';

const W = 840, H = 264;

export function renderStatus({ followers, repos, total, streak, languages }) {
  let body = windowFrame(8, 8, 200, H - 16) + windowFrame(214, 8, W - 222, 112) + windowFrame(214, 126, 318, 130) + windowFrame(538, 126, W - 546, 130);

  // Portrait: the hero's head and shoulders, cropped from the battle sprite.
  body += `<svg x="24" y="24" width="168" height="216" viewBox="24 24 168 216"><rect x="24" y="24" width="168" height="216" fill="#1a0f45"/>` +
    Array.from({ length: 9 }, (_, i) => `<rect x="24" y="${30 + i * 24}" width="168" height="2" fill="#4a1a7a"/>`).join('') +
    `<g class="breathe">${sprite(HERO, HERO_COLORS, 14, 48, 12)}</g></svg>`;

  body += pixelText('JUSTIN DAVE CALADIAO', 238, 28, { scale: 4, fill: C.border }) +
    pixelText('Job', 238, 70, { fill: C.cyan }) + pixelText('AI-Assisted Developer', 310, 70) +
    pixelText('Class', 238, 92, { fill: C.cyan }) + pixelText('BS Information Technology, Cum Laude', 310, 92);

  const stats = [['Contributions', total], ['Best streak (1 yr)', `${streak}d`], ['Public repos', repos], ['Followers', followers]];
  stats.forEach(([label, value], i) => {
    const y = 146 + i * 25;
    body += pixelText(label, 238, y, { fill: C.cyan }) + pixelText(String(value), 510, y, { anchor: 'end' });
  });

  body += pixelText('Top languages', 560, 146, { fill: C.cyan });
  if (!languages.length) body += pixelText('None yet', 560, 176);
  languages.forEach(({ name, share }, i) => {
    const y = 170 + i * 27, label = name.length > 16 ? `${name.slice(0, 15)}.` : name;
    body += pixelText(label, 560, y) + pixelText(`${Math.round(share * 100)}%`, 810, y, { anchor: 'end' }) +
      `<rect x="560" y="${y + 17}" width="250" height="4" fill="#14123a"/><rect x="560" y="${y + 17}" width="${Math.max(2, Math.round(share * 250))}" height="4" fill="${[C.magenta, C.cyan, C.amber][i]}"/>`;
  });

  const summary = languages.map(l => `${l.name} ${Math.round(l.share * 100)}%`).join(', ') || 'none yet';
  return svgDoc({
    width: W, height: H, body,
    style: '.breathe{animation:breathe 1.6s steps(1,end) infinite}@keyframes breathe{50%{transform:translateY(4px)}}',
    title: `Status: Justin Dave Caladiao, AI-Assisted Developer. ${total} contributions in the last year, best streak in that time ${streak} day${streak === 1 ? '' : 's'}, ${repos} public repos, ${followers} followers. Top languages: ${summary}.`,
  });
}

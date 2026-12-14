import { C } from './pixel.mjs';

export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// A row of blocky towers standing on `base`, with lit windows and the odd antenna.
export function skyline({ seed, width, base, min, max, fill, lights, lit = 0.25 }) {
  const r = rng(seed);
  let towers = '';
  const windows = lights.map(() => '');
  for (let x = -6; x < width;) {
    const w = (5 + Math.floor(r() * 9)) * 4;
    const h = Math.round((min + r() * (max - min)) / 4) * 4;
    towers += `M${x} ${base - h}h${w}v${h}h${-w}z`;
    if (r() > 0.55) towers += `M${x + 8} ${base - h - 16}h4v16h-4z`;
    if (r() > 0.6) towers += `M${x + w / 2} ${base - h - 8}h${w / 4}v8h${-w / 4}z`;
    for (let wy = base - h + 8; wy < base - 6; wy += 8)
      for (let wx = x + 4; wx < x + w - 5; wx += 8)
        if (r() < lit) windows[Math.floor(r() * lights.length)] += `M${wx} ${wy}h4v3h-4z`;
    x += w + (r() > 0.7 ? 4 : 0);
  }
  return `<path fill="${fill}" d="${towers}"/>` +
    lights.map((c, i) => `<path fill="${c}" d="${windows[i]}"${i ? ' class="flick"' : ''}/>`).join('');
}

export const FLICKER = '.flick{animation:flick 5s steps(1,end) infinite}@keyframes flick{0%,38%,44%,71%,100%{opacity:1}36%,41%,69%{opacity:.45}}';

// Neon floor whose horizontal lines rush toward the viewer.
export function neonFloor({ width, top, height, color = C.magenta, fill = '#150b33' }) {
  const cx = width / 2, n = 6;
  let rays = '', rows = '';
  for (let i = -14; i <= 14; i++) rays += `M${cx + i * 22} ${top}L${cx + i * 110} ${top + height}`;
  for (let i = 0; i < n; i++) {
    const y = Math.round(height * ((i + 0.5) / n) ** 2);
    rows += `<rect class="rush" style="animation-delay:${((-i * 3) / n).toFixed(2)}s" y="${top}" width="${width}" height="2" fill="${color}" transform="translate(0 ${y})"/>`;
  }
  return {
    body: `<rect y="${top}" width="${width}" height="${height}" fill="${fill}"/><path stroke="${color}" opacity=".55" fill="none" d="${rays}"/><g opacity=".7">${rows}</g><rect y="${top}" width="${width}" height="2" fill="${color}"/>`,
    style: `.rush{animation:rush 3s cubic-bezier(.4,0,1,.8) infinite}@keyframes rush{from{transform:translateY(0)}to{transform:translateY(${height}px)}}`,
  };
}

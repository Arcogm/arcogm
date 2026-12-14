// Self-contained SVG drawing kit. GitHub shows README images without scripts or
// web fonts, so every letter and sprite is emitted as plain vector rectangles.

export const C = {
  void: '#0b0a1f', winTop: '#1b2a8c', winBottom: '#0a0f3c', border: '#e8ecff',
  cyan: '#29f3ff', magenta: '#ff2fa0', amber: '#ffc83d', dim: '#9aa6e8',
};

// Classic 5x7 bitmap font, ASCII 32-126. Five column bytes per glyph, low bit on top.
const FONT =
  '0000000000' + '00005f0000' + '0007000700' + '147f147f14' + '242a7f2a12' + '2313086462' + '3649562050' + '0008070300' +
  '001c224100' + '0041221c00' + '2a1c7f1c2a' + '08083e0808' + '0080703000' + '0808080808' + '0000606000' + '2010080402' +
  '3e5149453e' + '00427f4000' + '7249494946' + '2141494d33' + '1814127f10' + '2745454539' + '3c4a494931' + '4121110907' +
  '3649494936' + '464949291e' + '0000140000' + '0040340000' + '0008142241' + '1414141414' + '0041221408' + '0201590906' +
  '3e415d594e' + '7c1211127c' + '7f49494936' + '3e41414122' + '7f4141413e' + '7f49494941' + '7f09090901' + '3e41415173' +
  '7f0808087f' + '00417f4100' + '2040413f01' + '7f08142241' + '7f40404040' + '7f021c027f' + '7f0408107f' + '3e4141413e' +
  '7f09090906' + '3e4151215e' + '7f09192946' + '2649494932' + '03017f0103' + '3f4040403f' + '1f2040201f' + '3f4038403f' +
  '6314081463' + '0304780403' + '6159494d43' + '007f414141' + '0204081020' + '004141417f' + '0402010204' + '4040404040' +
  '0003070800' + '2054547840' + '7f28444438' + '3844444428' + '384444287f' + '3854545418' + '00087e0902' + '18a4a49c78' +
  '7f08040478' + '00447d4000' + '2040403d00' + '7f10284400' + '00417f4000' + '7c04780478' + '7c08040478' + '3844444438' +
  'fc18242418' + '18242418fc' + '7c08040408' + '4854545424' + '04043f4424' + '3c4040207c' + '1c2040201c' + '3c4030403c' +
  '4428102844' + '4c9090907c' + '4464544c44' + '0008364100' + '0000770000' + '0041360800' + '0201020402';

const glyph = ch => {
  let i = ch.codePointAt(0) - 32;
  if (i < 0 || i > 94) i = 31;
  return [0, 1, 2, 3, 4].map(c => parseInt(FONT.slice(i * 10 + c * 2, i * 10 + c * 2 + 2), 16));
};

const runs = (width, hit, x, y, s) => {
  let out = '';
  for (let c = 0; c < width; c++) {
    if (!hit(c)) continue;
    const from = c;
    while (c < width && hit(c)) c++;
    const w = (c - from) * s;
    out += `M${x + from * s} ${y}h${w}v${s}h${-w}z`;
  }
  return out;
};

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const textWidth = (text, scale = 2) => Math.max(0, ([...text].length * 6 - 1) * scale);

export function pixelText(text, x, y, { scale = 2, fill = C.border, anchor = 'start' } = {}) {
  const w = textWidth(text, scale);
  let cx = Math.round(anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x);
  let d = '';
  for (const ch of text) {
    const g = glyph(ch);
    for (let r = 0; r < 8; r++) d += runs(5, c => (g[c] >> r) & 1, cx, y + r * scale, scale);
    cx += 6 * scale;
  }
  return `<path shape-rendering="geometricPrecision" fill="${fill}" d="${d}"/>`;
}

// rows: strings of palette keys; '.' is transparent.
export function sprite(rows, colors, x, y, scale) {
  return Object.entries(colors).map(([key, fill]) => {
    const d = rows.map((row, r) => runs(row.length, c => row[c] === key, x, y + r * scale, scale)).join('');
    return d && `<path fill="${fill}" d="${d}"/>`;
  }).join('');
}

export const silhouette = (rows, fill, x, y, scale) => sprite(rows.map(r => r.replace(/[^.]/g, '#')), { '#': fill }, x, y, scale);
export const mirror = half => half.map(r => r + [...r].reverse().join(''));
export const flip = rows => {
  const w = Math.max(...rows.map(r => r.length));
  return rows.map(r => [...r.padEnd(w, '.')].reverse().join(''));
};
export const raster = (w, h, fn) =>
  Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => fn(x, y) || '.').join(''));

export const windowFrame = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#05040f"/>` +
  `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="6" fill="${C.border}"/>` +
  `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="4" fill="#7c86c4"/>` +
  `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="3" fill="url(#win)"/>`;

export const cursor = (x, y, scale = 2, fill = C.amber) =>
  sprite(['#...', '##..', '###.', '####', '###.', '##..', '#...'], { '#': fill }, x, y, scale);

export function svgDoc({ width, height, title, style = '', defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" shape-rendering="crispEdges"><title>${esc(title)}</title>` +
    `<style>${style}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
    `<defs><linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.winTop}"/><stop offset="1" stop-color="${C.winBottom}"/></linearGradient>` +
    `<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".22"/></pattern>` +
    `<clipPath id="frame"><rect width="${width}" height="${height}" rx="8"/></clipPath>${defs}</defs>` +
    `<g clip-path="url(#frame)"><rect width="${width}" height="${height}" fill="${C.void}"/>${body}` +
    `<rect width="${width}" height="${height}" fill="url(#scan)"/></g></svg>\n`;
}

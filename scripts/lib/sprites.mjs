import { mirror, raster } from './pixel.mjs';

// All original art. The hero faces left, toward the enemy side of the stage.
export const HERO = [
  '....hhhhhh......',
  '..hhhHHHHhhh....',
  '.hhHHHHHHHhhh...',
  '.hHHHHHHHHHhhh..',
  '.hHhHHhHHHhhhh..',
  '.VVVVVVVhHhhh...',
  '.VWVVVVVsHhh....',
  '..ssssssshh.....',
  '..sssssss.......',
  '...MMMMMMMM.....',
  '..MMMMMMMMMMMM..',
  '..cCCCCCCCM.MMM.',
  '.cCCCCCCCCC..MM.',
  '.cCCcCCCCCCC..M.',
  '.ssCcCCCCCCC....',
  '.ssCCCCCCCCC....',
  '...CKKAKKCCC....',
  '...CCCCCCCC.....',
  '...CCC.CCCC.....',
  '...BBB..BBB.....',
  '...BBB..BBB.....',
  '..BBBB.BBBB.....',
];
export const HERO_COLORS = {
  h: '#5a3fc4', H: '#9a7dff', V: '#29f3ff', W: '#ffffff', s: '#ffcf9e', M: '#ff2fa0',
  c: '#6f8dff', C: '#2f49c9', K: '#14123a', A: '#ffc83d', B: '#4b3f86',
};

export const WALKER = [
  '..hhhh..',
  '.hHHHHh.',
  '.hHHVVV.',
  '..sssss.',
  '.MMMMM..',
  'M.CCCC..',
  '..CCCC..',
  '..B..B..',
];

// Energy blade drawn from the grip outward; angle in degrees, 0 = right, 90 = up.
export function blade(angle, size = 44, length = 21) {
  const a = (angle * Math.PI) / 180, dx = Math.cos(a), dy = -Math.sin(a), o = size / 2;
  return raster(size, size, (x, y) => {
    const px = x + 0.5 - o, py = y + 0.5 - o;
    const along = px * dx + py * dy, side = px * -dy + py * dx;
    if (along < -3 || along > length) return '';
    if (along < 1) return Math.abs(side) < 1 ? 'g' : '';
    if (along < 2.6) return Math.abs(side) < 3.6 ? 'A' : '';
    const half = along > length - 3 ? (length - along) * 0.8 : 2.3;
    if (Math.abs(side) > half) return '';
    return side < -1 ? 'W' : side > 1 ? 'b' : 'L';
  });
}
export const BLADE_COLORS = { W: '#ffffff', L: '#8ffaff', b: '#1aa9d6', A: '#ffc83d', g: '#7a4bd1' };

export const SLASH = raster(30, 30, (x, y) => {
  const outer = Math.hypot(x - 22, y - 8), inner = Math.hypot(x - 27, y - 3);
  if (outer > 20 || inner < 20) return '';
  return outer > 18.6 ? 'b' : inner < 21.4 ? 'L' : 'W';
});
export const SLASH_COLORS = { W: '#ffffff', L: '#8ffaff', b: '#29f3ff' };

const BUG = mirror([
  '...g....', '....g...', '....gGGG', '..g.GRRG', '...gGRRG', '..gGGGGG', '.g.gGGGG',
  '..gLLGGd', '.g.LLGGd', '..gGGGGd', '.g.GGLLd', '..gGGLLd', '.g..GGGd', '......GG',
]);
const GLITCH = mirror([
  '.....PPP', '...PPPPP', '..PPPPPP', '..PPWWPP', '.PPPWKPP', '.PPPWKPP', '.PPPPPPP', '.PPPPPPP',
  '.PPPPKKK', '.PPPPKWK', '.PPPPPPP', '.PPPPPPP', '.PPPPPPP', '.PPpPPpP', '.Pp.Pp.P', '.P...P..',
]).map((row, y) => {
  // Torn scanlines: whole rows slip sideways, with a chromatic edge.
  if (y === 6 || y === 7) return 'cc' + row.slice(0, 14);
  if (y === 11) return row.slice(2) + 'mm';
  return row;
});
const DAEMON = mirror([
  '.Y........', 'YY........', 'YYY...RRRR', '.YYY.RRRRR', '..YRRRRRRR', '...RRRRRRR', 'w..RWWRRRR', 'ww.RRWWRRR',
  'wwwRRRRRRR', 'wwwwRKWKWK', '.wwwRRKKKK', '..wwwRRRRR', '...wRRRrrr', '....RRrrrr', '....RRRrrr', '....RRRRRR',
  '...RRR.RRR', '...YY...YY',
]);
const BOSS = mirror([
  '......S.......', '.....SS.......', '.....SSs...SSS', '....SSs..SSSSS', '....SSs.SSssss', '...SSSsSSsssss',
  '..SSSSSSssssMM', '.SSSsSSSsssMMM', 'SSSs.SSsssMMYY', 'SSs..SSsssMMYW', 'SSs..SSsssMMYY', 'SSs...SSsssMMM',
  'SSSs..SSSsssMM', '.SSs...SSSssss', '.SSSs.SSSSSSSS', '..SSs.SSkSkSkS', '..SSs.SSWkWkWk', '...Ss..SSWkWkW',
  '...SS..SSSSSSS', '....S.CC.SSSSS', '.....CC..CC.SS', '.....C..CC..CC', '.......CC...CC', '.......C....C.',
]);

export const MONSTERS = {
  1: { name: 'BUG', rows: BUG, colors: { g: '#1c8f5a', G: '#3df58f', R: '#ff3b5c', L: '#c9ffdf', d: '#14603f' } },
  2: { name: 'GLITCH', rows: GLITCH, colors: { P: '#b48cff', p: '#7a4bd1', W: '#ffffff', K: '#14123a', c: '#29f3ff', m: '#ff2fa0' } },
  3: { name: 'DAEMON', rows: DAEMON, colors: { R: '#ff4d4d', r: '#a81f46', Y: '#ffc83d', W: '#ffffff', K: '#1a0820', w: '#7d1f6b' } },
  4: { name: 'BOSS', rows: BOSS, colors: { S: '#c3cbf2', s: '#6a74b8', M: '#ff2fa0', Y: '#ffc83d', W: '#ffffff', C: '#29f3ff', k: '#14123a' } },
};

// LASER SCAN 300 のビルトインパターン（取扱説明書 p.11 の表）を近似生成する。
// 各パターンは単位座標 [-1,1] の点列。null 要素はペンアップ（線を切る）。
// group 1,2 は図形を数式で、group 3〜5 は絵文字・文字の輪郭をキャンバスから抽出する。

const TAU = Math.PI * 2;
const N = 120;

function poly(verts, n = N, close = true) {
  const v = close ? [...verts, verts[0]] : verts;
  const seg = [];
  let total = 0;
  for (let i = 1; i < v.length; i++) {
    const l = Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]);
    seg.push(l);
    total += l;
  }
  const out = [];
  for (let k = 0; k < n; k++) {
    let d = (k / (n - 1)) * total;
    let i = 0;
    while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
    const t = seg[i] ? d / seg[i] : 0;
    out.push([v[i][0] + (v[i + 1][0] - v[i][0]) * t, v[i][1] + (v[i + 1][1] - v[i][1]) * t]);
  }
  return out;
}
const circle = (r = 0.8, n = N, cx = 0, cy = 0, a0 = 0, a1 = TAU) =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const ngon = (k, r = 0.85, rot = -Math.PI / 2) => Array.from({ length: k }, (_, i) => [Math.cos(rot + (TAU * i) / k) * r, Math.sin(rot + (TAU * i) / k) * r]);
const star = (k = 5, r0 = 0.9, r1 = 0.38) =>
  Array.from({ length: k * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI * i) / k;
    const r = i % 2 ? r1 : r0;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
const join = (...parts) => parts.flatMap((p, i) => (i ? [null, ...p] : p));
const line = (a, b, n = 30) => poly([a, b], n, false);
const fn = (f, n = N, x0 = -0.9, x1 = 0.9) => Array.from({ length: n }, (_, i) => { const x = x0 + ((x1 - x0) * i) / (n - 1); return [x, f(x)]; });

// 座標はキャンバスと同じく y が下向き（getPattern で上向きに反転する）。
// 表で同じ大きさに描かれている行（1と2、6と7など）は、同じ大きさで描く。

// ---- グループ1（列1）
const G1 = [
  () => circle(0.8),
  () => circle(0.8),
  () => join(...Array.from({ length: 10 }, (_, k) => circle(0.8, 12, 0, 0, (TAU * k) / 10, (TAU * (k + 0.6)) / 10))),
  // 外側の上端から内側へ巻く渦巻き
  () => Array.from({ length: N }, (_, i) => { const t = i / (N - 1); const a = -Math.PI * 0.6 - t * TAU * 2.25; const r = 0.85 - 0.75 * t; return [Math.cos(a) * r, Math.sin(a) * r]; }),
  () => poly(ngon(3, 0.9)),
  () => poly(ngon(4, 1.1, Math.PI / 4)),
  () => poly(ngon(4, 1.1, Math.PI / 4)),
  // 傾いたいびつな星
  () => poly([[0.03, -0.77], [0.43, -0.1], [0.85, -0.21], [0.31, 0.32], [0.5, 0.67], [-0.22, 0.38], [-0.52, 0.7], [-0.43, -0.1], [-0.84, -0.22], [0, -0.38]]),
  () => poly(star(5, 0.85, 0.36)),
  () => join(...[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.6], [0.7, 0.6]].map(([x, y]) => poly([[x - 0.15, y - 0.15], [x + 0.15, y - 0.15], [x + 0.15, y + 0.15], [x - 0.15, y + 0.15]], 41))),
  () => join(poly([[-0.15, -0.9], [0.15, -0.9], [0.15, 0.9], [-0.15, 0.9]], 40), ...Array.from({ length: 6 }, (_, i) => line([-0.15, -0.9 + (i + 1) * (1.8 / 7)], [0.2, -0.9 + (i + 1) * (1.8 / 7)], 6))),
  () => join(...Array.from({ length: 7 }, (_, i) => circle(0.08, 8, -0.66 + i * 0.22, 0))),
  () => join(...[[-0.55, -0.8], [-0.2, -0.6], [0.4, -0.85], [0.75, -0.5], [-0.75, -0.3], [-0.1, -0.25], [0.35, -0.3], [-0.4, 0.05], [0.25, 0.15], [-0.1, 0.4], [0.62, 0.4], [-0.7, 0.6]].map(([x, y]) => circle(0.07, 8, x, y))),
  () => join(circle(0.8, 40, 0, 0, Math.PI * 0.5, Math.PI * 0.98), circle(0.8, 40, 0, 0, -Math.PI * 0.5, -Math.PI * 0.02)),
  () => join(...[0, 1, 2, 3].map((k) => circle(0.8, 24, 0, 0, (k * TAU) / 4 + 0.3, ((k + 1) * TAU) / 4 - 0.3))),
  // 山が2つの波
  () => fn((x) => Math.cos((x * Math.PI) / 0.4) * 0.15, N, -0.8, 0.8),
];

// ---- グループ2（列2）
const G2 = [
  () => fn((x) => Math.sin(x * Math.PI * 5) * 0.06, N, -0.8, 0.8),
  // V：両端が上、中央が下
  () => fn((x) => 1.5 * Math.exp(-(x * x) * 6) - 0.75, N, -0.8, 0.8),
  // W：両端と中央が上、2つの谷が下
  () => fn((x) => -Math.cos(x * Math.PI * 2.25) * 0.75, N, -0.8, 0.8),
  // 上端5点・下端4点のジグザグ
  () => poly(Array.from({ length: 9 }, (_, i) => [-0.8 + i * 0.2, i % 2 ? 0.85 : -0.85]), N, false),
  () => Array.from({ length: N }, (_, i) => { const a = (TAU * i) / (N - 1); return [Math.sin(a) * 0.8, Math.sin(2 * a) * 0.8]; }),
  () => line([-0.75, 0], [0.75, 0], 60),
  () => line([-0.75, 0], [0.75, 0], 60),
  () => join(line([-0.75, 0], [0.75, 0], 40), line([0, -0.75], [0, 0.75], 40)),
  () => join(line([-0.8, -0.5], [0.8, -0.5], 40), line([-0.8, 0.5], [0.8, 0.5], 40)),
  // 山が4つの小さな三角波
  () => poly(Array.from({ length: 9 }, (_, i) => [-0.8 + i * 0.2, i % 2 ? -0.12 : 0.12]), N, false),
  // 左上から右下へ下る階段
  () => poly(Array.from({ length: 19 }, (_, i) => { const k = Math.floor((i + 1) / 2), m = Math.floor(i / 2); return [-0.6 + k * 0.13, -0.7 + m * 0.15]; }), N, false),
  () => join(...[-0.6, -0.38, -0.12, 0.06, 0.26, 0.52].map((x) => line([x, -0.8], [x, 0.8], 20))),
  // 半円状に並ぶ短い線（両端は水平）
  () => join(...Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (Math.PI * i) / 12; return line([Math.cos(a) * 0.55, Math.sin(a) * 0.55 + 0.35], [Math.cos(a) * 0.8, Math.sin(a) * 0.8 + 0.35], 8); })),
  // 上に向かってとがる爆発
  () => poly([[-0.8, 0.1], [-0.25, 0.4], [-0.55, -0.4], [-0.1, 0.4], [0, -0.55], [0.1, 0.4], [0.5, -0.35], [0.3, 0.3], [0.8, 0.1], [0.5, 0.4]], N, false),
  () => join(...Array.from({ length: 4 }, (_, i) => { const a = (Math.PI * i) / 4; return line([Math.cos(a) * -0.75, Math.sin(a) * -0.75], [Math.cos(a) * 0.75, Math.sin(a) * 0.75], 24); })),
  // 互い違いに並ぶ短い破線
  () => join(...Array.from({ length: 8 }, (_, r) => [0, 1].map((c) => { const x = -0.7 + c * 0.75 + (r % 2) * 0.25, y = -0.8 + r * 0.23; return line([x, y], [x + 0.35, y], 8); })).flat()),
];

// ---- グループ3〜5は文字/絵文字の輪郭から（文字で表せないものは関数で描く）
// 枠の中に矢印付きの X・Y 軸を描いた図
const axesBox = () => join(
  poly([[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]], 60),
  line([-0.8, 0.1], [0.8, 0.1], 24),
  line([0, -0.8], [0, 0.8], 24),
  poly([[-0.08, -0.65], [0, -0.8], [0.08, -0.65]], 10, false),
  poly([[0.62, 0.02], [0.75, 0.1], [0.62, 0.18]], 10, false),
);
const G3 = ['🎃', '💰', '🍸', '👅', '💘', '👽', '🌹', '❓', '❗', '🎀', '🐟', '🕒', '👊', '👩', '🧔', '😎'];
const G4 = ['✔', '✖', '🏃', '🧍', '👍', '✋', '✌', '🕊', '♥', 'OPEN', '🌜', '☺', 'MUSIC', 'PARTY', 'DANCE', 'HAPPY'];
const G5 = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '@', '$', 'LOVE', 'money', 'CRAZY', axesBox];

let glyphCanvas;
function glyphOutline(str) {
  const S = 96;
  glyphCanvas ??= document.createElement('canvas');
  glyphCanvas.width = S;
  glyphCanvas.height = S;
  const ctx = glyphCanvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, S, S);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let fs = 80;
  ctx.font = `bold ${fs}px sans-serif`;
  const w = ctx.measureText(str).width;
  if (w > S * 0.92) { fs = Math.floor((fs * S * 0.92) / w); ctx.font = `bold ${fs}px sans-serif`; }
  ctx.fillText(str, S / 2, S / 2 + 4);
  const img = ctx.getImageData(0, 0, S, S).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && img[(y * S + x) * 4 + 3] > 110;
  const edge = [];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++)
      if (on(x, y) && (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1))) edge.push([x, y]);
  if (!edge.length) return circle(0.5);
  // 近傍連結で並べる（遠い点に飛ぶときはペンアップ）
  const step = Math.max(1, Math.floor(edge.length / 220));
  const pts = edge.filter((_, i) => i % step === 0);
  const used = new Uint8Array(pts.length);
  const out = [];
  let cur = 0;
  used[0] = 1;
  for (let k = 1; k <= pts.length; k++) {
    out.push([(pts[cur][0] / S) * 2 - 1, (pts[cur][1] / S) * 2 - 1]);
    let bi = -1, bd = Infinity;
    for (let j = 0; j < pts.length; j++) {
      if (used[j]) continue;
      const d = (pts[j][0] - pts[cur][0]) ** 2 + (pts[j][1] - pts[cur][1]) ** 2;
      if (d < bd) { bd = d; bi = j; }
    }
    if (bi < 0) break;
    if (bd > (step * 3) ** 2) out.push(null);
    used[bi] = 1;
    cur = bi;
  }
  return out;
}

const cache = new Map();
/** group: 0..4, index: 0..15 */
export function getPattern(group, index) {
  const key = group * 16 + index;
  if (cache.has(key)) return cache.get(key);
  let pts;
  if (group === 0) pts = G1[index]();
  else if (group === 1) pts = G2[index]();
  else {
    const glyph = [G3, G4, G5][group - 2][index];
    pts = typeof glyph === 'function' ? glyph() : glyphOutline(glyph);
  }
  // y軸は上向きを正に（キャンバスは下向き）
  pts = pts.map((p) => (p ? [p[0], -p[1]] : null));
  cache.set(key, pts);
  return pts;
}

export const PATTERN_LABELS = [
  ['circle', 'circle', 'dashed circle', 'spiral', 'triangle', 'square', 'square', 'tilted star', 'star', '4 squares', 'ladder', 'dot row', 'scattered dots', '2 arcs', '4 arcs', 'wave'],
  ['ripple', 'V', 'W', 'zigzag', 'figure 8', 'line', 'line', 'cross', 'double line', 'small zigzag', 'stairs', '6 vertical lines', 'rays', 'burst', 'asterisk', 'dashed lines'],
  G3, G4, G5.map((g) => (typeof g === 'function' ? 'axes' : g)),
];

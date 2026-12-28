/* Aksi sukan untuk tirai3d.js, mengikut senarai acara sekolah 2027. Setiap babak: { nama, T (saat), siapa (warna), set, main(s, u) }.
   main menggerakkan atlet (s.r[i]), bola dan alat pada saat u, dan memulangkan kamera:
   { c: [x, y, z] pusat, w, h: ruang (meter) yang mesti nampak, az, el: arah pandang (radian), miring }.
   Atlet menghadap +Z. Sudut sendi dalam darjah: paha/lengan x negatif = ke depan, lutut x positif = bengkok. */
const SENDI = ['pg', 'tl', 'kp', 'bL', 'sL', 'bR', 'sR', 'aL', 'lL', 'kL', 'aR', 'lR', 'kR'];
const ASAS = { bL: [0, 0, 13], bR: [0, 0, -13], sL: -15, sR: -15, aL: [0, 0, 2.5], aR: [0, 0, -2.5] };

/** Pose: { sendi: x atau [x, y, z] } → 39 nombor. */
export function P(o, dari) {
  const v = dari ? Float32Array.from(dari) : new Float32Array(39), isi = q => Object.keys(q).forEach(k => {
    const i = SENDI.indexOf(k) * 3, a = q[k];
    if (Array.isArray(a)) { v[i] = a[0]; v[i + 1] = a[1]; v[i + 2] = a[2]; } else v[i] = a;
  });
  if (!dari) isi(ASAS);
  isi(o || {});
  return v;
}
export function campur(a, b, k) { const v = new Float32Array(39); for (let i = 0; i < 39; i++) v[i] = a[i] + (b[i] - a[i]) * k; return v; }
const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const licin = x => { x = jepit(x); return x * x * (3 - 2 * x); };
const antara = (u, a, b) => licin((u - a) / (b - a));
/** Rangka kunci [[saat, pose atau nombor atau [x,y,z]], …] dengan gerakan licin. */
function kunci(K, u) {
  if (u <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (u < K[i][0]) {
    const a = K[i - 1], b = K[i], k = licin((u - a[0]) / (b[0] - a[0]));
    if (typeof a[1] === 'number') return a[1] + (b[1] - a[1]) * k;
    return a[1].length === 39 ? campur(a[1], b[1], k) : a[1].map((x, j) => x + (b[1][j] - x) * k);
  }
  return K[K.length - 1][1];
}
const balistik = (a, b, tinggi, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 4 * tinggi * k * (1 - k), a[2] + (b[2] - a[2]) * k];
const lurus = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);

const SEDIA = P({ pg: 14, tl: 14, kp: -20, aL: [-48, 0, -8], lL: 72, kL: -26, aR: [-48, 0, 8], lR: 72, kR: -26, bL: [-38, 0, -4], sL: -78, bR: [-38, 0, 4], sR: -78 });
const TEGAK = P({ kp: 0, aL: -4, lL: 8, aR: 4, lR: 6 });

// ---------- Balapan ----------
function lari(s, u, T) {
  s.r.forEach((r, i) => {
    const depan = Math.sin(u * .8 + i * 2.6) * .6 + Math.sin(u * .4 + i * 4.1) * .25, x = (i - 1.5) * s.lebar;
    r.lari(s.jarak * (1.62 + i * .015) + i * .29, 1); r.letak(x, 0, depan - (1 - s.masuk) * (16 + i * 2.5)); r.jejak(1);
  });
  return { c: [0, .98, 0], w: 3 * s.lebar + 1.15, h: 2.2, az: -.32 + u / T * .64, el: .06, miring: .02 };
}
function lompatJauh(s, u) {
  const r = s.r[0], A = 1.55, B = 3.45, k = jepit((u - A) / (B - A));   // A lepas dari papan, B mendarat
  const terbang = kunci([
    [0, P({ pg: 2, tl: -6, aL: 26, lL: 6, kL: 32, aR: -84, lR: 92, kR: -5, bL: [-120, 0, -4], sL: -60, bR: [42, 0, 6], sR: -70 })],
    [.4, P({ pg: -8, tl: -16, kp: 12, aL: 14, lL: 58, kL: 28, aR: [2, 0, 0], lR: 66, kR: 28, bL: [-168, 0, -14], sL: -14, bR: [-168, 0, 14], sR: -14 })],
    [.78, P({ pg: 14, tl: 34, kp: -14, aL: -92, lL: 18, kL: -10, aR: -92, lR: 22, kR: -10, bL: [-86, 0, 0], sL: -8, bR: [-86, 0, 0], sR: -8 })],
    [1, P({ pg: 10, tl: 34, kp: -10, aL: -98, lL: 52, kL: -14, aR: -98, lR: 56, kR: -14, bL: [-70, 0, 0], sL: -10, bR: [-70, 0, 0], sR: -10 })],
    [1.3, P({ pg: 16, tl: 38, kp: -30, aL: -112, lL: 118, kL: -24, aR: -112, lR: 118, kR: -24, bL: [-64, 0, -10], sL: -20, bR: [-64, 0, 10], sR: -20 })]
  ], (u - A) / (B - A));
  let z, y = 0;
  if (u < A) { z = (u - A) * 6.4; r.lari(u * 1.9 + .04, 1.3); if (u > A - .12) r.pose(campur(r.nilai, terbang, licin((u - A + .12) / .12))); }
  else { z = k * 5; y = 4 * .82 * k * (1 - k); r.pose(terbang); }
  r.letak(0, y, z); r.jejak(u < B ? .7 : 0);
  s.pasir(u - B, [0, 0, 5.15]);
  return { c: [0, .95 + y * .5, z + .35], w: 2.7, h: 2.55, az: 1.12 - antara(u, .6, 4.2) * .62, el: .05 + antara(u, B, B + 1) * .1, miring: -.03, goncang: s.hentak(u - B) };
}
function lontarPeluru(s, u) {
  const r = s.r[0], L = 2.3;
  r.pose(kunci([
    [0, P({ pg: [26, 0, 0], tl: 20, kp: -26, aL: [4, 0, 4], lL: 34, kL: 6, aR: [-62, 0, 6], lR: 78, kR: -20, bL: [-74, 0, -10], sL: -18, bR: [-26, 0, 62], sR: -142 })],
    [.8, P({ pg: [34, 0, 0], tl: 24, kp: -30, aL: [-58, 0, 0], lL: 62, kL: 6, aR: [-78, 0, 6], lR: 98, kR: -24, bL: [-60, 0, -10], sL: -40, bR: [-26, 0, 62], sR: -142 })],
    [1.35, P({ pg: [16, 0, -8], tl: [6, -14, -10], kp: -4, aL: [22, 0, -20], lL: 8, kL: -8, aR: [-38, 0, 14], lR: 74, kR: -14, bL: [-88, 0, -34], sL: -14, bR: [-34, 0, 66], sR: -142 })],
    [1.95, P({ pg: [-6, 0, 0], tl: [-14, 10, 0], kp: -8, aL: [-16, 0, -12], lL: 4, kL: 0, aR: [16, 0, 12], lR: 26, kR: 20, bL: [-60, 0, -58], sL: -60, bR: [-84, 0, 46], sR: -132 })],
    [L, P({ pg: [4, 0, 0], tl: [-6, 26, 0], kp: -20, aL: [-10, 0, -8], lL: 2, kL: 26, aR: [22, 0, 8], lR: 14, kR: 34, bL: [-6, 0, -44], sL: -96, bR: [-142, 0, 12], sR: -6 })],
    [3.1, P({ pg: [18, 0, 0], tl: [20, 36, 0], kp: -26, aL: [26, 0, -4], lL: 22, kL: 24, aR: [-32, 0, 4], lR: 36, kR: -4, bL: [30, 0, -34], sL: -40, bR: [-104, 0, -12], sR: -10 })],
    [4.8, P({ pg: [10, 0, 0], tl: [12, 26, 0], kp: -26, aL: [22, 0, -4], lL: 30, kL: 20, aR: [-24, 0, 4], lR: 30, kR: -4, bL: [20, 0, -30], sL: -40, bR: [-92, 0, -8], sR: -16 })]
  ], u));
  r.letak(0, 0, kunci([[0, -.75], [.8, -.7], [1.4, 0], [4.8, .1]], u), kunci([[0, Math.PI], [.8, Math.PI], [1.5, Math.PI * .62], [2.2, .1], [4.8, 0]], u));
  const h = r.tangan('R', .05);
  if (u < L) { s.lepas = h; s.bola(0, h, .075, 'besi'); }
  else { const k = (u - L) / 1.9; s.bola(0, balistik(s.lepas || h, [-1.5, .1, 8.5], 1.5, k), .075, 'besi', 1); }
  return { c: [0, 1.06, .1 + antara(u, L, 4) * .3], w: 2.5, h: 2.5, az: 1.0 - antara(u, 0, 3) * .55, el: -.03 + antara(u, 2.6, 4.6) * .06, miring: .04, goncang: s.hentak(u - L) * .5 };
}
function ganti(s, u) {
  const a = s.r[0], b = s.r[1], X = 2.15, f = s.jarak * 1.66;   // a menghulur baton, b menerima
  const beri = antara(u, 1.2, 1.8) * (1 - antara(u, X + .1, X + .6)), terima = antara(u, .9, 1.5) * (1 - antara(u, X + .15, X + .6));
  a.lari(f, 1); a.pose(campur(a.nilai, P({ bR: [-66, 0, -4], sR: -12 }, a.nilai), beri));
  b.lari(f + .5, 1); b.pose(campur(b.nilai, P({ bR: [58, 0, 6], sR: -6, kp: [-6, 0, 0] }, b.nilai), terima));
  const jauh = kunci([[0, 2.1], [X - .15, 1.42], [X + .2, 1.42], [4.6, 3]], u);
  a.letak(0, 0, -jauh / 2); b.letak(.12, 0, jauh / 2); a.jejak(.8); b.jejak(.8);
  const ha = a.tangan('R', .04), hb = b.tangan('R', .04), k = antara(u, X - .1, X + .12);
  s.baton(lurus(ha, hb, k), k < .5 ? .5 : -.3);
  return { c: [0, .98, kunci([[0, 0], [X, 0], [4.6, .9]], u)], w: 2.7, h: 2.2, az: -1.15 + antara(u, 0, 4.6) * .55, el: .03, miring: .03 };
}

// ---------- Gelanggang ----------
function futsal(s, u) {
  const r = s.r[0], g = s.r[1], K = 1.55;
  const sepak = kunci([
    [K - .3, P({ pg: [-4, -16, 0], tl: [6, 26, 0], aL: [-22, 0, 0], lL: 28, kL: -6, aR: [38, 0, 6], lR: 98, kR: 30, bL: [-70, 0, -34], sL: -22, bR: [44, 0, 26], sR: -30 })],
    [K, P({ pg: [-10, 6, 0], tl: [18, 0, 0], aL: [6, 0, 0], lL: 16, kL: -8, aR: [-26, 0, 2], lR: 26, kR: 34, bL: [-10, 0, -44], sL: -26, bR: [-10, 0, 34], sR: -30 })],
    [K + .45, P({ pg: [-18, 22, 0], tl: [22, -20, 0], kp: -6, aL: [18, 0, 0], lL: 8, kL: 22, aR: [-98, 0, -6], lR: 10, kR: 30, bL: [38, 0, -40], sL: -20, bR: [-62, 0, 24], sR: -26 })],
    [3.4, P({ pg: [2, 6, 0], tl: [8, -4, 0], aL: [6, 0, 0], lL: 14, kL: 4, aR: [-30, 0, 0], lR: 30, kR: -4, bL: [10, 0, -26], sL: -40, bR: [-20, 0, 26], sR: -40 })]
  ], u);
  if (u < K - .3) { r.lari(u * 1.55 + .63, .7); if (u > K - .5) r.pose(campur(r.nilai, sepak, licin((u - K + .5) / .2))); } else r.pose(sepak);
  r.letak(-.12, 0, u < K ? (u - K) * 1.1 : jepit(u - K) * .25);
  const mula = [.02, .11, .42], k = (u - K) / .95;
  // Penjaga gol terjun ke kanan; bola masuk ke penjuru kiri
  g.pose(kunci([[K - .2, SEDIA], [K + .6, P({ pg: [0, 0, 74], tl: [0, 0, 12], aL: [-6, 0, -16], lL: 34, aR: [-30, 0, 10], lR: 60, bL: [-172, 0, -8], sL: -8, bR: [-172, 0, 8], sR: -8 })], [K + 1.15, P({ pg: [0, 0, 86], tl: [0, 0, 4], aL: [-4, 0, 0], lL: 12, aR: [-14, 0, 2], lR: 26, bL: [-160, 0, -8], sL: -20, bR: [-160, 0, 8], sR: -20 })]], u));
  const tj = antara(u, K, K + .75); g.letak(tj * .35, Math.sin(jepit((u - K) / 1.1) * Math.PI) * .5 + .02, 3.1, Math.PI);
  s.bola(0, k < 0 ? mula : k < 1 ? balistik(mula, [.95, 1.45, 4.35], .32, k) : [.95 + Math.sin(k * 9) * .02, Math.max(.11, 1.45 - (k - 1) * (k - 1) * 4), 4.35 - (k - 1) * .3], .11, 'putih', k > 0 && k < 1 ? 1 : 0, u * 9);
  s.jaring(k - 1, [.95, 1.45]);
  return { c: [.1, 1.02, 1.1 + antara(u, K, 3) * .7], w: 3.6, h: 2.5, az: 2.05 + antara(u, 0, 3.6) * .57, el: .05, miring: -.03, goncang: s.hentak(u - K) + s.hentak(u - K - .95) * .6 };
}
function bolaJaring(s, u) {
  const r = s.r[0], d = s.r[1], L = 1.75, gol = [0, 2.62, 1.75];
  r.pose(kunci([
    [0, P({ tl: 4, kp: -14, aL: -14, lL: 24, kL: -10, aR: -10, lR: 20, kR: -10, bL: [-128, 0, 20], sL: -78, bR: [-138, 0, -16], sR: -82 })],
    [1.1, P({ tl: 6, kp: -20, aL: -44, lL: 74, kL: -30, aR: -40, lR: 70, kR: -30, bL: [-126, 0, 20], sL: -92, bR: [-136, 0, -16], sR: -98 })],
    [L, P({ tl: -4, kp: -18, aL: 0, lL: 2, kL: 34, aR: 4, lR: 2, kR: 34, bL: [-150, 0, 6], sL: -30, bR: [-164, 0, -6], sR: -6 })],
    [3, P({ tl: -2, kp: -16, aL: 0, lL: 4, kL: 6, aR: 4, lR: 4, kR: 6, bL: [-134, 0, 4], sL: -40, bR: [-152, 0, -6], sR: -14 })]
  ], u));
  r.letak(0, Math.sin(jepit((u - L + .25) / .8) * Math.PI) * .1, -.45);
  d.pose(kunci([[.9, SEDIA], [L, P({ tl: -4, kp: -16, aL: 6, lL: 12, kL: 30, aR: 12, lR: 26, kR: 30, bL: [-168, 0, -4], sL: -6, bR: [-160, 0, 10], sR: -10 })], [2.9, TEGAK]], u));
  d.letak(-.12, Math.sin(jepit((u - L + .35) / .9) * Math.PI) * .34, .72, Math.PI);
  const a = r.tangan('R', .12), b = r.tangan('L', .1), h = [(a[0] * 1.6 + b[0]) / 2.6, (a[1] * 1.6 + b[1]) / 2.6 + .07, (a[2] * 1.6 + b[2]) / 2.6 + .03], k = (u - L) / 1.15;
  if (k < 0) s.lepas = h;
  s.bola(0, k < 0 ? h : k < 1 ? balistik(s.lepas || h, gol, .55, k) : [gol[0], Math.max(.11, gol[1] - Math.pow((k - 1) * 1.5, 2) * 3), gol[2]], .11, 'putih', k > 0 && k < 1 ? 1 : 0, u * 4);
  return { c: [.05, 1.42, .55], w: 2.75, h: 3.15, az: 1.05 - antara(u, 0, 4.4) * .75, el: -.04 + antara(u, 0, 3) * .06, miring: .02, goncang: s.hentak(u - L - 1.15) * .5 };
}
// Smash badminton dan spike bola tampar: lompatan yang sama, alat berbeza
const SMASH = H => [
  [H - .95, SEDIA],
  [H - .5, P({ pg: [-4, 0, 0], tl: [-10, -20, 0], kp: -10, aL: [10, 0, 0], lL: 62, kL: 26, aR: [22, 0, 0], lR: 80, kR: 26, bL: [-140, 0, -8], sL: -18, bR: [-96, 0, 56], sR: -112 })],
  [H - .14, P({ pg: [-10, 0, 0], tl: [-20, -28, 0], kp: -6, aL: [16, 0, 0], lL: 70, kL: 28, aR: [28, 0, 0], lR: 86, kR: 28, bL: [-150, 0, -8], sL: -14, bR: [-138, 0, 34], sR: -104 })],
  [H, P({ pg: [4, 0, 0], tl: [8, 10, 0], kp: -10, aL: [-20, 0, 0], lL: 40, kL: 22, aR: [6, 0, 0], lR: 52, kR: 26, bL: [-40, 0, -20], sL: -70, bR: [-166, 0, 8], sR: -10 })],
  [H + .25, P({ pg: [16, 0, 0], tl: [30, 28, 0], kp: -22, aL: [-46, 0, 0], lL: 30, kL: 10, aR: [-20, 0, 0], lR: 44, kR: 16, bL: [30, 0, -26], sL: -70, bR: [-62, 0, -10], sR: -10 })],
  [H + .85, P({ pg: [12, 0, 0], tl: [20, 16, 0], kp: -24, aL: [-52, 0, -4], lL: 66, kL: -18, aR: [-34, 0, 4], lR: 58, kR: -18, bL: [6, 0, -24], sL: -60, bR: [-26, 0, 4], sR: -30 })]
];
const SMASH_B = SMASH(1.75);
function badminton(s, u) {
  const r = s.r[0], H = 1.75;
  r.pose(kunci(SMASH_B, u)); r.letak(-.1, Math.sin(jepit((u - .95) / 1.45) * Math.PI) * .5, -.75);
  s.raket(0, r, u > H - .3 ? 0 : .5);
  const pukul = [.12, 2.72, -.42], k = u < H ? 0 : jepit((u - H) / .8);
  s.bulu(u < H ? balistik([.5, 1.9, 2.6], pukul, 1.0, jepit((u - .1) / (H - .1))) : lurus(pukul, [.5, .12, 3.3], k), u < H ? [0, -1, -.3] : [.1, -.65, 1], u >= H && k < 1);
  return { c: [.1, 1.32, .1], w: 2.6, h: 2.85, az: .95 - antara(u, 0, 4.2) * .6, el: -.05, miring: -.04, goncang: s.hentak(u - H) };
}
function bolaTampar(s, u) {
  const r = s.r[0], b = s.r[1], c = s.r[2], H = 1.75;
  r.pose(kunci(SMASH_B, u)); r.letak(0, Math.sin(jepit((u - .95) / 1.45) * Math.PI) * .58, -.85);
  [b, c].forEach((q, i) => {
    q.pose(kunci([[.9, SEDIA], [1.55, P({ pg: 2, tl: 4, kp: -4, aL: 6, lL: 14, kL: 30, aR: 6, lR: 14, kR: 30, bL: [-166, 0, 2], sL: -6, bR: [-166, 0, -2], sR: -6 })], [2.2, P({ pg: 2, tl: 4, aL: 4, lL: 14, kL: 26, aR: 4, lR: 14, kR: 26, bL: [-160, 0, 2], sL: -8, bR: [-160, 0, -2], sR: -8 })], [3, SEDIA]], u));
    q.letak(i ? .82 : -.5, Math.sin(jepit((u - 1.05 - i * .08) / 1.25) * Math.PI) * .42, .62 + i * .08, Math.PI);
  });
  const pukul = [.18, 2.62, -.52], k = (u - H) / .75;
  s.bola(0, u < H ? balistik([-1.5, 1.3, -.3], pukul, 1.05, jepit((u + .2) / (H + .2))) : k < 1 ? lurus(pukul, [.3, .12, 4.2], k) : balistik([.3, .12, 4.2], [.4, .12, 6], .6, jepit(k - 1)), .115, 'tampar', k > 0 && k < 1 ? 1 : 0, u * 8);
  return { c: [.1, 1.42, -.05], w: 2.85, h: 3.05, az: 1.18 - antara(u, 0, 4.2) * .6, el: -.05, miring: .04, goncang: s.hentak(u - H) };
}
function dodgeball(s, u) {
  const r = s.r[0], d = s.r[1], L = 1.45;
  r.pose(kunci([
    [0, SEDIA],
    [.95, P({ pg: [-8, -30, 0], tl: [-10, -34, 0], kp: [0, 40, 0], aL: [-58, 0, 0], lL: 62, kL: -6, aR: [14, 0, 6], lR: 24, kR: 4, bL: [-88, 0, -10], sL: -10, bR: [-60, 0, 84], sR: -96 })],
    [L, P({ pg: [10, 14, 0], tl: [14, 20, 0], kp: -12, aL: [-40, 0, 0], lL: 34, kL: 4, aR: [26, 0, 4], lR: 20, kR: 34, bL: [10, 0, -30], sL: -80, bR: [-134, 0, 30], sR: -14 })],
    [2, P({ pg: [24, 26, 0], tl: [30, 34, 0], kp: -34, aL: [-54, 0, 0], lL: 62, kL: -8, aR: [32, 0, 4], lR: 30, kR: 34, bL: [36, 0, -26], sL: -60, bR: [-54, 0, -16], sR: -12 })],
    [3.8, SEDIA]
  ], u)); r.letak(-.1, 0, -1.35 + antara(u, .9, 1.6) * .3);
  // Lawan mengelak ke belakang (gerak perlahan)
  d.pose(kunci([[1.3, SEDIA], [2.05, P({ pg: [-34, 0, 0], tl: [-34, 0, 0], kp: 18, aL: [-14, 0, -14], lL: 74, kL: 12, aR: [-8, 0, 14], lR: 70, kR: 12, bL: [10, 0, -78], sL: -14, bR: [10, 0, 78], sR: -14 })], [2.7, P({ pg: [-30, 0, 0], tl: [-34, 0, 0], kp: 18, aL: [-14, 0, -14], lL: 72, kL: 12, aR: [-8, 0, 14], lR: 70, kR: 12, bL: [4, 0, -74], sL: -18, bR: [4, 0, 74], sR: -18 })], [3.6, SEDIA]], u)); d.letak(0, 0, 1.35, Math.PI);
  const h = r.tangan('R', .13), k = (u - L) / 1.7;
  if (k < 0) s.lepas = h;
  s.bola(0, k < 0 ? h : balistik(s.lepas || h, [.05, 1.35, 4.4], .06, k), .125, 'ruby', k > 0 ? 1 : 0, u * 7);
  return { c: [0, 1, .1], w: 4, h: 2.4, az: -1.35 + antara(u, 0, 4) * .75, el: .03, miring: -.03, goncang: s.hentak(u - L) * .5 };
}
function pingPong(s, u) {
  const a = s.r[0], b = s.r[1], J = .95, n = Math.floor(u / J), k = u / J - n, dari = n % 2 ? 1 : -1;   // dari: sisi yang baru memukul
  const zp = 1.16, y0 = .97, x = i => Math.sin(i * 2.4) * .32, A = [x(n), y0 + .08, dari * zp], B = [x(n + 1), y0 + .08, -dari * zp], M = lurus(A, B, .68); M[1] = .8;
  s.bola(0, k < .68 ? balistik(A, M, .2, k / .68) : balistik(M, B, .06, (k - .68) / .32), .032, 'oren', .5);
  const ayun = (sisi) => { const q = (n % 2 ? 1 : -1) === sisi ? k : k - 1; return kunci([[-.55, 0], [-.18, -1], [.05, .6], [.3, 1], [.62, 0]], q); };
  [[a, -1], [b, 1]].forEach(([r, sisi], i) => {
    const q = ayun(sisi), kena = -Math.min(0, q), ikut = Math.max(0, q);
    r.pose(P({ pg: [16, -kena * 24 + ikut * 18, 0], tl: [18, -kena * 26 + ikut * 24, 0], kp: [-24, kena * 26 - ikut * 20, 0], aL: [-36, 0, -10], lL: 52, kL: -16, aR: [-40, 0, 10], lR: 56, kR: -16, bL: [-46, 0, -18], sL: -70, bR: [-34 + kena * 36 - ikut * 58, 0, 26 - ikut * 34], sR: -66 - ikut * 30 }));
    r.letak(x(n + ((dari === sisi) ? 0 : 1)) * -sisi * .5 + (sisi < 0 ? -.2 : .2), 0, sisi * 1.78, sisi < 0 ? 0 : Math.PI);
    s.bat(i, r);
  });
  return { c: [0, 1, 0], w: 4.1, h: 2.35, az: -1.25 + antara(u, 0, 4) * .8, el: .12, miring: .02 };
}
function catur(s, u) {
  const k = antara(u, 1.1, 2.1), j = antara(u, 2.0, 2.9);
  s.buah(0, [0, Math.sin(k * Math.PI) * .35, -1.5 + k * 1.5], 0);          // raja bergerak
  s.buah(1, [.18 + j * .75, 0, .05 + j * .35], j * j * 1.5);                // lawan tumbang
  s.buah(2, [-1, 0, -1], 0); s.buah(3, [1, 0, -2], 0); s.buah(4, [-1, 0, 1], 0); s.buah(5, [2, 0, -1], 0); s.buah(6, [-2, 0, -2], 0);
  return { c: [.3, .85, -.2], w: 4.2, h: 2.5, az: -.75 + u * .27, el: .24, miring: .02, goncang: s.hentak(u - 2.02) };
}

export const BABAK = [
  { nama: 'Lari Pecut', T: 5.4, siapa: [0, 1, 2, 3], set: 'trek', main: lari },
  { nama: 'Lompat Jauh', T: 5, siapa: [2], set: 'lompat', main: lompatJauh },
  { nama: 'Lontar Peluru', T: 4.6, siapa: [3], set: 'lontar', main: lontarPeluru },
  { nama: 'Futsal', T: 3.9, siapa: [0, 1], set: 'futsal', main: futsal },
  { nama: 'Bola Jaring', T: 4.2, siapa: [1, 2], set: 'jaring', main: bolaJaring },
  { nama: 'Badminton', T: 3.9, siapa: [3], set: 'badminton', main: badminton },
  { nama: 'Bola Tampar', T: 3.9, siapa: [2, 1, 1], set: 'tampar', main: bolaTampar },
  { nama: 'Dodgeball', T: 3.8, siapa: [0, 3], set: 'dodge', main: dodgeball },
  { nama: 'Ping Pong', T: 3.9, siapa: [1, 0], set: 'meja', main: pingPong },
  { nama: 'Catur', T: 4, siapa: [], set: 'catur', main: catur },
  { nama: 'Lari Berganti-ganti', T: 4.4, siapa: [3, 3], set: 'trek', main: ganti }
];

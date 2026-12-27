/* Badan pelari untuk tirai3d.js: satu permukaan licin berbentuk manusia, dikira dalam pelayar (tiada fail model).
   Otot dan sendi = "round cone" yang dicantum lembut (SDF) → permukaan (surface nets) → kulit pada tulang (skinning). */
import * as THREE from './vendor/three.module.min.js';

// Tulang: [nama, induk, x, y, z] dalam pose asas (menghadap +Z, tinggi 1.78 m)
export const TULANG = [
  ['pinggul', -1, 0, .94, 0], ['tulang', 0, 0, 1.06, 0], ['kepala', 1, 0, 1.52, .005],
  ['bahuL', 1, -.185, 1.415, 0], ['sikuL', 3, -.285, 1.155, 0], ['bahuR', 1, .185, 1.415, 0], ['sikuR', 5, .285, 1.155, 0],
  ['pahaL', 0, -.092, .915, 0], ['lututL', 7, -.112, .5, .008], ['bukuL', 8, -.13, .085, -.012],
  ['pahaR', 0, .092, .915, 0], ['lututR', 10, .112, .5, .008], ['bukuR', 11, .13, .085, -.012]
];
// [tulang, kumpulan, ax,ay,az, bx,by,bz, jejari a, jejari b]; kumpulan 0 badan, 1 tangan, 2 kaki
const B = [];
const satu = (t, g, a, b, ra, rb) => B.push([t, g, ...a, ...b, ra, rb]);
// Baju sukan longgar: pinggang lurus, hujung baju di pinggul
satu(0, 0, [-.066, .985, 0], [.066, .985, 0], .112, .112);
satu(1, 0, [-.062, 1.12, .002], [.062, 1.12, .002], .108, .108);
satu(1, 0, [-.07, 1.26, .002], [.07, 1.26, .002], .108, .108);
satu(1, 0, [-.1, 1.37, 0], [.1, 1.37, 0], .1, .1);
satu(1, 0, [0, 1.44, -.008], [0, 1.49, -.004], .068, .055);
satu(2, 0, [0, 1.48, 0], [0, 1.575, .016], .05, .049);
satu(2, 0, [0, 1.69, .004], [0, 1.675, .028], .088, .083);
satu(2, 0, [0, 1.655, .036], [0, 1.602, .062], .06, .036);
satu(2, 0, [0, 1.668, .108], [0, 1.648, .118], .008, .012);
[-1, 1].forEach(s => {
  const T = s < 0 ? 0 : 2, K = s < 0 ? 0 : 3, X = (x, y, z) => [s * x, y, z];
  satu(1, 0, X(.04, 1.5, -.02), X(.155, 1.44, -.012), .036, .04);
  // Seluar pendek longgar (kumpulan 3: dipotong rata di hujung)
  satu(7 + K, 3, X(.086, .93, -.008), X(.115, .64, .004), .1, .112);
  satu(3 + T, 1, X(.182, 1.418, 0), X(.206, 1.36, 0), .06, .048);
  satu(3 + T, 1, X(.19, 1.4, 0), X(.285, 1.155, 0), .045, .034);
  satu(3 + T, 1, X(.225, 1.315, .016), X(.255, 1.235, .014), .035, .032);
  satu(3 + T, 1, X(.222, 1.32, -.02), X(.26, 1.225, -.014), .034, .027);
  satu(4 + T, 1, X(.285, 1.155, 0), X(.372, .93, 0), .034, .022);
  satu(4 + T, 1, X(.297, 1.12, .004), X(.325, 1.05, .002), .037, .031);
  satu(4 + T, 1, X(.378, .912, .004), X(.394, .868, .012), .024, .029);
  satu(4 + T, 1, X(.392, .862, .018), X(.385, .848, .03), .022, .017);
  satu(7 + K, 2, X(.092, .9, 0), X(.112, .5, .008), .083, .046);
  satu(7 + K, 2, X(.108, .8, .028), X(.114, .6, .03), .06, .041);
  satu(7 + K, 2, X(.092, .79, -.035), X(.108, .59, -.022), .056, .036);
  satu(8 + K, 2, X(.112, .505, .016), X(.114, .465, .014), .046, .04);
  satu(8 + K, 2, X(.112, .49, 0), X(.13, .1, -.01), .042, .027);
  satu(8 + K, 2, X(.105, .41, -.026), X(.116, .31, -.026), .044, .034);
  satu(9 + K, 2, X(.13, .058, -.046), X(.134, .046, .07), .036, .038);
  satu(9 + K, 2, X(.132, .05, .06), X(.138, .036, .138), .037, .026);
});

function jarak(p, x, y, z) {   // round cone (anggaran): kapsul dengan jejari berubah
  const bx = p[5] - p[2], by = p[6] - p[3], bz = p[7] - p[4], ax = x - p[2], ay = y - p[3], az = z - p[4];
  const h = Math.max(0, Math.min(1, (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz)));
  return Math.hypot(ax - bx * h, ay - by * h, az - bz * h) - (p[8] + (p[9] - p[8]) * h);
}
const cantum = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function medan(x, y, z) {
  let badan = 9, tangan = 9, kaki = 9, seluar = 9; const s = x < 0;
  for (let i = 0; i < B.length; i++) {
    const p = B[i], g = p[1];
    if (g && (p[2] < 0) !== s) continue;   // tangan & kaki kiri/kanan tidak melekat
    const d = jarak(p, x, y, z);
    if (g === 0) badan = cantum(badan, d, .045); else if (g === 1) tangan = cantum(tangan, d, .03); else if (g === 3) seluar = Math.max(d, .69 - y); else kaki = cantum(kaki, d, .035);
  }
  return Math.min(cantum(cantum(badan, seluar, .05), tangan, .025), kaki);
}

/** Geometri berkulit: position, normal, skinIndex, skinWeight. */
export function binaBadan(S) {
  const x0 = -.45, y0 = -.02, z0 = -.17, nx = Math.ceil(.9 / S) + 1, ny = Math.ceil(1.83 / S) + 1, nz = Math.ceil(.36 / S) + 1;
  const f = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f[id(i, j, k)] = medan(x0 + i * S, y0 + j * S, z0 + k * S);
  const peta = new Int32Array(nx * ny * nz).fill(-1), pos = [], ind = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (let e = 0; e < 12; e++) {
      const p = e >> 2, u = e & 1, v = (e >> 1) & 1;   // 12 tepi kubus
      const a = p === 0 ? [0, u, v] : p === 1 ? [u, 0, v] : [u, v, 0], b = a.slice(); b[p] = 1;
      const fa = f[id(i + a[0], j + a[1], k + a[2])], fb = f[id(i + b[0], j + b[1], k + b[2])];
      if ((fa < 0) === (fb < 0)) continue;
      const t = fa / (fa - fb); sx += a[0] + (b[0] - a[0]) * t; sy += a[1] + (b[1] - a[1]) * t; sz += a[2] + (b[2] - a[2]) * t; n++;
    }
    if (n) { peta[id(i, j, k)] = pos.length / 3; pos.push(x0 + (i + sx / n) * S, y0 + (j + sy / n) * S, z0 + (k + sz / n) * S); }
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const c = f[id(i, j, k)] < 0;
    [[1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 1, 0, 0, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 0, 0, 1, 0]].forEach(d => {
      if (c === f[id(i + d[0], j + d[1], k + d[2])] < 0) return;
      const q = (u, v) => peta[id(i - d[3] * u - d[6] * v, j - d[4] * u - d[7] * v, k - d[5] * u - d[8] * v)];
      const a = q(1, 1), b = q(0, 1), e = q(0, 0), g = q(1, 0);
      if (c) ind.push(a, b, e, a, e, g); else ind.push(a, e, b, a, g, e);
    });
  }
  const n = pos.length / 3, nor = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), w = new Float64Array(TULANG.length), e = .004;
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    const gx = medan(x + e, y, z) - medan(x - e, y, z), gy = medan(x, y + e, z) - medan(x, y - e, z), gz = medan(x, y, z + e) - medan(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1;
    nor.set([gx / l, gy / l, gz / l], v * 3);
    w.fill(0);
    B.forEach(p => { if (p[1] && (p[2] < 0) !== (x < 0)) return; const q = Math.exp(-Math.max(0, jarak(p, x, y, z)) / .013); if (q > w[p[0]]) w[p[0]] = q; });
    const u = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), jum = u.reduce((a, i) => a + w[i], 0);
    u.forEach((i, k) => { si[v * 4 + k] = i; sw[v * 4 + k] = w[i] / jum; });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  g.setIndex(ind);
  return g;
}
export function binaTulang() {
  const o = TULANG.map(t => { const b = new THREE.Bone(); b.name = t[0]; return b; });
  TULANG.forEach((t, i) => { const p = t[1] < 0 ? [0, 0, 0, 0, 0] : TULANG[t[1]]; o[i].position.set(t[2] - p[2], t[3] - p[3], t[4] - p[4]); if (t[1] >= 0) o[t[1]].add(o[i]); });
  return o;
}

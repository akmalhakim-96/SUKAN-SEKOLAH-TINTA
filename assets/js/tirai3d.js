/* Pentas 3D halaman "coming soon": atlet kristal (Sapphire, Topaz, Ruby, Emerald) melakukan sukan sekolah satu demi satu
   (aksi3d.js) dengan kamera dan transisi sinematik. Dimuat oleh tirai.js hanya bila halaman itu dipapar. mula(kanvas) → { lukis(t), saiz(), dorong(), henti() }.
   Kanvas lut sinar: angka kiraan hari (HTML) berada di BELAKANG pelari. */
import * as THREE from './vendor/three.module.min.js';
import { binaBadan, binaTulang } from './badan3d.js?v=20261228a';
import { BABAK, P } from './aksi3d.js?v=20261228a';

const PERMATA = [
  { warna: 0x1E6BFF, gelap: 0x06226E, cahaya: '#4C8DFF' },   // SAPPHIRE
  { warna: 0xFFB300, gelap: 0x8A4200, cahaya: '#FFC93D' },   // TOPAZ
  { warna: 0xF0184A, gelap: 0x6E0519, cahaya: '#FF4D74' },   // RUBY
  { warna: 0x0DBE74, gelap: 0x034A2C, cahaya: '#37E29B' }    // EMERALD
];
const DARJAH = Math.PI / 180;

// Kitaran larian pecut: [fasa 0–1, darjah]. Fasa 0 = kaki mendarat.
const PINGGUL = [[0, 34], [.12, 8], [.3, -24], [.4, -18], [.52, 14], [.66, 62], [.76, 82], [.87, 62]];
const LUTUT = [[0, 16], [.12, 36], [.3, 8], [.42, 62], [.54, 122], [.66, 126], [.78, 92], [.9, 28]];
const BUKU = [[0, 4], [.12, 16], [.3, -36], [.45, -26], [.66, 6], [.85, 10]];

/** Interpolasi licin berkitar (Catmull-Rom) antara titik kunci. */
function lengkung(titik, f) {
  const n = titik.length;
  f = ((f % 1) + 1) % 1;
  let i = n - 1;
  while (i > 0 && titik[i][0] > f) i--;
  const p = k => { const w = Math.floor((i + k) / n), q = titik[((i + k) % n + n) % n]; return [q[0] + w, q[1]]; };
  const a = p(-1), b = p(0), c = p(1), d = p(2), h = c[0] - b[0], u = (f - b[0]) / h;
  const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c[1] + (u3 - u2) * m2;
}

// Batu permata potongan brilliant
const BATU = new THREE.LatheGeometry([[0, -1], [.98, .08], [1, .16], [.62, .48], [0, .48]].map(p => new THREE.Vector2(p[0], p[1])), 8);

function persekitaran(renderer) {   // pantulan studio: jalur cahaya lembut atas latar gelap
  const s = new THREE.Scene(); s.background = new THREE.Color(0x060d24);
  const jalur = (w, h, x, y, z, warna, kuat) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(warna).multiplyScalar(kuat), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  jalur(6, 2.2, 0, 7, 2, 0xffffff, 9); jalur(1.6, 7, -7, 2, 3, 0x9fc4ff, 7); jalur(1.6, 7, 7, 2, 3, 0xffe0a8, 7);
  jalur(8, 1, 0, 1, -8, 0x6f9bff, 5); jalur(2, 2, 3, 4, 7, 0xffffff, 6); jalur(10, 10, 0, -7, 0, 0x142a66, 1);
  const p = new THREE.PMREMGenerator(renderer), rt = p.fromScene(s, .02);
  p.dispose();
  return rt.texture;
}

/** Bahan kristal gelap: pantulan studio + cahaya permata di tepi badan (fresnel); baju warna rumah, kasut putih. */
function bahanKristal(p, env, cermin) {
  const b = new THREE.MeshPhysicalMaterial({ color: p.warna, metalness: .55, roughness: .24, clearcoat: .35, clearcoatRoughness: .2, envMap: env, envMapIntensity: 1.25,
    side: cermin ? THREE.BackSide : THREE.FrontSide, transparent: !!cermin, opacity: cermin ? .22 : 1 });
  const u = { tepi: { value: new THREE.Color(p.cahaya) }, kuat: { value: 1 } };
  b.userData.u = u;
  b.onBeforeCompile = s => {
    s.uniforms.uTepi = u.tepi; s.uniforms.uKuat = u.kuat;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAsal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAsal = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTepi; uniform float uKuat; varying vec3 vAsal;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        // Kawasan pakaian ikut pose asas badan: baju berlengan pendek, seluar pendek, kasut
        float ax = abs(vAsal.x), y0 = vAsal.y, lengan = smoothstep(-.004, .004, ax - (.135 + (1.415 - y0) * .385)), panjang = (ax - .185) * .359 + (1.415 - y0) * .932;
        #define TEPI(v) smoothstep(-.0025, .0025, v)
        float kasut = 1. - TEPI(y0 - .098), seluar = TEPI(y0 - .682) * (1. - TEPI(y0 - .93)) * (1. - step(.3, ax));
        float baju = TEPI(y0 - .93) * (1. - TEPI(y0 - ax * .35 - 1.452)) * mix(1., 1. - TEPI(panjang - .135), lengan), fabrik = max(baju, seluar);
        // Jalur putih pada dada, tepi seluar dan ikat kepala
        float jalur = baju * smoothstep(.004, .0, abs(vAsal.y - 1.262 - abs(vAsal.x) * .35) - .016);
        jalur = max(jalur, baju * lengan * smoothstep(.003, .0, abs(panjang - .118) - .008));
        jalur = max(jalur, seluar * smoothstep(.004, .0, abs(vAsal.z) - .012) * step(.12, abs(vAsal.x)));
        jalur = max(jalur, smoothstep(.003, .0, abs(vAsal.y - 1.703) - .011) * step(1.6, vAsal.y));
        vec3 jt = diffuseColor.rgb;
        diffuseColor.rgb = mix(jt * .5, jt, baju);
        diffuseColor.rgb = mix(diffuseColor.rgb, jt * .3 + vec3(.0, .004, .02), seluar);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .95, 1.), max(kasut, jalur));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.2, .5, max(fabrik, jalur));')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(.45, .1, max(max(fabrik, kasut), jalur));')
      .replace('#include <opaque_fragment>', `float fr = pow(1. - clamp(abs(dot(normalize(vViewPosition), normal)), 0., 1.), 2.4);
        outgoingLight += uTepi * fr * 1.5 * uKuat * (1. - kasut * .7) * (1. - fabrik * .35);
        #include <opaque_fragment>`);
  };
  return b;
}

const PEMEGANG = [[-1, .107, -.29, .02], [1, .107, -.29, .02]];
/** Seorang atlet (dengan pantulan di lantai). Pose = 39 sudut (aksi3d.js); kaki terendah sentiasa di lantai + lompat. */
function atlet(env, bentuk) {
  const satu = cermin => {
    const bahan = bahanKristal(PERMATA[0], env, cermin), akar = new THREE.Group(), badan = new THREE.Group(), t = binaTulang();
    const kulit = new THREE.SkinnedMesh(bentuk, bahan); kulit.frustumCulled = false; kulit.renderOrder = cermin ? 2 : 4;
    badan.add(t[0]); badan.add(kulit); akar.add(badan); akar.updateMatrixWorld(true); kulit.bind(new THREE.Skeleton(t));
    if (cermin) akar.scale.y = -1;
    return { bahan, akar, badan, t };
  };
  const a = satu(false), c = satu(true), v = new THREE.Vector3(), larian = new Float32Array(39), D = DARJAH;
  const o = {
    a, c, nilai: larian, kuatJejak: 0,
    pose(n) { o.nilai = n; [a, c].forEach(q => q.t.forEach((b, i) => b.rotation.set(n[i * 3] * D, n[i * 3 + 1] * D, n[i * 3 + 2] * D))); },
    lari(f, laju) {
      const n = Float32Array.from(P()), ayun = Math.sin((f + .02) * Math.PI * 2);
      [21, 30].forEach((k, i) => { const q = f + i * .5; n[k] = -lengkung(PINGGUL, q); n[k + 3] = lengkung(LUTUT, q); n[k + 6] = -lengkung(BUKU, q); });
      [[9, -1], [15, 1]].forEach(([k, s]) => { const w = ayun * s; n[k] = w * 50 + 6; n[k + 2] = -s * 13; n[k + 3] = -(96 - w * 16); n[k + 5] = -s * 16; });
      n[0] = 6 + laju * 3; n[1] = -ayun * 7.5; n[2] = Math.cos(f * Math.PI * 2) * 1.4; n[3] = 3 + laju * 2; n[4] = ayun * 15; n[6] = -(8 + laju * 4); n[7] = -ayun * 7;
      o.terbang = Math.max(0, Math.sin(f * Math.PI * 4 - 1.35)) * .07;
      o.pose(n);
    },
    letak(x, y, z, pusing) {
      a.badan.position.y = 0; a.akar.position.set(x, 0, z); a.akar.rotation.y = pusing || 0; a.akar.updateMatrixWorld(true);
      let rendah = 9;
      [9, 12].forEach(k => [[-.07, .15], [-.07, -.06]].forEach(q => { rendah = Math.min(rendah, v.set(0, q[0], q[1]).applyMatrix4(a.t[k].matrixWorld).y); }));
      // Terjun / rebah: badan pun tidak menembusi lantai
      [0, 1, 2].forEach(k => { rendah = Math.min(rendah, a.t[k].getWorldPosition(v).y - .13); });
      const naik = y + (o.terbang || 0) - rendah; o.terbang = 0;
      a.badan.position.y = c.badan.position.y = naik; a.akar.updateMatrixWorld(true);
      c.akar.position.copy(a.akar.position); c.akar.rotation.y = a.akar.rotation.y; o.x = x; o.z = z;
    },
    /** Kedudukan tangan (meter). jauh: jarak objek daripada tapak tangan. */
    tangan(s, jauh) { const q = PEMEGANG[s === 'R' ? 1 : 0]; v.set(q[0] * (q[1] + (jauh || 0) * .3), q[2] - (jauh || 0), q[3]).applyMatrix4(a.t[s === 'R' ? 6 : 4].matrixWorld); return [v.x, v.y, v.z]; },
    jejak(k) { o.kuatJejak = k; },
    papar(p) { a.akar.visible = c.akar.visible = !!p; if (p && o.p !== p) { o.p = p; [a, c].forEach(q => { q.bahan.color.set(p.warna); q.bahan.userData.u.tepi.value.set(p.cahaya); }); } }
  };
  return o;
}

function kanvasTeks(l, t, lukis) { const c = document.createElement('canvas'); c.width = l; c.height = t; lukis(c.getContext('2d')); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; }

export function mula(kanvas) {
  const renderer = new THREE.WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  const adegan = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(34, 1, .1, 80);
  const env = persekitaran(renderer);
  adegan.add(new THREE.HemisphereLight(0xbcd2ff, 0x0a1440, 1.1));
  const utama = new THREE.DirectionalLight(0xffffff, 3.2); utama.position.set(-3, 6, 5); adegan.add(utama);
  const rim = new THREE.DirectionalLight(0x8fb6ff, 4); rim.position.set(3, 4, -6); adegan.add(rim);

  // --- Trek: empat lorong bercahaya yang meluncur ke belakang ---
  const trekTex = kanvasTeks(512, 512, c => {
    c.fillStyle = '#0a1a46'; c.fillRect(0, 0, 512, 512);
    PERMATA.forEach((p, i) => {
      const x = i * 128, g = c.createLinearGradient(x, 0, x + 128, 0);
      g.addColorStop(0, p.cahaya + '00'); g.addColorStop(.5, p.cahaya + '3c'); g.addColorStop(1, p.cahaya + '00');
      c.fillStyle = g; c.fillRect(x, 0, 128, 512);
      c.fillStyle = p.cahaya + '30'; c.fillRect(x + 61, 40, 6, 190);
    });
    c.fillStyle = '#ffffff'; for (let i = 0; i <= 4; i++) c.fillRect(Math.min(507, Math.max(0, i * 128 - 2.5)), 0, 5, 512);
  });
  trekTex.wrapT = THREE.RepeatWrapping; trekTex.repeat.set(1, 9); trekTex.anisotropy = 8;
  const pudar = kanvasTeks(4, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#000'); g.addColorStop(.42, '#777'); g.addColorStop(.7, '#fff'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(0, 0, 4, 256); });
  pudar.colorSpace = THREE.NoColorSpace;
  const trek = new THREE.Mesh(new THREE.PlaneGeometry(4, 36), new THREE.MeshBasicMaterial({ map: trekTex, alphaMap: pudar, transparent: true, opacity: .8, depthWrite: false, toneMapped: false }));
  trek.rotation.x = -Math.PI / 2; trek.position.z = -9; trek.renderOrder = 1; adegan.add(trek);

  // --- Pelari, bayang cahaya di kaki, dan pantulan di trek ---
  const kabur = kanvasTeks(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const jejakTex = kanvasTeks(8, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.7, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, 8, 256); });
  const bentuk = binaBadan(innerWidth > 900 ? .0155 : .019);
  const semua = PERMATA.map(() => {
    const r = atlet(env, bentuk); adegan.add(r.a.akar); adegan.add(r.c.akar);
    const lampu = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: kabur, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false }));
    lampu.rotation.x = -Math.PI / 2; lampu.position.y = .012; lampu.renderOrder = 3; adegan.add(lampu);
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: kabur, transparent: true, opacity: .34, blending: THREE.AdditiveBlending, depthWrite: false }));
    aura.scale.set(2.3, 3, 1); aura.renderOrder = 0; adegan.add(aura);
    // Jejak cahaya laju di belakang pelari
    const jejak = [[-.2, 1.12, .012, 5], [.2, 1.2, .009, 6.5], [-.09, .5, .008, 4.4], [.1, .34, .011, 5.6], [0, .02, .3, 7]].map(q => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(q[2], q[3]).translate(0, q[3] / 2, 0), new THREE.MeshBasicMaterial({ map: jejakTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.userData.q = q; m.renderOrder = 3; adegan.add(m); return m;
    });
    r.hiasan = { lampu, aura, jejak };
    return r;
  });

  // --- Lantai gelanggang dan alat setiap sukan ---
  const lantaiTex = kanvasTeks(256, 256, c => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(44,88,214,.75)'); g.addColorStop(.45, 'rgba(18,44,128,.6)'); g.addColorStop(1, 'rgba(6,14,46,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(17, 17), new THREE.MeshBasicMaterial({ map: lantaiTex, transparent: true, depthWrite: false, toneMapped: false }));
  lantai.rotation.x = -Math.PI / 2; lantai.renderOrder = 1; adegan.add(lantai);
  const terang = new THREE.MeshBasicMaterial({ color: 0xe9f0ff, transparent: true, opacity: .9, depthWrite: false, toneMapped: false });
  const logam = new THREE.MeshPhysicalMaterial({ color: 0xe8efff, metalness: .7, roughness: .2, envMap: env });
  const jala = new THREE.LineBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: .5 });
  const garis = (g, x1, z1, x2, z2, l) => { const p = Math.hypot(x2 - x1, z2 - z1), m = new THREE.Mesh(new THREE.PlaneGeometry(l || .05, p + (l || .05)), terang); m.rotation.set(-Math.PI / 2, 0, Math.atan2(x2 - x1, z2 - z1)); m.position.set((x1 + x2) / 2, .008, (z1 + z2) / 2); m.renderOrder = 2; g.add(m); };
  const kotak = (g, x, z) => { garis(g, -x, -z, x, -z); garis(g, -x, z, x, z); garis(g, -x, -z, -x, z); garis(g, x, -z, x, z); };
  const bulat = (g, r, x, z, dari, sudut) => { const m = new THREE.Mesh(new THREE.RingGeometry(r - .025, r + .025, 72, 1, dari || 0, sudut || Math.PI * 2), terang); m.rotation.x = -Math.PI / 2; m.position.set(x, .008, z); m.renderOrder = 2; g.add(m); };
  const tiang = (g, a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 14), m || logam); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); o.renderOrder = 4; g.add(o); return o; };
  /** Jaring segi empat bergaris: sudut asal + dua arah. */
  const anyam = (g, o, u, v, nu, nv) => { const q = []; for (let i = 0; i <= nu; i++) q.push(...o.map((x, k) => x + u[k] * i / nu), ...o.map((x, k) => x + u[k] * i / nu + v[k])); for (let i = 0; i <= nv; i++) q.push(...o.map((x, k) => x + v[k] * i / nv), ...o.map((x, k) => x + v[k] * i / nv + u[k])); const m = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(q, 3)), jala); m.renderOrder = 5; g.add(m); return m; };
  const alat = {}, bina = (n, f) => { const g = new THREE.Group(); f(g); g.visible = false; adegan.add(g); alat[n] = g; };
  bina('lompat', g => {
    garis(g, -.62, -14, -.62, .3); garis(g, .62, -14, .62, .3); garis(g, -.62, .1, .62, .1, .2);
    const pasir = kanvasTeks(256, 256, c => { c.fillStyle = '#c9a45c'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.123, k = a - Math.floor(a), l = b - Math.floor(b); c.fillStyle = i % 9 ? (i % 2 ? 'rgba(255,236,180,.35)' : 'rgba(96,64,22,.3)') : 'rgba(255,255,255,.9)'; c.fillRect(k * 256, l * 256, 1.6, 1.6); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 7), new THREE.MeshBasicMaterial({ map: pasir, color: 0xd8c9a8, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(0, .006, 4.9); m.renderOrder = 2; g.add(m); kotak(g, 1.38, 0); garis(g, -1.38, 1.4, -1.38, 8.4, .08); garis(g, 1.38, 1.4, 1.38, 8.4, .08); garis(g, -1.38, 1.4, 1.38, 1.4, .08); garis(g, -1.38, 8.4, 1.38, 8.4, .08);
  });
  bina('lontar', g => { bulat(g, 1.07, 0, -.35); bulat(g, 4, 0, -.35, -Math.PI / 2 - .32, .64); bulat(g, 6, 0, -.35, -Math.PI / 2 - .32, .64); garis(g, 0, .7, -2.6, 8); garis(g, 0, .7, 2.6, 8); const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .1, .11), logam); m.position.set(0, .05, .76); g.add(m); });
  let jaringGol = null, titikGol = null;
  bina('futsal', g => { kotak(g, 3, 5); bulat(g, 1.6, 0, 3.6, 0, Math.PI); tiang(g, [-1.5, 0, 3.6], [-1.5, 2, 3.6], .045); tiang(g, [1.5, 0, 3.6], [1.5, 2, 3.6], .045); tiang(g, [-1.545, 2, 3.6], [1.545, 2, 3.6], .045); jaringGol = anyam(g, [-1.5, 0, 4.4], [3, 0, 0], [0, 2, 0], 24, 16); anyam(g, [-1.5, 2, 3.6], [3, 0, 0], [0, 0, .8], 24, 6); anyam(g, [-1.5, 0, 3.6], [0, 0, .8], [0, 2, 0], 6, 16); anyam(g, [1.5, 0, 3.6], [0, 0, .8], [0, 2, 0], 6, 16); titikGol = Float32Array.from(jaringGol.geometry.attributes.position.array); });
  bina('jaring', g => {
    bulat(g, 2.4, 0, 1.98, Math.PI, Math.PI); garis(g, -3, 2.1, 3, 2.1); tiang(g, [0, 0, 2.12], [0, 2.62, 2.12], .035); tiang(g, [0, 2.6, 2.12], [0, 2.6, 1.98], .02);
    const m = new THREE.Mesh(new THREE.TorusGeometry(.21, .016, 10, 40), new THREE.MeshPhysicalMaterial({ color: 0xffc93d, metalness: .5, roughness: .25, envMap: env, emissive: 0x6b4300 })); m.rotation.x = Math.PI / 2; m.position.set(0, 2.62, 1.75); g.add(m);
    const q = []; for (let i = 0; i < 14; i++) [[0, .21, .12, .15], [1, .21, .12, .15]].forEach(k => { const a = (i + (k[0] ? 1 : 0)) / 14 * Math.PI * 2, b = (i + (k[0] ? 0 : 1)) / 14 * Math.PI * 2; q.push(Math.cos(a) * .21, 0, Math.sin(a) * .21, Math.cos(b) * .13, -.38, Math.sin(b) * .13); }); const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(q, 3)), jala); l.position.copy(m.position); g.add(l);
  });
  const net = (g, x, z, a, b) => { tiang(g, [-x, 0, z], [-x, b + .03, z], .03); tiang(g, [x, 0, z], [x, b + .03, z], .03); anyam(g, [-x, a, z], [2 * x, 0, 0], [0, b - a, 0], Math.round(x * 24), Math.round((b - a) * 12)); [a, b].forEach(y => tiang(g, [-x, y, z], [x, y, z], .016, terang)); };
  bina('badminton', g => { kotak(g, 2.6, 4.6); garis(g, -2.6, -1.1, 2.6, -1.1); garis(g, -2.6, 2.9, 2.6, 2.9); garis(g, 0, -4.6, 0, -1.1); garis(g, 0, 2.9, 0, 4.6); net(g, 2.6, .9, .8, 1.55); });
  bina('tampar', g => { kotak(g, 3.2, 5); garis(g, -3.2, -2.1, 3.2, -2.1); garis(g, -3.2, 2.6, 3.2, 2.6); net(g, 3.2, .12, 1.45, 2.32); });
  bina('dodge', g => { kotak(g, 2.4, 4.4); garis(g, -2.4, 0, 2.4, 0, .07); bulat(g, .9, 0, 0); });
  bina('meja', g => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.45, .04, 2.5), new THREE.MeshPhysicalMaterial({ color: 0x1348b8, metalness: .3, roughness: .3, clearcoat: .6, envMap: env })); m.position.y = .74; m.renderOrder = 3; g.add(m); [[-.725, 0, .02, 2.5], [.725, 0, .02, 2.5], [0, 0, .012, 2.5], [0, -1.25, 1.45, .02], [0, 1.25, 1.45, .02]].forEach(q => { const l = new THREE.Mesh(new THREE.BoxGeometry(q[2], .004, q[3]), terang); l.position.set(q[0], .763, q[1]); l.renderOrder = 4; g.add(l); }); [[-.6, -1], [.6, -1], [-.6, 1], [.6, 1]].forEach(q => tiang(g, [q[0], 0, q[1]], [q[0], .72, q[1]], .025)); anyam(g, [-.8, .765, 0], [1.6, 0, 0], [0, .14, 0], 44, 4); tiang(g, [-.8, .905, 0], [.8, .905, 0], .006, terang); });
  const buah = [];
  bina('catur', g => {
    for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) { const d = Math.hypot(i + .5, j + .5), m = new THREE.Mesh(new THREE.PlaneGeometry(.985, .985), new THREE.MeshBasicMaterial({ color: (i + j) % 2 ? 0xcfdcff : 0x14327f, transparent: true, opacity: ((i + j) % 2 ? .5 : .75) * Math.max(0, 1 - d / 5), depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(i + 1, .004, j + 1); m.renderOrder = 1; g.add(m); }
    const kaki = [[0, 0], [.36, 0], [.37, .07], [.31, .11], [.33, .16], [.22, .24]], B = {
      raja: [...kaki, [.15, .5], [.12, .95], [.13, 1.12], [.23, 1.17], [.23, 1.21], [.15, 1.25], [.21, 1.52], [.16, 1.58], [0, 1.62]],
      permaisuri: [...kaki, [.14, .5], [.11, .9], [.12, 1.02], [.21, 1.07], [.21, 1.1], [.13, 1.14], [.23, 1.4], [.17, 1.38], [.06, 1.44], [.07, 1.5], [0, 1.55]],
      gajah: [...kaki, [.13, .45], [.1, .8], [.18, .85], [.18, .88], [.12, .92], [.17, 1.06], [.12, 1.24], [.03, 1.33], [.04, 1.38], [0, 1.41]],
      benteng: [...kaki, [.19, .4], [.17, .78], [.25, .86], [.26, 1.06], [.19, 1.06], [.18, .98], [0, .98]],
      bidak: [[0, 0], [.29, 0], [.3, .06], [.24, .1], [.17, .2], [.1, .5], [.18, .55], [.1, .59], [.17, .7], [.16, .82], [.09, .9], [0, .92]]
    };
    [['raja', 0], ['permaisuri', 2], ['gajah', 0], ['benteng', 3], ['bidak', 1], ['permaisuri', 1], ['gajah', 2]].forEach(q => {
      const o = new THREE.Group(), p = PERMATA[q[1]], b = new THREE.MeshPhysicalMaterial({ color: p.warna, emissive: p.gelap, emissiveIntensity: .8, metalness: .3, roughness: .16, clearcoat: 1, envMap: env, envMapIntensity: 1.5 });
      o.add(new THREE.Mesh(new THREE.LatheGeometry(B[q[0]].map(k => new THREE.Vector2(k[0], k[1])), 40), b));
      if (q[0] === 'raja') { const a = new THREE.Mesh(new THREE.BoxGeometry(.05, .22, .05), b), c = new THREE.Mesh(new THREE.BoxGeometry(.16, .05, .05), b); a.position.y = 1.71; c.position.y = 1.73; o.add(a, c); }
      g.add(o); buah.push(o);
    });
  });
  // Bola, baton, raket, bat dan bulu tangkis
  const kulitBola = {
    besi: new THREE.MeshPhysicalMaterial({ color: 0xaeb9d0, metalness: 1, roughness: .16, envMap: env, envMapIntensity: 1.6 }),
    ruby: new THREE.MeshPhysicalMaterial({ color: 0xf0184a, metalness: .1, roughness: .35, envMap: env }), oren: new THREE.MeshBasicMaterial({ color: 0xffc27a, toneMapped: false })
  };
  const belang = (a, b, f) => new THREE.MeshPhysicalMaterial({ map: kanvasTeks(256, 128, c => { c.fillStyle = a; c.fillRect(0, 0, 256, 128); c.fillStyle = b; f(c); }), roughness: .38, envMap: env, envMapIntensity: .8 });
  kulitBola.putih = belang('#f6f8ff', '#10204f', c => { for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(i * 43 + (j % 2) * 21 + 12 + Math.cos(k * 1.257) * 9, 24 + j * 40 + Math.sin(k * 1.257) * 9); c.fill(); } });
  kulitBola.tampar = belang('#f7f9ff', '#1E5BD8', c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#FFC93D' : '#1E5BD8'; c.fillRect(i * 64 + 8, 0, 22, 128); } });
  const biji = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), kulitBola.putih); biji.renderOrder = 5; adegan.add(biji);
  const ekor = []; for (let i = 0; i < 12; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: kabur, color: 0xbcd4ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.renderOrder = 4; adegan.add(m); ekor.push(m); }
  let laluan = [];
  const baton = new THREE.Mesh(new THREE.CylinderGeometry(.019, .019, .3, 16), new THREE.MeshPhysicalMaterial({ color: 0xffd83d, metalness: .5, roughness: .2, envMap: env, emissive: 0x5a3d00 })); baton.renderOrder = 5; adegan.add(baton);
  const buatRaket = (r, tangkai, isi) => { const g = new THREE.Group(), l = new THREE.Mesh(new THREE.TorusGeometry(r, .008, 8, 36), logam); l.scale.y = isi ? 1 : 1.18; l.position.y = -tangkai - r * (isi ? .9 : 1.18); g.add(l); const m = new THREE.Mesh(new THREE.CylinderGeometry(isi ? .013 : .008, .013, tangkai, 10), logam); m.position.y = -tangkai / 2; g.add(m); if (isi) { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .012, 32), new THREE.MeshPhysicalMaterial({ color: 0xe01440, roughness: .5, envMap: env })); b.rotation.x = Math.PI / 2; b.position.copy(l.position); g.add(b); } else { const q = []; for (let i = -5; i <= 5; i++) { const x = i / 5.6 * r, h = Math.sqrt(r * r - x * x); q.push(x, l.position.y - h * 1.18, 0, x, l.position.y + h * 1.18, 0, -h, l.position.y + x * 1.18, 0, h, l.position.y + x * 1.18, 0); } g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(q, 3)), jala)); } g.matrixAutoUpdate = false; g.traverse(o => { o.renderOrder = 5; }); adegan.add(g); return g; };
  const raket = [0, 1].map(() => buatRaket(.115, .4)), bat = [0, 1].map(() => buatRaket(.078, .09, true));
  const bulu = new THREE.Group(); { const k = new THREE.Mesh(new THREE.ConeGeometry(.04, .085, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: .9, toneMapped: false })); k.rotation.x = -Math.PI / 2; k.position.z = -.05; const g = new THREE.Mesh(new THREE.SphereGeometry(.017, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd83d, toneMapped: false })); bulu.add(k, g); adegan.add(bulu); }
  const PASIR = 150, butir = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.017, 0), new THREE.MeshBasicMaterial({ color: 0xffdf9a, toneMapped: false }), PASIR); butir.frustumCulled = false; adegan.add(butir);

  // --- Tirai transisi: jalur empat permata, sapuan laju atau kilat ---
  const sapuan = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { p: { value: 0 }, jenis: { value: 0 }, nisbah: { value: 1 }, w: { value: PERMATA.map(p => new THREE.Color(p.cahaya).convertLinearToSRGB()) }, g: { value: PERMATA.map(p => new THREE.Color(p.gelap).convertLinearToSRGB()) } },
    vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 q; uniform float p, nisbah; uniform int jenis; uniform vec3 w[4], g[4];
      float rawak(float n){ return fract(sin(n * 91.345) * 47453.5453); }
      void main(){
        if (jenis == 0) {   // empat jalur kaca pepenjuru melintas
          float d = q.x * .5 + q.y * .5 * .42 / max(nisbah, .6), x = d + 2.05 - p * 4.1;
          if (x > .95 || x < -.95) discard;
          float k = (x + .95) / 1.9 * 4., f = fract(k); int i = int(min(k, 3.));
          vec3 a = i == 0 ? w[0] : i == 1 ? w[1] : i == 2 ? w[2] : w[3], b = i == 0 ? g[0] : i == 1 ? g[1] : i == 2 ? g[2] : g[3];
          vec3 c = mix(b, a, smoothstep(0., 1., f) * .8 + .1) + smoothstep(.955, 1., f) * .9 + exp(-pow((f - .35) * 9., 2.)) * .16;
          gl_FragColor = vec4(c, 1.);
        } else if (jenis == 1) {   // sapuan kamera laju: garis cahaya mendatar
          float b = floor((q.y + 1.) * 70.), r = rawak(b), s = smoothstep(.25, 1., fract(q.x * (.18 + r * .3) + r * 7. - p * (3. + r * 3.)));
          float m = exp(-pow((p - .5) * 5.2, 2.));
          vec3 c = mix(vec3(.05, .12, .36), r > .75 ? w[int(rawak(b + 3.) * 3.99)] : vec3(.8, .88, 1.), s * (.35 + r * .5));
          gl_FragColor = vec4(c, m * (.55 + .6 * s) > 1. ? 1. : m * (.55 + .6 * s) + smoothstep(.8, 1., m) * .5);
        } else {   // kilat cahaya dari tengah
          float d = length(q * vec2(nisbah, 1.)) / max(nisbah, 1.), m = p < .5 ? pow(p * 2., 5.) : pow(2. - p * 2., 2.2);
          gl_FragColor = vec4(mix(vec3(.82, .9, 1.), vec3(.07, .2, .66), smoothstep(0., .75, d)), clamp(m * (1.5 - d * .55), 0., 1.));
        }
      }` }));
  sapuan.frustumCulled = false; sapuan.renderOrder = 99; sapuan.visible = false; adegan.add(sapuan);

  // --- Permata terapung + garis laju halus yang meluncur melepasi kamera ---
  const batu = PERMATA.map((p, i) => {
    const m = new THREE.Mesh(BATU, new THREE.MeshPhysicalMaterial({ color: p.warna, emissive: p.gelap, emissiveIntensity: .8, metalness: .35, roughness: .05, clearcoat: 1, flatShading: true, envMap: env, envMapIntensity: 1.7 }));
    adegan.add(m); return m;
  });
  const BIL = 90, serpih = new THREE.InstancedMesh(new THREE.BoxGeometry(.007, .007, .16), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }), BIL), acu = [];
  const w = new THREE.Color();
  for (let i = 0; i < BIL; i++) {
    const rn = k => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    acu.push({ x: (rn(1) - .5) * 11, y: .1 + rn(2) * 4.6, z: rn(3), l: .6 + rn(4) * .9, s: .5 + rn(5) });
    serpih.setColorAt(i, w.set(i % 3 ? '#BFD4FF' : PERMATA[i % 4].cahaya));
  }
  adegan.add(serpih);

  // --- Lampu limpah stadium jauh di belakang ---
  const limpah = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: kabur, color: 0xdfe9ff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
    const s = i % 2 ? 1 : -1, b = i >> 1; m.position.set(s * (3.2 + b * 1.7), 4.6 + (b % 2) * .25, -13 + b * .8); m.scale.setScalar(1.15); m.renderOrder = 0; adegan.add(m);
    const g = new THREE.Sprite(m.material.clone()); g.material.opacity = .28; g.position.copy(m.position); g.scale.set(6, .12, 1); adegan.add(g);
    limpah.push([m, g, i]);
  }

  // --- Letusan cahaya bila ada ucapan baharu ---
  let dorong = 0, masaLalu = 0, jarak = 0, W = 0, H = 0, tegak = 1, lebar = 1.35, atas = 0, bawah = 0;
  const boneka = new THREE.Object3D(), arah = new THREE.Vector3(0, 0, 1), pusat = new THREE.Vector3();

  function saiz() {
    W = kanvas.clientWidth || innerWidth; H = kanvas.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W > 900 ? 1.5 : 2)); renderer.setSize(W, H, false);
    kamera.aspect = W / H; tegak = Math.min(1, Math.max(0, (1.35 - W / H) / .85));   // 1 = telefon menegak
    kamera.fov = 30 + tegak * 10; kamera.updateProjectionMatrix();
    lebar = 1.35 - tegak * .7; trek.scale.x = lebar;
  }

  /** Ruang kosong antara tajuk dan label (piksel): pelari sentiasa muat di dalamnya pada semua saiz skrin. */
  function ruang(a, b) { atas = a; bawah = b; }

  // ---------- Babak ----------
  const JUMLAH = BABAK.reduce((a, b) => a + b.T, 0), MULA = BABAK.map((b, i) => BABAK.slice(0, i).reduce((a, q) => a + q.T, 0)), SAPU = .95;
  let kini = -1, babak = BABAK[0], tukar = 0;
  const pentasnya = {
    r: semua, masuk: 1, jarak: 0, lebar: 1, lepas: null,
    hentak: v => v < 0 || v > .6 ? 0 : Math.exp(-v * 7),
    bola(i, p, r, jenis, ekorKuat, pusing) {
      biji.visible = true; biji.material = kulitBola[jenis]; biji.position.set(...p); biji.scale.setScalar(r); biji.rotation.set(pusing || 0, (pusing || 0) * .4, 0);
      if (ekorKuat) laluan.push([...p]); else laluan = [];
      laluan = laluan.slice(-ekor.length); ekor.forEach((m, k) => { const q = laluan[laluan.length - 1 - k]; m.visible = !!q; if (q) { m.position.set(...q); const z = r * (3.6 - k * .22); m.scale.set(z, z, 1); m.material.opacity = .42 * (1 - k / ekor.length) * ekorKuat; } });
    },
    baton(p, condong) { baton.visible = true; baton.position.set(...p); baton.rotation.set(Math.PI / 2 + condong, 0, 0); },
    raket(i, r, lentik) { pegang(raket[i], r, lentik); }, bat(i, r) { pegang(bat[i], r, .9); },
    bulu(p, arah, laju) { bulu.visible = true; bulu.position.set(...p); boneka.position.set(0, 0, 0); boneka.lookAt(...arah); bulu.quaternion.copy(boneka.quaternion); bulu.scale.set(1.5, 1.5, laju ? 2.2 : 1.5); },
    buah(i, p, rebah) { buah[i].position.set(...p); buah[i].rotation.set(rebah * .5, 0, -rebah); if (rebah) buah[i].position.y = Math.sin(Math.min(1.57, rebah)) * .3; },
    pasir(v, p) {
      butir.visible = v > 0 && v < 1.6; if (!butir.visible) return;
      for (let i = 0; i < PASIR; i++) { const n = k => { const q = Math.sin(i * 17.3 + k * 91.7) * 43758.5; return q - Math.floor(q); }, a = n(1) * Math.PI * 2, l = .4 + n(2) * 1.7, y = (1.4 + n(3) * 2.6) * v - 4.4 * v * v; boneka.position.set(p[0] + Math.cos(a) * l * v, Math.max(.01, y), p[2] + Math.sin(a) * l * v * .8 + v * .9); boneka.rotation.set(v * 5 + i, i, 0); boneka.scale.setScalar(.5 + n(4) * 1.1); boneka.updateMatrix(); butir.setMatrixAt(i, boneka.matrix); }
      butir.instanceMatrix.needsUpdate = true;
    },
    jaring(v, p) {   // jaring gol mengembung bila bola masuk
      const a = jaringGol.geometry.attributes.position, k = v < 0 ? 0 : Math.exp(-v * 2.2) * Math.cos(v * 9) * .5 + (v < .5 ? .1 : 0);
      for (let i = 0; i < a.count; i++) { const x = titikGol[i * 3] - p[0], y = titikGol[i * 3 + 1] - p[1]; a.setZ(i, titikGol[i * 3 + 2] + k * Math.exp(-(x * x + y * y) * 2.4)); }
      a.needsUpdate = true;
    }
  };
  function pegang(g, r, lentik) { g.visible = true; boneka.position.set(.115, -.3, .03); boneka.rotation.set(-lentik, 0, .15); boneka.scale.setScalar(1); boneka.updateMatrix(); g.matrix.multiplyMatrices(r.a.t[6].matrixWorld, boneka.matrix); g.matrixWorldNeedsUpdate = true; }
  function pasangBabak(n) {
    kini = n; babak = BABAK[((n % BABAK.length) + BABAK.length) % BABAK.length]; laluan = []; pentasnya.lepas = null;
    const pusingan = Math.floor(n / BABAK.length);   // setiap pusingan, warna rumah bertukar supaya semua rumah jadi bintang
    semua.forEach((r, i) => { const w = babak.siapa[i]; r.papar(w == null ? null : PERMATA[(w + (babak.siapa.length === 4 ? 0 : pusingan)) % 4]); r.kuatJejak = 0; });
    trek.visible = babak.set === 'trek'; lantai.visible = !trek.visible;
    Object.keys(alat).forEach(k => { alat[k].visible = k === babak.set; });
    [biji, baton, bulu, butir, ...raket, ...bat, ...ekor].forEach(m => { m.visible = false; });
  }

  function lukis(t) {
    const dt = Math.min(.05, Math.max(0, t - masaLalu)); masaLalu = t;
    dorong *= Math.pow(.25, dt);
    const laju = 1 + dorong * .3;
    jarak += dt * laju;
    const masuk = 1 - Math.pow(1 - Math.min(1, t / 2.2), 4);   // pelari meluru masuk dari jauh
    trekTex.offset.y = (jarak * 1.62) % 1;
    // Babak sekarang; potongan berlaku di tengah transisi, ketika skrin tertutup
    const pusingan = Math.floor(t / JUMLAH), dalam = t - pusingan * JUMLAH;
    let n = MULA.length - 1; while (n > 0 && MULA[n] > dalam) n--;
    if (n + pusingan * BABAK.length !== kini) pasangBabak(n + pusingan * BABAK.length);
    const u = dalam - MULA[n], baki = babak.T - u, S = pentasnya;
    S.masuk = masuk; S.jarak = jarak; S.lebar = lebar;
    const K = babak.main(S, u, babak.T);
    let p = -1;
    if (baki < SAPU / 2) { p = .5 - baki / SAPU; tukar = kini + 1; } else if (u < SAPU / 2 && kini > 0) { p = .5 + u / SAPU; tukar = kini; }
    sapuan.visible = p >= 0; sapuan.material.uniforms.p.value = p; const jenis = tukar % 3 === 1 ? 0 : tukar % 3 === 2 ? 1 : 2; sapuan.material.uniforms.jenis.value = jenis;
    semua.forEach((r, i) => {
      const h = r.hiasan, ada = !!r.a.akar.visible; h.lampu.visible = h.aura.visible = ada; h.jejak.forEach(m => { m.visible = ada && r.kuatJejak > .02; });
      if (!ada) return;
      const c = r.p.cahaya; h.lampu.material.color.set(c); h.aura.material.color.set(c); h.lampu.position.set(r.x, .012, r.z); h.aura.position.set(r.x, 1.05, r.z).addScaledVector(arah, -.5);
      h.aura.material.opacity = .24 + dorong * .25; r.a.bahan.userData.u.kuat.value = 1 + dorong * .7;
      h.jejak.forEach(m => { const q = m.userData.q; m.material.color.set(c); m.material.opacity = (q[1] < .1 ? .3 : .8) * r.kuatJejak; m.position.set(r.x + q[0], q[1], r.z - .12); m.scale.y = (1.1 + Math.sin(t * 3 + i + q[1] * 9) * .08) * masuk; });
    });
    limpah.forEach(([m, g, i]) => { const h = Math.min(1, Math.max(0, t * 1.6 - (i >> 1) * .35)) * (.86 + Math.sin(t * 1.3 + i) * .14); m.material.opacity = .75 * h; g.material.opacity = .3 * h; });
    acu.forEach((a, i) => {
      const lari = trek.visible ? jarak : t * .12, z = ((a.z + lari * a.l * .16) % 1) * 19 - 15;
      boneka.position.set(a.x + (Math.abs(a.x) < .4 ? .8 : 0), a.y, z); boneka.rotation.set(0, 0, 0);
      boneka.scale.set(a.s, a.s, trek.visible ? a.s * (1 + laju * 3.4) : a.s * .35); boneka.updateMatrix(); serpih.setMatrixAt(i, boneka.matrix);
    });
    serpih.instanceMatrix.needsUpdate = true;

    // ---------- Kamera: pusat aksi sentiasa muat di ruang antara tajuk dan label, pada semua saiz skrin ----------
    const tanV = Math.tan(kamera.fov * DARJAH / 2), tanH = tanV * kamera.aspect, dasar = bawah || H * .72, h = Math.max(60, dasar - atas);
    const bA = atas + h * (.05 + tegak * .2), bB = dasar - h * .035, sapu = jenis === 1 && p >= 0 ? (p < .5 ? Math.pow(p * 2, 3) * .9 : -Math.pow(2 - p * 2, 3) * .9) : 0;
    const zum = p >= 0 && jenis !== 1 ? (p < .5 ? -Math.pow(p * 2, 3) * .16 : Math.pow(2 - p * 2, 3) * .22) : 0;
    const az = K.az + sapu + Math.sin(t * .9) * .012, el = K.el + Math.sin(t * .7) * .008, gc = (K.goncang || 0) * .035;
    let jauh = Math.max(K.h * H / (2 * tanV * (bB - bA)), K.w / (2 * tanH) + .35) * (1 + zum) + (1 - masuk) * 2;
    arah.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    pusat.set(K.c[0] + Math.sin(t * 61) * gc, K.c[1] + Math.sin(t * 47) * gc, K.c[2]);
    kamera.position.copy(pusat).addScaledVector(arah, jauh); if (kamera.position.y < .12) kamera.position.y = .12;
    kamera.lookAt(pusat); kamera.rotateZ((K.miring || 0) * (1 + sapu)); kamera.updateMatrixWorld();
    const alih = H / 2 - (bA + bB) / 2;
    sapuan.material.uniforms.nisbah.value = W / H;
    kamera.setViewOffset(W, H, 0, alih, W, H);
    // Permata melekat pada skrin (bukan trek) supaya tidak pernah menutup angka: di tepi bila skrin lebar, sebaris di atas angka bila menegak
    batu.forEach((m, i) => {
      const s = i % 2 ? 1 : -1, luar = i > 1 ? 1 : 0, d = 8, lebarSkrin = W > H;
      const px = lebarSkrin ? .87 - luar * .1 : .84 - luar * .5, py = lebarSkrin ? atas + h * (.16 + luar * .5) : atas + Math.min(h * .07, 37);
      const g = Math.min(lebarSkrin ? h * .05 : Math.min(h * .045, 19), 34) * 2 * tanV * d / H;   // jejari dalam piksel → unit 3D
      m.position.set(s * px * tanH * d, ((H / 2 - py - alih) / (H / 2)) * tanV * d + Math.sin(t * .8 + i * 1.7) * g * .25, -d).applyMatrix4(kamera.matrixWorld);
      m.quaternion.copy(kamera.quaternion); m.rotateX(.38 + Math.sin(t * .6 + i) * .14); m.rotateY(t * (.7 + i * .06) + i);
      m.scale.setScalar(g * masuk * (1 + dorong * .2));
    });
    renderer.render(adegan, kamera);
  }
  saiz();
  return { lukis, saiz, ruang, sukan() { return babak.nama; }, bilangan: BABAK.length, mulaBabak: MULA, jimat() { renderer.setPixelRatio(1); renderer.setSize(W, H, false); }, dorong() { dorong = Math.min(1.4, dorong + .8); }, henti() { renderer.dispose(); } };
}

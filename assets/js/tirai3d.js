/* Pentas 3D halaman "coming soon": empat pelari kristal (Sapphire, Topaz, Ruby, Emerald) berlari di trek
   malam. Dimuat oleh tirai.js hanya bila halaman itu dipapar. mula(kanvas) → { lukis(t), saiz(), dorong(), henti() }.
   Kanvas lut sinar: angka kiraan hari (HTML) berada di BELAKANG pelari. */
import * as THREE from './vendor/three.module.min.js';
import { binaBadan, binaTulang } from './badan3d.js';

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

function pelari(p, env, bentuk, cermin) {
  const bahan = bahanKristal(p, env, cermin), akar = new THREE.Group(), badan = new THREE.Group(), t = binaTulang();
  const kulit = new THREE.SkinnedMesh(bentuk, bahan); kulit.frustumCulled = false; kulit.renderOrder = cermin ? 2 : 4;
  badan.add(t[0]); badan.add(kulit); akar.add(badan); akar.updateMatrixWorld(true);
  kulit.bind(new THREE.Skeleton(t));
  const asas = t[0].position.y, kaki = [[t[7], t[8], t[9]], [t[10], t[11], t[12]]], tangan = [[t[3], t[4], -1], [t[5], t[6], 1]];
  return {
    akar, bahan,
    gerak(f, laju) {
      let rendah = 9;
      kaki.forEach((k, i) => {
        const q = f + i * .5, a = lengkung(PINGGUL, q), b = lengkung(LUTUT, q), c = lengkung(BUKU, q);
        k[0].rotation.x = -a * DARJAH; k[1].rotation.x = b * DARJAH; k[2].rotation.x = -c * DARJAH;
        k[0].rotation.z = (i ? -1 : 1) * 2.5 * DARJAH;
        rendah = Math.min(rendah, -.025 - .415 * Math.cos(a * DARJAH) - .415 * Math.cos((a - b) * DARJAH));
      });
      const ayun = Math.sin((f + .02) * Math.PI * 2);
      tangan.forEach(([bahu, siku, s]) => {
        const w = ayun * s;   // tangan berlawanan dengan kaki
        bahu.rotation.set((w * 50 + 6) * DARJAH, 0, -s * 13 * DARJAH);
        siku.rotation.set(-(96 - w * 16) * DARJAH, 0, -s * 16 * DARJAH);
      });
      const terbang = Math.max(0, Math.sin(f * Math.PI * 4 - 1.35)) * .07;   // kedua-dua kaki terapung antara langkah
      t[0].position.y = asas; badan.position.y = -rendah + .085 + terbang - asas;
      t[0].rotation.set((6 + laju * 3) * DARJAH, -ayun * .13, Math.cos(f * Math.PI * 2) * .025);
      t[1].rotation.set((3 + laju * 2) * DARJAH, ayun * .26, 0);
      t[2].rotation.set(-(8 + laju * 4) * DARJAH, -ayun * .12, 0);
    }
  };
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
  const semua = PERMATA.map((p, i) => {
    const r = pelari(p, env, bentuk), x = i - 1.5;
    adegan.add(r.akar);
    const cermin = pelari(p, env, bentuk, true); cermin.akar.scale.y = -1; adegan.add(cermin.akar);
    const lampu = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: kabur, color: p.cahaya, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false }));
    lampu.rotation.x = -Math.PI / 2; lampu.position.y = .012; lampu.renderOrder = 3; adegan.add(lampu);
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: kabur, color: p.cahaya, transparent: true, opacity: .34, blending: THREE.AdditiveBlending, depthWrite: false }));
    aura.scale.set(2.3, 3, 1); aura.renderOrder = 0; adegan.add(aura);
    // Jejak cahaya laju di belakang pelari
    const jejak = [[-.2, 1.12, .012, 5], [.2, 1.2, .009, 6.5], [-.09, .5, .008, 4.4], [.1, .34, .011, 5.6], [0, .02, .3, 7]].map(q => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(q[2], q[3]).translate(0, q[3] / 2, 0), new THREE.MeshBasicMaterial({ map: jejakTex, color: p.cahaya, transparent: true, opacity: q[1] < .1 ? .3 : .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.userData.q = q; m.renderOrder = 3; adegan.add(m); return m;
    });
    return { p, r, cermin, lampu, aura, jejak, x, fasa: i * .29, z: 0 };
  });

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
  const boneka = new THREE.Object3D();

  function saiz() {
    W = kanvas.clientWidth || innerWidth; H = kanvas.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W > 900 ? 1.5 : 2)); renderer.setSize(W, H, false);
    kamera.aspect = W / H; tegak = Math.min(1, Math.max(0, (1.35 - W / H) / .85));   // 1 = telefon menegak
    kamera.fov = 30 + tegak * 10; kamera.updateProjectionMatrix();
    lebar = 1.35 - tegak * .7; trek.scale.x = lebar;
  }

  /** Ruang kosong antara tajuk dan label (piksel): pelari sentiasa muat di dalamnya pada semua saiz skrin. */
  function ruang(a, b) { atas = a; bawah = b; }

  function lukis(t) {
    const dt = Math.min(.05, Math.max(0, t - masaLalu)); masaLalu = t;
    dorong *= Math.pow(.25, dt);
    const laju = 1 + dorong * .55;
    jarak += dt * laju;
    const masuk = 1 - Math.pow(1 - Math.min(1, t / 2.2), 4);   // pelari meluru masuk dari jauh
    trekTex.offset.y = (jarak * 1.62) % 1;
    semua.forEach((o, i) => {
      // Kedudukan silih berganti di depan: tiada juara lagi
      const depan = Math.sin(t * .42 + i * 2.6) * .62 + Math.sin(t * .23 + i * 4.1) * .3, x = o.x * lebar;
      o.z = depan * (1 + tegak * .3) - (1 - masuk) * (16 + i * 2.5);
      const f = o.fasa + jarak * (1.62 + i * .015);
      [o.r, o.cermin].forEach(r => { r.gerak(f, laju); r.akar.position.set(x, 0, o.z); });
      o.lampu.position.x = x; o.lampu.position.z = o.z; o.aura.position.set(x, 1.05, o.z - .5);
      const denyut = Math.max(0, depan) * .3 + dorong * .5;
      o.aura.material.opacity = .22 + denyut * .5; o.r.bahan.userData.u.kuat.value = .9 + denyut * 1.3;
      o.jejak.forEach(m => { const q = m.userData.q; m.position.set(x + q[0], q[1], o.z - .12); m.scale.y = (.8 + laju * .35 + Math.sin(t * 3 + i + q[1] * 9) * .08) * masuk; });
    });
    limpah.forEach(([m, g, i]) => { const h = Math.min(1, Math.max(0, t * 1.6 - (i >> 1) * .35)) * (.86 + Math.sin(t * 1.3 + i) * .14); m.material.opacity = .75 * h; g.material.opacity = .3 * h; });
    acu.forEach((a, i) => {
      const z = ((a.z + jarak * a.l * .16) % 1) * 19 - 15;
      boneka.position.set(a.x + (Math.abs(a.x) < .4 ? .8 : 0), a.y, z); boneka.rotation.set(0, 0, 0);
      boneka.scale.set(a.s, a.s, a.s * (1 + laju * 3.4)); boneka.updateMatrix(); serpih.setMatrixAt(i, boneka.matrix);
    });
    serpih.instanceMatrix.needsUpdate = true;
    // Kamera berayun perlahan: depan rendah → suku kiri → suku kanan
    const sudut = Math.sin(t * .27) * (.17 + (1 - tegak) * .33), tinggi = 1.02 + Math.sin(t * .33) * .22;
    const tanV = Math.tan(kamera.fov * DARJAH / 2), tanH = tanV * kamera.aspect, cs = Math.cos(sudut), sn = Math.sin(sudut), dasar = bawah || H * .72, h = Math.max(60, dasar - atas);
    // Jarak paling dekat yang masih memuatkan keempat-empat pelari: lebar skrin dan tinggi ruang
    let jauh = Math.max(5.2, 1.95 * H / (2 * tanV * h * (.76 + (1 - tegak) * .02)));
    semua.forEach(o => { const x = o.x * lebar, z = masuk < .98 ? 0 : o.z; jauh = Math.max(jauh, (Math.abs(x * cs - z * sn) + .44) / tanH + x * sn + z * cs); });
    jauh += (Math.sin(t * .19) + 1) * .2 + (1 - masuk) * 2;
    kamera.position.set(Math.sin(sudut) * jauh, tinggi, Math.cos(sudut) * jauh);
    kamera.lookAt(0, 1.32 + tegak * .12, 0); kamera.rotateZ(Math.sin(t * .27) * -.025);
    // Kaki pelari berada di atas label, walau apa pun bentuk skrin
    kamera.clearViewOffset(); kamera.updateMatrixWorld(); boneka.position.set(0, 0, .8);
    const kaki = (1 - boneka.position.project(kamera).y) / 2 * H;
    const alih = kaki - (dasar - h * .06);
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
  return { lukis, saiz, ruang, jimat() { renderer.setPixelRatio(1); renderer.setSize(W, H, false); }, dorong() { dorong = Math.min(1.4, dorong + .8); }, henti() { renderer.dispose(); } };
}

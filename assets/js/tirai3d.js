/* Pentas 3D halaman "coming soon": empat pelari kristal (Sapphire, Topaz, Ruby, Emerald) berlari di trek
   malam. Dimuat oleh tirai.js hanya bila halaman itu dipapar. mula(kanvas) → { lukis(t), saiz(), dorong(), henti() }.
   Kanvas lut sinar: angka kiraan hari (HTML) berada di BELAKANG pelari. */
import * as THREE from './vendor/three.module.min.js';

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

/** Anggota badan: bentuk larik bersegi (macam permata dipotong) tergantung ke bawah dari sendi. */
function anggota(profil, segi, pipih) {
  const g = new THREE.LatheGeometry(profil.map(p => new THREE.Vector2(p[0], -p[1])), segi || 7);
  // Potongan tidak sekata supaya kelihatan seperti kristal, bukan patung kayu (ikut kedudukan: tepi kekal bercantum)
  const v = g.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i), y = v.getY(i), z = v.getZ(i), n = Math.sin(Math.round(x * 500) * 12.9 + Math.round(y * 500) * 78.2 + Math.round(z * 500) * 37.7) * 43758.5;
    const k = 1 + ((n - Math.floor(n)) - .5) * .2;
    v.setXYZ(i, x * k, y + (k - 1) * .12, z * k);
  }
  if (pipih) g.scale(pipih[0], 1, pipih[1]);
  return g;
}
const BENTUK = {
  paha: anggota([[0, -.03], [.085, .0], [.108, .12], [.09, .28], [.062, .43], [0, .46]]),
  betis: anggota([[0, -.03], [.062, .0], [.074, .11], [.05, .27], [.034, .41], [0, .44]]),
  lengan: anggota([[0, -.05], [.078, -.01], [.07, .1], [.045, .25], [0, .29]], 6),
  hasta: anggota([[0, -.03], [.047, .01], [.046, .09], [.028, .22], [0, .24]], 6),
  tangan: new THREE.IcosahedronGeometry(.05, 0).scale(.8, 1.15, 1),
  dada: anggota([[0, -.56], [.07, -.54], [.185, -.485], [.215, -.38], [.17, -.17], [.125, -.02], [.14, .05], [0, .1]].slice().reverse().map(p => [p[0], p[1]]), 9, [1.12, .68]),
  pinggul: anggota([[0, -.1], [.14, -.06], [.155, .05], [.1, .15], [0, .18]], 8, [1.05, .8]),
  leher: anggota([[.052, -.12], [.056, .02]], 6),
  kepala: new THREE.IcosahedronGeometry(.115, 1).scale(.84, 1.12, .98),
  kasut: (() => {
    const s = new THREE.Shape();
    s.moveTo(-.075, 0); s.lineTo(.16, 0); s.lineTo(.185, .03); s.lineTo(.1, .075); s.lineTo(.03, .11); s.lineTo(-.06, .1); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 1 });
    g.translate(0, -.1, -.03); g.rotateY(-Math.PI / 2);
    return g;
  })()
};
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

function pelari(p, env) {
  const bahan = new THREE.MeshPhysicalMaterial({
    color: p.warna, emissive: p.gelap, emissiveIntensity: .45, metalness: .5, roughness: .1, clearcoat: 1, clearcoatRoughness: .06,
    flatShading: true, envMap: env, envMapIntensity: 1.7
  });
  const cerah = new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: p.warna, emissiveIntensity: .5, metalness: .2, roughness: .2, flatShading: true, envMap: env });
  const akar = new THREE.Group(), badan = new THREE.Group(); akar.add(badan);
  const pasang = (bentuk, induk, x, y, z, m) => { const o = new THREE.Mesh(bentuk, m || bahan); o.position.set(x, y, z); induk.add(o); return o; };
  const sendi = (induk, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); induk.add(g); return g; };
  const pinggul = sendi(badan, 0, 0, 0); pasang(BENTUK.pinggul, pinggul, 0, 0, 0);
  const tulang = sendi(badan, 0, .08, 0); pasang(BENTUK.dada, tulang, 0, 0, 0);
  pasang(BENTUK.leher, tulang, 0, .565, .015);
  const kepala = sendi(tulang, 0, .7, .035); pasang(BENTUK.kepala, kepala, 0, 0, 0);
  const kaki = [], tangan = [];
  [-1, 1].forEach(s => {
    const h = sendi(pinggul, s * .095, -.03, 0); pasang(BENTUK.paha, h, 0, 0, 0);
    const l = sendi(h, 0, -.44, 0); pasang(BENTUK.betis, l, 0, 0, 0);
    const b = sendi(l, 0, -.42, 0); pasang(BENTUK.kasut, b, 0, 0, 0, cerah);
    kaki.push({ h, l, b });
    const bahu = sendi(tulang, s * .25, .44, 0); pasang(BENTUK.lengan, bahu, 0, 0, 0);
    const siku = sendi(bahu, 0, -.27, 0); pasang(BENTUK.hasta, siku, 0, 0, 0); pasang(BENTUK.tangan, siku, 0, -.25, 0);
    bahu.rotation.z = s * .13;
    tangan.push({ bahu, siku, s });
  });
  return {
    akar, bahan,
    gerak(f, laju) {
      let rendah = 9;
      kaki.forEach((k, i) => {
        const q = f + i * .5, a = lengkung(PINGGUL, q), b = lengkung(LUTUT, q), c = lengkung(BUKU, q);
        k.h.rotation.x = -a * DARJAH; k.l.rotation.x = b * DARJAH; k.b.rotation.x = -c * DARJAH;
        const A = a * DARJAH, B = (a - b) * DARJAH;
        rendah = Math.min(rendah, -.03 - .44 * Math.cos(A) - .42 * Math.cos(B));
      });
      const ayun = Math.sin((f + .02) * Math.PI * 2);
      tangan.forEach(t => {
        const w = t.s < 0 ? -1 : 1;   // tangan berlawanan dengan kaki
        t.bahu.rotation.x = (ayun * w * 52 + 8) * DARJAH;
        t.siku.rotation.x = -(92 + ayun * -w * 20) * DARJAH;
        t.siku.rotation.z = -t.s * .22;
      });
      // Fasa terbang: badan naik sedikit di antara dua langkah
      const terbang = Math.max(0, Math.sin(f * Math.PI * 4 - 1.35)) * .075;
      badan.position.y = -rendah + .105 + terbang;
      pinggul.rotation.y = -ayun * .16; tulang.rotation.y = ayun * .2;
      badan.rotation.x = (9 + laju * 4) * DARJAH; kepala.rotation.x = -(8 + laju * 3) * DARJAH; kepala.rotation.y = -ayun * .12;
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
      g.addColorStop(0, p.cahaya + '00'); g.addColorStop(.5, p.cahaya + '66'); g.addColorStop(1, p.cahaya + '00');
      c.fillStyle = g; c.fillRect(x, 0, 128, 512);
      c.fillStyle = p.cahaya + '55'; c.fillRect(x + 44, 60, 40, 150);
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
  const semua = PERMATA.map((p, i) => {
    const r = pelari(p, env), x = i - 1.5;
    adegan.add(r.akar);
    const cermin = pelari(p, env); cermin.akar.scale.y = -1; adegan.add(cermin.akar);
    cermin.bahan.side = THREE.BackSide; cermin.akar.traverse(o => { if (o.isMesh) { o.material.side = THREE.BackSide; o.material.transparent = true; o.material.opacity = .28; o.renderOrder = 2; } });
    const lampu = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: kabur, color: p.cahaya, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false }));
    lampu.rotation.x = -Math.PI / 2; lampu.position.y = .012; lampu.renderOrder = 3; adegan.add(lampu);
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: kabur, color: p.cahaya, transparent: true, opacity: .34, blending: THREE.AdditiveBlending, depthWrite: false }));
    aura.scale.set(2.3, 3, 1); aura.renderOrder = 0; adegan.add(aura);
    return { p, r, cermin, lampu, aura, x, fasa: i * .29, z: 0 };
  });

  // --- Permata terapung + serpihan yang meluncur melepasi kamera ---
  const batu = PERMATA.map((p, i) => {
    const m = new THREE.Mesh(BATU, new THREE.MeshPhysicalMaterial({ color: p.warna, emissive: p.gelap, emissiveIntensity: .8, metalness: .35, roughness: .05, clearcoat: 1, flatShading: true, envMap: env, envMapIntensity: 1.7 }));
    adegan.add(m); return m;
  });
  const BIL = 110, serpih = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.035, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), BIL), acu = [];
  const w = new THREE.Color();
  for (let i = 0; i < BIL; i++) {
    const rn = k => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    acu.push({ x: (rn(1) - .5) * 11, y: .1 + rn(2) * 4.6, z: rn(3), l: .6 + rn(4) * .9, s: .5 + rn(5) });
    serpih.setColorAt(i, w.set(PERMATA[i % 4].cahaya));
  }
  adegan.add(serpih);

  // --- Letusan cahaya bila ada ucapan baharu ---
  let dorong = 0, masaLalu = 0, jarak = 0, W = 0, H = 0, tegak = 1, lebar = 1.35;
  const boneka = new THREE.Object3D();

  function saiz() {
    W = kanvas.clientWidth || innerWidth; H = kanvas.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W > 900 ? 1.5 : 2)); renderer.setSize(W, H, false);
    kamera.aspect = W / H; tegak = Math.min(1, Math.max(0, (1.35 - W / H) / .85));   // 1 = telefon menegak
    kamera.fov = 30 + tegak * 10; kamera.updateProjectionMatrix();
    lebar = 1.35 - tegak * .6; trek.scale.x = lebar;
  }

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
      o.aura.material.opacity = .22 + denyut * .5; o.r.bahan.emissiveIntensity = .5 + denyut;
    });
    batu.forEach((m, i) => {
      const s = i % 2 ? 1 : -1, luar = i > 1 ? 1 : 0, sebar = 1.02 + (1 - tegak) * 2.4;
      m.position.set(s * (sebar + luar * (.7 - tegak * .35) + Math.sin(t * .5 + i) * .12), 2.45 + luar * (1.05 + tegak * .5) + Math.sin(t * .8 + i * 1.7) * .13, -1.9 - luar * .8);
      m.rotation.set(.38 + Math.sin(t * .6 + i) * .16, t * (.7 + i * .06) + i, s * .16);
      m.scale.setScalar((.24 + luar * .05) * masuk * (1 + dorong * .18));
    });
    acu.forEach((a, i) => {
      const z = ((a.z + jarak * a.l * .16) % 1) * 19 - 15;
      boneka.position.set(a.x + (Math.abs(a.x) < .4 ? .8 : 0), a.y, z); boneka.rotation.set(t * a.s * 2, t * a.s * 3, 0);
      boneka.scale.set(a.s, a.s, a.s * (1 + laju * 3.4)); boneka.updateMatrix(); serpih.setMatrixAt(i, boneka.matrix);
    });
    serpih.instanceMatrix.needsUpdate = true;
    // Kamera berayun perlahan: depan rendah → suku kiri → suku kanan
    const sudut = Math.sin(t * .27) * (.17 + (1 - tegak) * .33), jauh = 7.1 + tegak * 2.5 + Math.sin(t * .19) * .45 + (1 - masuk) * 2, tinggi = 1.02 + Math.sin(t * .33) * .22;
    kamera.position.set(Math.sin(sudut) * jauh, tinggi, Math.cos(sudut) * jauh);
    kamera.lookAt(0, 1.32 + tegak * .12, 0); kamera.rotateZ(Math.sin(t * .27) * -.025);
    renderer.render(adegan, kamera);
  }
  saiz();
  return { lukis, saiz, jimat() { renderer.setPixelRatio(1); renderer.setSize(W, H, false); }, dorong() { dorong = Math.min(1.4, dorong + .8); }, henti() { renderer.dispose(); } };
}

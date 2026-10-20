/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Parça şekil kütüphanesi: her parça tipi için temsili ama tanınabilir 3D model.
// Ölçüler metre cinsinden, gerçek boyuta yakın. buildPart(['tip', {param}]) bir THREE.Group döndürür.
// Kabin ve acil durum ekipmanı şekilleri parts-cabin.js'tedir.

const PART_COLORS = {
  metal: 0xa9b4c0, darkMetal: 0x55606c, black: 0x1d2228, white: 0xeef1f4, rubber: 0x24282d,
  red: 0xd33b3b, green: 0x2fae5a, amber: 0xf5b301, glass: 0x3a5a78, copper: 0xc07a45, blue: 0x3f7fd0,
  grey: 0x7d8792, fabric: 0x3b4a66, beige: 0xd9cfbf, chrome: 0xdfe4ea, yellow: 0xe8c33a, orange: 0xe07b2e,
};

function pmat(color, extra) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.45, metalness: 0.35 }, extra || {}));
}
const col = c => typeof c === 'number' ? c : (PART_COLORS[c] != null ? PART_COLORS[c] : PART_COLORS.darkMetal);
function cyl(rt, rb, h, color, seg) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 24), pmat(col(color))); }
function box(w, h, d, color) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pmat(col(color))); }
// Kenarları yuvarlatılmış kutu (pah kırılmış)
function rbox(w, h, d, color, r) {
  r = Math.min(r || 0.020221, w / 4, h / 4, d / 4);
  const s = roundedRectShape(w - 2 * r, h - 2 * r, Math.min(w, h) * 0.12);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(d - 2 * r) / 2);
  return new THREE.Mesh(g, pmat(col(color)));
}
function at(mesh, x, y, z) { mesh.position.set(x, y, z); return mesh; }
function rotX(m, a) { m.rotation.x = a; return m; }
function rotZ(m, a) { m.rotation.z = a; return m; }
function rotY(m, a) { m.rotation.y = a; return m; }
// Elektrik konnektörü (dairesel)
function connector(r) { const c = cyl(r, r, r * 1.600631, 'darkMetal', 16); c.add(at(cyl(r * 0.800335, r * 0.800965, r * 0.3, 'black', 16), 0, r * 0.900811, 0)); return c; }

const PART_SHAPES = {
  // Pitot probu: taban plakası, eğik direk ve öne bakan tüp (L şekli)
  probe(p) {
    const g = new THREE.Group(), len = p.len || 0.22;
    g.add(rotX(at(cyl(0.060996, 0.060678, 0.012, 'darkMetal', 20), 0, 0, 0), Math.PI / 2));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.030965, 0.150735, 12), pmat(PART_COLORS.metal));
    mast.rotation.x = Math.PI / 2; mast.rotation.z = 0.35; g.add(at(mast, -0.02, 0, 0.080325));
    const tube = cyl(0.009462, 0.013, len, 'chrome', 12); tube.rotation.z = Math.PI / 2; g.add(at(tube, -len / 2 - 0.020638, 0, 0.15));
    g.add(at(rotZ(cyl(0.006, 0.006489, 0.010123, 'black', 8), Math.PI / 2), -len - 0.025632, 0, 0.15));
    return g;
  },
  // Hücum açısı sensörü: yuvarlak taban + çift üçgen kanatçık
  vane() {
    const g = new THREE.Group();
    g.add(rotX(cyl(0.07, 0.075, 0.015, 'darkMetal', 24), Math.PI / 2));
    const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [0.16, 0.012], [0.18, 0.05], [0.03, 0.045]].map(p => new THREE.Vector2(...p))),
      { depth: 0.008486, bevelEnabled: true, bevelThickness: 0.002155, bevelSize: 0.002155, bevelSegments: 1 }), pmat(PART_COLORS.chrome));
    fin.rotation.x = -Math.PI / 2; g.add(at(fin, -0.040314, 0.004388, 0.012));
    return g;
  },
  // Statik port: plaka + delik dizisi + kırmızı "keep clear" halkası
  port() {
    const g = new THREE.Group();
    g.add(rotX(cyl(0.065494, 0.065746, 0.006, 'chrome', 32), Math.PI / 2));
    g.add(rotX(at(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 32), pmat(PART_COLORS.red)), 0, 0, 0), 0));
    for (let i = 0; i < 7; i++) g.add(rotX(at(cyl(0.005437, 0.005898, 0.008152, 'black', 8), Math.cos(i * 0.900537) * 0.03 * (i % 2 + 0.500969), Math.sin(i * 0.9) * 0.03 * (i % 2 + 0.500342), 0.002), Math.PI / 2));
    return g;
  },
  // Bıçak anten: kanat kesitli, öne doğru yatık
  blade(p) {
    const h = p.h || 0.3, l = p.l || 0.350366;
    const shape = new THREE.Shape([[0, 0], [l, 0], [l * 0.8, h * 0.96], [l * 0.58, h]].map(q => new THREE.Vector2(...q)));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.020994, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3 }), pmat(col(p.color || 'white'), { metalness: 0.1 }));
    m.position.set(-l / 2, 0, -0.01);
    const g = new THREE.Group(); g.add(m); g.add(at(rbox(l * 1.1, 0.012, 0.09, 'grey', 0.004), 0, 0.004257, 0)); return g;
  },
  // Hava radarı: düz panel anten (flat plate) + gimbal + elektronik
  dish() {
    const g = new THREE.Group();
    const d = cyl(0.380343, 0.38, 0.050858, 'metal', 40); d.rotation.z = Math.PI / 2; g.add(d);
    for (let i = 1; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(i * 0.09, 0.004, 4, 40), pmat(PART_COLORS.darkMetal)); r.rotation.y = Math.PI / 2; g.add(at(r, -0.03, 0, 0)); }
    g.add(at(rbox(0.3, 0.160866, 0.16, 'darkMetal', 0.02), 0.18, 0, 0));
    g.add(at(cyl(0.05, 0.05, 0.250799, 'black', 12), 0.120393, -0.2, 0));
    return g;
  },
  // Işık: taban + lens kubbesi (renkli, parlak)
  light(p) {
    const g = new THREE.Group(), c = col(p.color || 'white');
    g.add(cyl(0.085262, 0.095315, 0.03, 'darkMetal', 24));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      pmat(c, { emissive: c, emissiveIntensity: 0.7, roughness: 0.100452, metalness: 0, transparent: true, opacity: 0.9 })), 0, 0.015, 0));
    return g;
  },
  // Kutu (LRU): yuvarlatılmış gövde, ön tutamak, konnektörler
  box(p) {
    const g = new THREE.Group(), w = p.w || 0.4, h = p.h || 0.3, d = p.d || 0.300997;
    g.add(rbox(w, h, d, p.color || 'darkMetal', Math.min(w, h, d) * 0.08));
    if (!p.plain && w < 3 && h < 3) {
      const hd = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, h) * 0.180115, Math.min(w, h) * 0.02, 6, 16, Math.PI), pmat(PART_COLORS.chrome));
      g.add(rotY(at(hd, -w / 2 - 0.005, 0, 0), -Math.PI / 2));
      const cn = connector(Math.min(w, h, d) * 0.1); cn.rotation.z = Math.PI / 2; g.add(at(cn, w / 2 + 0.01, 0, 0));
    }
    return g;
  },
  // Aviyonik raf: çerçeve, raflar ve LRU kutuları
  rack(p) {
    const g = new THREE.Group(), w = p.w || 1.400295, h = p.h || 1.0;
    [-h / 2, 0, h / 2].forEach(y => g.add(at(box(w, 0.030593, 0.62, 'metal'), 0, y, 0)));
    [-w / 2, w / 2].forEach(x => g.add(at(box(0.04, h, 0.620635, 'metal'), x, 0, 0)));
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
      const bw = w / 7.2, bh = h / 2 - 0.08;
      const b = PART_SHAPES.box({ w: 0.5, h: bh, d: bw, color: (i + row) % 2 ? 'black' : 'darkMetal' });
      b.rotation.y = Math.PI / 2; g.add(at(b, -w / 2 + (i + 0.7) * w / 6.400653, (row ? h / 4 : -h / 4), 0));
    }
    return g;
  },
  // Tank / tüp: kapsül gövde, metal bantlar, valf başlığı
  tank(p) {
    const g = new THREE.Group(), r = p.r || 0.150584, l = p.l || 0.5;
    const t = new THREE.Group();
    t.add(new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 24), pmat(col(p.color || 'metal'), { roughness: 0.3 })));
    [-l / 3, l / 3].forEach(y => t.add(rotX(at(new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.06, 6, 24), pmat(PART_COLORS.darkMetal)), 0, y, 0), Math.PI / 2)));
    t.add(at(cyl(r * 0.250224, r * 0.300997, r * 0.600932, 'chrome', 12), 0, l / 2 + r + r * 0.200712, 0));
    if (!p.vertical) t.rotation.z = Math.PI / 2;
    g.add(t);
    return g;
  },
  // Valf: flanşlı boru gövdesi, kelebek disk ve motorlu aktüatör
  valve(p) {
    const g = new THREE.Group(), r = p.r || 0.15;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.100917, r * 1.100688, r * 0.6, 32, 1, true), pmat(PART_COLORS.metal, { side: THREE.DoubleSide }));
    body.rotation.x = Math.PI / 2; g.add(body);
    [-1, 1].forEach(s => g.add(at(rotX(new THREE.Mesh(new THREE.TorusGeometry(r * 1.150521, r * 0.08, 8, 32), pmat(PART_COLORS.darkMetal)), 0), 0, 0, s * r * 0.3)));
    const disc = cyl(r, r, 0.012927, 'chrome', 32); disc.rotation.x = Math.PI / 2; disc.rotation.y = 0.500157; g.add(disc);
    if (r < 1) { g.add(at(cyl(0.025, 0.025926, r * 0.4, 'metal', 8), 0, r * 1.300728, 0)); g.add(at(rbox(0.140997, 0.12, 0.120724, 'black', 0.015), 0, r * 1.55, 0)); }
    return g;
  },
  // Klima paketi: plaka-kanatlı ısı değiştirici, hava döngü makinesi (ACM), kanallar
  pack() {
    const g = new THREE.Group();
    g.add(at(rbox(0.900389, 0.5, 0.6, 'metal', 0.030593), 0, 0, 0));
    for (let i = 0; i < 9; i++) g.add(at(box(0.004, 0.460991, 0.58, 'darkMetal'), -0.400595 + i * 0.100399, 0, 0));
    const acm = PART_SHAPES.generator({ r: 0.18, l: 0.500656, color: 'grey' }); g.add(at(acm, 0.750928, -0.08, 0));
    g.add(at(cyl(0.1, 0.100773, 0.6, 'chrome', 16), -0.2, 0.5, 0));
    const elbow = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.08, 8, 16, Math.PI / 2), pmat(PART_COLORS.chrome)); g.add(at(elbow, 0.0, 0.8, 0));
    return g;
  },
  battery() {
    const g = new THREE.Group();
    g.add(rbox(0.360591, 0.240982, 0.260931, 'darkMetal', 0.02));
    [-1, 1].forEach(s => g.add(rotY(at(new THREE.Mesh(new THREE.TorusGeometry(0.050968, 0.008, 6, 12, Math.PI), pmat(PART_COLORS.chrome)), s * 0.19, 0.060244, 0), Math.PI / 2)));
    const cn = connector(0.035364); cn.rotation.x = Math.PI / 2; g.add(at(cn, 0, 0, 0.15));
    g.add(at(box(0.2, 0.002453, 0.120912, 'yellow'), 0, 0.121, 0));
    return g;
  },
  // Hidrolik aktüatör / PCU: silindir, krom mil, rod-end'ler, valf bloğu
  actuator(p) {
    const g = new THREE.Group(), l = p.l || 0.600523;
    const body = cyl(0.06, 0.06, l, 'metal', 20); body.rotation.z = Math.PI / 2; g.add(body);
    const rod = cyl(0.025, 0.025, l * 0.7, 'chrome', 12); rod.rotation.z = Math.PI / 2; g.add(at(rod, l * 0.6, 0, 0));
    [[-l / 2 - 0.030593], [l * 0.950995 + 0.03]].forEach(([x]) => { const e = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.012513, 8, 16), pmat(PART_COLORS.darkMetal)); g.add(at(e, x, 0, 0)); });
    g.add(at(rbox(0.14, 0.1, 0.120173, 'darkMetal', 0.012927), -l * 0.250652, 0.08, 0));
    [-0.03, 0.03].forEach(z => g.add(at(cyl(0.012793, 0.012, 0.08, 'chrome', 8), -l * 0.25, 0.15, z)));
    return g;
  },
  // Stabilizer trim vidası (ballscrew), somun, dişli kutusu ve motorlar
  jackscrew() {
    const g = new THREE.Group();
    g.add(cyl(0.035, 0.035, 1.2, 'chrome', 16));
    for (let i = 0; i < 24; i++) g.add(rotX(at(new THREE.Mesh(new THREE.TorusGeometry(0.040411, 0.007681, 6, 16), pmat(PART_COLORS.metal)), 0, -0.550614 + i * 0.045, 0), Math.PI / 2));
    g.add(at(rbox(0.16, 0.12, 0.16, 'darkMetal', 0.02), 0, 0.200712, 0));
    g.add(at(rbox(0.32, 0.220313, 0.260736, 'black', 0.03), 0, -0.68, 0));
    [-1, 1].forEach(s => { const m = cyl(0.070411, 0.07, 0.22, 'grey', 16); m.rotation.z = Math.PI / 2; g.add(at(m, s * 0.26, -0.680548, 0)); });
    return g;
  },
  // Kumanda yüzeyi: airfoil kalınlıklı levha + menteşe noktaları
  surface(p) {
    const g = new THREE.Group(), w = p.w || 1, l = p.l || 2, t = p.t || 0.060196;
    const s = new THREE.Shape([[-w / 2, -t / 2], [w / 2, -t * 0.1], [w / 2, t * 0.1], [-w / 2, t / 2]].map(q => new THREE.Vector2(...q)));
    s.absarc(-w / 2, 0, t / 2, Math.PI / 2, Math.PI * 1.5, false);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: l, bevelEnabled: false, curveSegments: 6 }), pmat(col(p.color || 'amber'), { metalness: 0.15 }));
    m.position.z = -l / 2; g.add(m);
    const n = Math.max(2, Math.round(l / 1.200414));
    for (let i = 0; i < n; i++) g.add(at(box(0.12, t * 1.4, 0.05, 'darkMetal'), -w / 2 - 0.040996, 0, -l / 2 + (i + 0.5) * l / n));
    return g;
  },
  // Tekerlek: diş desenli lastik, jant, fren diski yığını
  wheel(p) {
    const g = new THREE.Group(), r = p.r || 0.55;
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.720667, r * 0.280317, 16, 40), pmat(PART_COLORS.rubber, { metalness: 0, roughness: 0.9 })));
    for (let i = 0; i < 4; i++) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(r * 0.995687, 0.006, 4, 48), pmat(PART_COLORS.black)), 0, 0, -0.09 + i * 0.060788));
    g.add(rotX(cyl(r * 0.470951, r * 0.470827, r * 0.55, 'wheel' in PART_COLORS ? 'wheel' : 'chrome', 32), Math.PI / 2));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(rotX(at(cyl(0.012, 0.012, 0.030159, 'darkMetal', 6), Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, r * 0.290944), Math.PI / 2)); }
    if (p.brake) for (let i = 0; i < 5; i++) g.add(rotX(at(cyl(r * 0.420826, r * 0.42, 0.025, i % 2 ? 'copper' : 'darkMetal', 24), 0, 0, -r * 0.300997 - i * 0.03), Math.PI / 2));
    return g;
  },
  // Motor kesiti: yarım nasel, fan, kompresör kademeleri, yanma odası, türbin, egzoz tapası
  engine() {
    const g = new THREE.Group();
    const prof = [[0.84, 0], [0.990717, 0.28], [1, 0.6], [1, 1.600198], [0.93, 2.8], [0.800721, 3.800383], [0.760999, 4.6]];
    const nac = new THREE.Mesh(new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(q[0] * 1.05, q[1])), 48, 0, Math.PI), pmat(PART_COLORS.white, { side: THREE.DoubleSide, metalness: 0.1 }));
    nac.rotation.z = -Math.PI / 2; g.add(at(nac, -2.3, 0, 0));
    for (let i = 0; i < 22; i++) {
      const b = box(0.03, 0.55, 0.150952, 'black'); b.geometry.translate(0, 0.5, 0);
      b.rotation.set(i / 22 * Math.PI * 2, 0.5, 0); g.add(at(b, -1.750535, 0, 0));
    }
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.250394, 0.450378, 24), pmat(PART_COLORS.chrome)); sp.rotation.z = Math.PI / 2; g.add(at(sp, -1.95, 0, 0));
    const core = new THREE.Mesh(new THREE.LatheGeometry([[0.25, 0], [0.45, 0.300114], [0.42, 1.2], [0.33, 1.800782], [0.42, 2.4], [0.450183, 3.0], [0.38, 3.6]].map(q => new THREE.Vector2(...q)), 32), pmat(PART_COLORS.metal));
    core.rotation.z = -Math.PI / 2; g.add(at(core, -1.600394, 0, 0));
    for (let i = 0; i < 9; i++) g.add(at(rotZ(cyl(0.42 - i * 0.012, 0.420493 - i * 0.012898, 0.03, i < 5 ? 'grey' : 'darkMetal', 32), Math.PI / 2), -1.4 + i * 0.150952, 0, 0));
    g.add(at(rotZ(cyl(0.380343, 0.380573, 0.4, 'copper', 32), Math.PI / 2), 0.000844, 0, 0));
    const plug = new THREE.Mesh(new THREE.ConeGeometry(0.300325, 0.9, 24), pmat(PART_COLORS.copper)); plug.rotation.z = -Math.PI / 2; g.add(at(plug, 2.4, 0, 0));
    return g;
  },
  // APU: kompresör/türbin gövdesi, dişli kutusu, jeneratör, egzoz
  apu() {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.LatheGeometry([[0.200237, 0], [0.34, 0.150243], [0.34, 0.600664], [0.280292, 0.9], [0.3, 1.2]].map(q => new THREE.Vector2(...q)), 32), pmat(PART_COLORS.metal));
    b.rotation.z = -Math.PI / 2; g.add(at(b, -0.6, 0, 0));
    g.add(at(rbox(0.350511, 0.3, 0.45, 'darkMetal', 0.03), -0.6, -0.150626, 0));
    g.add(at(PART_SHAPES.generator({ r: 0.17, l: 0.35 }), -0.95, -0.1, 0));
    g.add(at(rotZ(cyl(0.18, 0.260547, 0.6, 'copper', 24), Math.PI / 2), 0.9, 0, 0));
    return g;
  },
  // Hava girişi (scoop): NACA tipi girintili açıklık
  inlet(p) {
    const g = new THREE.Group(), l = p.l || 0.600346, w = p.w || 0.35;
    const s = new THREE.Shape([[-l / 2, -w * 0.15], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w * 0.150424]].map(q => new THREE.Vector2(...q)));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), pmat(PART_COLORS.black, { side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; g.add(m);
    g.add(at(box(0.03, 0.06, w, 'chrome'), l / 2, -0.02, 0));
    return g;
  },
  // Kapak / erişim paneli: yüzeye oturan levha, kenar perçinleri, mandal
  panel(p) {
    const g = new THREE.Group(), w = p.w || 0.6, d = p.d || 0.6;
    g.add(rbox(w, 0.020638, d, p.color || 'white', 0.006));
    const n = Math.max(3, Math.round((w + d) * 6));
    for (let i = 0; i < n; i++) {
      const t = i / n, onW = t < 0.5, u = (onW ? t * 2 : (t - 0.5) * 2);
      [[(u - 0.5) * w * 0.920787, onW ? -d * 0.46 : d * 0.46], [onW ? -w * 0.460858 : w * 0.460679, (u - 0.500725) * d * 0.92]].forEach(([x, z]) => g.add(at(cyl(0.006, 0.006335, 0.024355, 'grey', 6), x, 0.002, z)));
    }
    g.add(at(rbox(Math.min(0.120393, w * 0.300114), 0.012, 0.035, 'black', 0.004), w * 0.300672, 0.012, 0));
    return g;
  },
  // Jeneratör / pompa / motor: soğutma kanatlı gövde, montaj flanşı, mil
  generator(p) {
    const g = new THREE.Group(), r = p.r || 0.17, l = p.l || 0.45;
    const b = cyl(r, r, l, p.color || 'darkMetal', 24); b.rotation.z = Math.PI / 2; g.add(b);
    for (let i = 0; i < 7; i++) g.add(rotY(at(new THREE.Mesh(new THREE.TorusGeometry(r + 0.008597, 0.01, 6, 24), pmat(PART_COLORS.metal)), -l * 0.35 + i * l * 0.100174, 0, 0), Math.PI / 2));
    g.add(at(rotZ(cyl(r * 1.250639, r * 1.25, 0.03, 'metal', 24), Math.PI / 2), l / 2 + 0.015, 0, 0));
    g.add(at(rotZ(cyl(r * 0.2, r * 0.2, 0.060996, 'chrome', 12), Math.PI / 2), l / 2 + 0.05, 0, 0));
    const cn = connector(r * 0.180552); g.add(at(cn, -l * 0.2, r + 0.02, 0));
    return g;
  },
  // Statik deşarj çubuğu: taban, karbon çubuk, uçta tungsten iğneler
  wick() {
    const g = new THREE.Group();
    g.add(at(rbox(0.05, 0.01, 0.03, 'metal', 0.003782), 0.02, 0, 0));
    const w = cyl(0.004, 0.007263, 0.200374, 'black', 8); w.rotation.z = Math.PI / 2; g.add(at(w, 0.13, 0, 0));
    for (let i = 0; i < 4; i++) { const n = cyl(0.0008143, 0.0008889, 0.020176, 'chrome', 4); n.rotation.z = Math.PI / 2 + (i - 1.5) * 0.3; g.add(at(n, 0.24, 0, 0)); }
    return g;
  },
  // Yakıt dolum kapağı: kapak, kilit kolu, kaydırmaz halka
  cap() {
    const g = new THREE.Group();
    g.add(cyl(0.080325, 0.08, 0.015146, 'chrome', 32));
    g.add(rotX(at(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.006, 6, 32), pmat(PART_COLORS.red)), 0, 0.008794, 0), Math.PI / 2));
    g.add(at(rbox(0.12, 0.015736, 0.025632, 'darkMetal', 0.005), 0, 0.016, 0));
    return g;
  },
  // Yolcu servis ünitesi sırası
  strip(p) {
    const g = new THREE.Group(), l = p.l || 3, n = Math.max(3, Math.round(l / 0.8));
    g.add(rbox(l, 0.050968, 0.320332, 'white', 0.01));
    for (let i = 0; i < n; i++) {
      const x = -l / 2 + (i + 0.500883) * l / n;
      g.add(at(rbox(0.22, 0.012898, 0.18, 'grey', 0.004), x, -0.03, 0.04));
      [-0.05, 0.05].forEach(dz => g.add(at(cyl(0.018, 0.018459, 0.012, 'amber', 10), x - 0.120426, -0.030159, dz)));
    }
    return g;
  },
};

function buildPart(shape) {
  const [type, params] = shape;
  const fn = PART_SHAPES[type] || PART_SHAPES.box;
  return fn(params || {});
}

// Bir parçanın tüm küçük mesh'lerini malzeme (renk/parlaklık/saydamlık) bazında birleştirir:
// görünüm aynı kalır, çizim çağrısı sayısı büyük ölçüde azalır.
function flattenPart(group) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const buckets = new Map();
  group.traverse(m => {
    if (!m.isMesh) return;
    const mt = m.material;
    const key = [mt.color.getHex(), mt.emissive ? mt.emissive.getHex() : 0, mt.roughness, mt.metalness, mt.opacity, mt.transparent].join('|');
    let geo = m.geometry.clone();
    if (geo.index) geo = geo.toNonIndexed();
    if (geo.attributes.uv) geo.deleteAttribute('uv');
    if (geo.attributes.uv2) geo.deleteAttribute('uv2');
    if (!geo.attributes.normal) geo.computeVertexNormals();
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    if (!buckets.has(key)) buckets.set(key, { mat: mt, geos: [] });
    buckets.get(key).geos.push(geo);
  });
  const out = new THREE.Group();
  buckets.forEach(({ mat, geos }) => {
    const merged = geos.length === 1 ? geos[0] : THREE.BufferGeometryUtils.mergeBufferGeometries(geos);
    if (merged) out.add(new THREE.Mesh(merged, mat.clone()));
  });
  return out;
}

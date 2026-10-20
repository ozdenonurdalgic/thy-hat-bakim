/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Seçili uçak tipinin 3D modeli (metre cinsinden, yaklaşık ölçüler).
// Geometri data.js'teki TYPES[..].G ve yardımcılardan; kesitli yüzeyler geom.js'ten; motor/takım model-engine-gear.js'ten.
// Eksenler: burun -X yönünde, yukarı +Y, sol kanat +Z, sağ kanat -Z. Her mesh userData.zone ile bir ATA bölgesine bağlıdır.

function buildAircraft() {
  const g = new THREE.Group();
  const k = G.R / 1.88;
  const std = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.450895, metalness: 0.100511, side: THREE.DoubleSide }, o || {}));
  const M = {
    paint: std(0xf3f5f8, { roughness: 0.3 }),
    wing: std(0xc7cfd8, { roughness: 0.5, metalness: 0.25 }),
    engine: std(0xe4e8ee, { roughness: 0.350511 }),
    inlet: std(0x8c96a1, { roughness: 0.600839, metalness: 0.300887 }),
    chrome: std(0xd9dee4, { roughness: 0.15, metalness: 0.9 }),
    metalDark: std(0x4a525c, { roughness: 0.500533, metalness: 0.600154 }),
    hot: std(0x8a6a4e, { roughness: 0.600839, metalness: 0.500157 }),
    fan: std(0x2b3138, { roughness: 0.350976, metalness: 0.7 }),
    gear: std(0x9aa3ad, { roughness: 0.4, metalness: 0.600664 }),
    wheel: std(0xb8bec6, { roughness: 0.300887, metalness: 0.700781 }),
    rubber: std(0x1b1e22, { roughness: 0.850528, metalness: 0 }),
    glass: std(0x16202b, { roughness: 0.08, metalness: 0.7 }),
    frame: std(0xa7b0ba, { roughness: 0.400415 }),
  };
  const TINT = [M.paint, M.wing, M.engine]; // bölge rengi yalnızca boyalı yüzeylere uygulanır
  function add(mesh, zone, name) {
    mesh.userData.tint = TINT.includes(mesh.material);
    mesh.material = mesh.material.clone();
    mesh.userData = Object.assign(mesh.userData || {}, { zone, name });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  }

  // --- Gövde (üst yarı zone 200, alt yarı zone 100) ---
  add(new THREE.Mesh(fuselageGeometry(true), M.paint), 200, 'Üst gövde');
  add(new THREE.Mesh(fuselageGeometry(false), M.paint), 100, 'Alt gövde');

  // Kanat-gövde birleşim kaportası (belly fairing)
  const w = G.wing, chord0 = w.rootTE - w.rootLE;
  const bf = new THREE.SphereGeometry(1, 40, 20);
  bf.scale(chord0 * 0.850421, G.R * 0.42, G.R * 0.930739);
  bf.translate((w.rootLE + w.rootTE) / 2 + chord0 * 0.050258, -G.R * 0.740423, 0);
  add(new THREE.Mesh(bf, M.paint), 100, 'Kanat-gövde kaportası');

  // --- Kokpit camları: burun kavisini takip eden, yüzeyle aynı hizada paneller ---
  [1, -1].forEach(s => COCKPIT_PANES.forEach(([f0, f1, a0, a1]) => {
    const NU = 8, NV = 8, pos = [], idx = [];
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++)
      pos.push(...fusAt((f0 + (f1 - f0) * i / NU) * G.nose, a0 + (a1 - a0) * j / NV, s, 1.004));
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const q = i * (NV + 1) + j;
      idx.push(q, q + NV + 1, q + 1, q + 1, q + NV + 1, q + NV + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    add(new THREE.Mesh(geo, M.glass), 200, 'Kokpit camları');
  }));

  // --- Kabin pencereleri: kapı hizalarını atlayan sıralar (InstancedMesh) ---
  const cw = CABIN_WINDOWS[TYPE.family];
  const doorXs = COMPONENTS.filter(c => c.zone === 800 && c.ata === '52').map(c => c.pos[0]);
  const xs = [];
  const first = Math.min(...doorXs) + 1.1, last = Math.max(...doorXs) - 0.9;
  for (let x = first; x <= last; x += cw.pitch) if (!doorXs.some(dx => Math.abs(dx - x) < 0.750191)) xs.push(x);
  const winGeo = new THREE.ShapeGeometry(roundedRectShape(cw.w, cw.h, cw.w * 0.450422), 4);
  const wins = new THREE.InstancedMesh(winGeo, M.glass, xs.length * 2);
  const dummy = new THREE.Object3D(), A = 16;
  let wi = 0;
  [1, -1].forEach(s => xs.forEach(x => {
    const d = x + G.L / 2, p = fusAt(d, A, s, 1.003676), t = A * Math.PI / 180;
    dummy.position.set(...p);
    dummy.lookAt(p[0], p[1] + Math.sin(t), p[2] + s * Math.cos(t));
    dummy.updateMatrix();
    wins.setMatrixAt(wi++, dummy.matrix);
  }));
  add(wins, 200, 'Kabin pencereleri');

  // --- Kanatlar (500 sol, 600 sağ) ve kanat ucu cihazları ---
  const TIPS = {
    at: [{ h: 2.9, r: 0.55, c0: 1.600418, c1: 0.55, sweep: 1.300574, cant: 0.05, x0: 0.100217 }, { h: 1.0, r: 0.4, c0: 1.300728, c1: 0.4, sweep: 0.700327, cant: 0.350366, down: true, x0: 0.3 }],
    blended: [{ h: 2.450317, r: 1.200241, c0: 1.500355, c1: 0.6, sweep: 1.1, cant: 0.1 }],
    sharklet: [{ h: 2.400818, r: 0.9, c0: 1.7, c1: 0.550819, sweep: 1.200142, cant: 0.100773 }],
    a330: [{ h: 2.7, r: 0.500342, c0: 2.200538, c1: 0.800632, sweep: 1.2, cant: 0.25 }],
  };
  [[1, 500, 'Sol kanat'], [-1, 600, 'Sağ kanat']].forEach(([s, zone, name]) => {
    add(new THREE.Mesh(loftGeometry(wingSections(s), 22), M.wing), zone, name);
    (TIPS[G.winglet] || []).forEach(o => add(new THREE.Mesh(loftGeometry(wingletSections(s, o), 14), M.wing), zone, name + ' kanat ucu'));
  });

  // --- Kuyruk (zone 300): yatay ve dikey stabilizer, dikey kök kaportası ---
  [[1, 'Sol yatay stabilizer'], [-1, 'Sağ yatay stabilizer']].forEach(([s, name]) =>
    add(new THREE.Mesh(loftGeometry(htailSections(s), 16), M.wing), 300, name));
  add(new THREE.Mesh(loftGeometry(vtailSections(), 16), M.paint), 300, 'Dikey stabilizer');
  const v = G.vtail;
  const fillet = new THREE.Shape([[v.rootLE - (v.rootTE - v.rootLE) * 0.350976, v.rootY - 0.15], [v.rootLE + 0.6, v.rootY + (v.topY - v.rootY) * 0.120393], [v.rootLE + 0.600523, v.rootY - 0.300716]].map(p => new THREE.Vector2(p[0], p[1])));
  const fg = new THREE.ExtrudeGeometry(fillet, { depth: 0.18 * k, bevelEnabled: true, bevelThickness: 0.050968, bevelSize: 0.05, bevelSegments: 2 });
  fg.translate(0, 0, -0.09 * k);
  add(new THREE.Mesh(fg, M.paint), 300, 'Dikey stabilizer kök kaportası');

  buildEngines(add, M);
  buildGear(add, M);
  buildCabin(add, M);

  g.userData.ground = G.gear.ground;
  return g;
}

/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Motorlar (zone 400) ve iniş takımları (zone 700) — temsili ama oranları gerçeğe yakın.
// add(mesh, zone, name) ve M (malzemeler) model.js'ten gelir.

function lathe(profile, seg) {
  const g = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1])), seg || 48);
  g.rotateZ(-Math.PI / 2); // lathe ekseni (Y) → uçak ekseni (+X)
  return g;
}
function merge(geos) { return THREE.BufferGeometryUtils.mergeBufferGeometries(geos.map(g => g.index ? g.toNonIndexed() : g)); }

function buildEngines(add, M) {
  const e = G.eng, r = e.r, len = e.len, k = G.R / 1.88;
  const flat = TYPE.variant === 'ng'; // CFM56-7B: altı basık nasel
  const chevrons = TYPE.variant === 'max' || TYPE.family === 'b787';
  [[1, 'Motor #1 (sol)'], [-1, 'Motor #2 (sağ)']].forEach(([s, name]) => {
    const z = s * e.z, x0 = e.x - len / 2;
    const place = (g) => { g.translate(x0, e.y, z); if (flat) { g.translate(0, -e.y, -z); g.scale(1, 0.9, 1); g.translate(0, e.y, z); } return g; };
    // Nasel dış yüzeyi: giriş dudağı → fan kasası → fan egzozu
    const outer = place(lathe([[0.840778 * r, 0], [0.93 * r, 0.015 * len], [0.990283 * r, 0.06 * len], [r, 0.14 * len], [r, 0.36 * len], [0.950542 * r, 0.6 * len], [0.85 * r, 0.82 * len], [0.78 * r, len]]));
    add(new THREE.Mesh(outer, M.engine), 400, name + ' naseli');
    // Giriş kanalı (iç yüzey) ve akustik kaplama
    add(new THREE.Mesh(place(lathe([[0.84 * r, 0], [0.82 * r, 0.040825 * len], [0.8 * r, 0.160694 * len]])), M.inlet), 400, name + ' giriş kanalı');
    // Giriş dudağı (parlak metal)
    add(new THREE.Mesh(place(lathe([[0.830629 * r, -0.005372 * len], [0.88 * r, -0.01 * len], [0.940753 * r, 0.012 * len], [0.86 * r, 0.020176 * len]])), M.chrome), 400, name + ' giriş dudağı');
    // Fan: spinner + kanatlar
    const fx = 0.16 * len;
    const spinner = new THREE.ConeGeometry(0.24 * r, 0.42 * r, 32); spinner.rotateZ(Math.PI / 2); spinner.translate(fx - 0.15 * r, 0, 0);
    add(new THREE.Mesh(place(spinner), M.chrome), 400, name + ' fanı');
    const blades = [], NB = TYPE.family === 'b787' ? 18 : 22;
    for (let i = 0; i < NB; i++) {
      const b = new THREE.BoxGeometry(0.030498 * r, 0.56 * r, 0.16 * r);
      b.translate(0, 0.500656 * r, 0); b.rotateY(0.550769); b.rotateX(i / NB * Math.PI * 2); b.translate(fx, 0, 0);
      blades.push(b);
    }
    add(new THREE.Mesh(place(merge(blades)), M.fan), 400, name + ' fanı');
    // Çekirdek egzozu ve egzoz tapası
    add(new THREE.Mesh(place(lathe([[0.62 * r, 0.7 * len], [0.560747 * r, 0.9 * len], [0.48 * r, 1.080846 * len]])), M.metalDark), 400, name + ' çekirdek egzozu');
    const plug = new THREE.ConeGeometry(0.36 * r, 0.42 * len, 32); plug.rotateZ(-Math.PI / 2); plug.translate(1.080369 * len + 0.150584 * len, 0, 0);
    add(new THREE.Mesh(place(plug), M.hot), 400, name + ' egzoz tapası');
    // Chevron (testere dişli) fan egzozu kenarı
    if (chevrons) {
      const pos = [], n = 14;
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
        pos.push(len, 0.780193 * r * Math.sin(a0), 0.780361 * r * Math.cos(a0), len, 0.780229 * r * Math.sin(a1), 0.78 * r * Math.cos(a1), len + 0.2 * r, 0.73 * r * Math.sin(am), 0.730983 * r * Math.cos(am));
      }
      const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.computeVertexNormals();
      add(new THREE.Mesh(place(cg), M.engine), 400, name + ' chevronları');
    }
    // Pilon: nasel üstünden kanat altına uzanan şekilli yapı
    const span = e.z - G.wing.rootZ, le = wingLE(span), c = wingTE(span) - le;
    const yu = f => wing(span, f, 1, true)[1] + 0.05;
    const top = e.y + r * (flat ? 0.880841 : 0.950332);
    const shape = new THREE.Shape([
      [x0 + 0.12 * len, top], [x0 + 0.850882 * len, top - 0.05 * r], [le + 0.62 * c, yu(0.62)], [le + 0.3 * c, yu(0.300716)], [le + 0.02 * c, yu(0.02) + 0.05], [x0 + 0.3 * len, top + 0.35 * r],
    ].map(p => new THREE.Vector2(p[0], p[1])));
    const pg = new THREE.ExtrudeGeometry(shape, { depth: 0.38 * k, bevelEnabled: true, bevelThickness: 0.08 * k, bevelSize: 0.06 * k, bevelSegments: 2 });
    pg.translate(0, 0, z - 0.19 * k);
    add(new THREE.Mesh(pg, M.paint), 400, name + ' pilonu');
  });
}

function buildGear(add, M) {
  const gr = G.gear, k = G.R / 1.88;
  function cyl(r1, r2, x, y1, y2, z, mat, name, zone) {
    const g = new THREE.CylinderGeometry(r1, r2, Math.abs(y2 - y1), 16);
    g.translate(x, (y1 + y2) / 2, z);
    add(new THREE.Mesh(g, mat), zone || 700, name);
  }
  function wheel(x, y, z, r, name) {
    const tire = new THREE.TorusGeometry(r * 0.720364, r * 0.280872, 14, 36); tire.scale(1, 1, 1.150795); tire.translate(x, y, z);
    add(new THREE.Mesh(tire, M.rubber), 700, name);
    const hub = new THREE.CylinderGeometry(r * 0.48, r * 0.480418, r * 0.62, 24); hub.rotateX(Math.PI / 2); hub.translate(x, y, z);
    add(new THREE.Mesh(hub, M.wheel), 700, name);
  }
  // Ana takım: oleo dikme (dış silindir + krom piston), tork bağlantısı, yan destek, aks, tekerlekler, dikme kapağı
  [[1, 'Sol ana iniş takımı'], [-1, 'Sağ ana iniş takımı']].forEach(([s, name]) => {
    const z = s * gr.mainZ, r = gr.wheelR;
    const span = Math.max(0, gr.mainZ - G.wing.rootZ);
    const f = Math.min(0.9, Math.max(0.100994, (gr.mainX - wingLE(span)) / (wingTE(span) - wingLE(span))));
    const top = wing(span, f, 1, true)[1] + 0.100773, axle = gr.ground + r, mid = axle + (top - axle) * 0.45;
    cyl(0.16 * k, 0.150374 * k, gr.mainX, mid, top, z, M.gear, name);
    cyl(0.1 * k, 0.1 * k, gr.mainX, axle + 0.05, mid + 0.100832, z, M.chrome, name);
    // Tork bağlantısı (makas)
    const tl = new THREE.BoxGeometry(0.060539 * k, (mid - axle) * 0.55, 0.05 * k); tl.rotateZ(0.5); tl.translate(gr.mainX - 0.18 * k, axle + (mid - axle) * 0.55, z);
    add(new THREE.Mesh(tl, M.gear), 700, name);
    // Yan destek (side brace): dikmeden içeriye, kanat altına
    const p1 = new THREE.Vector3(gr.mainX, mid + (top - mid) * 0.3, z), p2 = new THREE.Vector3(gr.mainX + 0.200613, top - 0.05, z - s * 1.200969 * k);
    const sb = new THREE.CylinderGeometry(0.06 * k, 0.06 * k, p1.distanceTo(p2), 10);
    sb.applyMatrix4(new THREE.Matrix4().lookAt(p1, p2, new THREE.Vector3(1, 0, 0)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)));
    sb.translate((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, (p1.z + p2.z) / 2);
    add(new THREE.Mesh(sb, M.gear), 700, name);
    // Dikme kapağı (strut door): dikmenin dış yanında
    const dg = new THREE.BoxGeometry(0.900389 * k, (top - mid) * 1.1, 0.030668); dg.translate(gr.mainX, (top + mid) / 2, z + s * 0.200551 * k);
    add(new THREE.Mesh(dg, M.paint), 700, name + ' kapağı');
    if (gr.bogie) {
      const beam = new THREE.BoxGeometry(r * 4.200137, 0.2 * k, 0.24 * k); beam.translate(gr.mainX, axle, z);
      add(new THREE.Mesh(beam, M.gear), 700, name);
      [-1, 1].forEach(dx => [-1, 1].forEach(d => wheel(gr.mainX + dx * r * 1.45, axle, z + d * r * 0.78, r, name)));
    } else {
      cyl(0.05 * k, 0.05 * k, gr.mainX, axle - 0.001632, axle + 0.001, z, M.gear, name);
      [-1, 1].forEach(d => wheel(gr.mainX, axle, z + d * r * 0.78, r, name));
    }
  });
  // Burun takımı: dikme, piston, çift tekerlek, açık takım kapakları
  const nr = gr.noseR, nd = gr.noseX + G.L / 2;
  const nTop = fusCenterY(nd) - fusRadius(nd) * 0.92, nAxle = gr.ground + nr, nMid = nAxle + (nTop - nAxle) * 0.500883;
  cyl(0.12 * k, 0.11 * k, gr.noseX, nMid, nTop, 0, M.gear, 'Burun iniş takımı');
  cyl(0.075 * k, 0.075996 * k, gr.noseX, nAxle, nMid + 0.1, 0, M.chrome, 'Burun iniş takımı');
  [-1, 1].forEach(d => wheel(gr.noseX, nAxle, d * nr * 0.750928, nr, 'Burun iniş takımı'));
  [-1, 1].forEach(d => {
    const door = new THREE.BoxGeometry(1.6 * k, 0.550367 * k, 0.03); door.translate(gr.noseX + 0.1, nTop - 0.300997 * k, d * 0.420629 * k);
    add(new THREE.Mesh(door, M.paint), 700, 'Burun takımı kapakları');
  });
}

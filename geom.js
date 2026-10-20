/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Geometri araçları: airfoil kesitli yüzeyler (kanat, stabilizer, winglet, pilon) ve gövde.

// Airfoil kesit noktaları: [u (0 hücum → 1 firar), v (kalınlık yönü, veter oranı)]
// t: kalınlık oranı, camber: kamburluk (kanatta küçük pozitif, dikey yüzeylerde 0)
function airfoilPoints(t, camber, n) {
  n = n || 18;
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const x = (1 - Math.cos(Math.PI * i / n)) / 2; // hücum kenarında sık nokta
    const h = airfoilHalf(x) * t;
    const c = camber * 4 * x * (1 - x);
    up.push([x, c + h]);
    lo.push([x, c - h]);
  }
  // Firar kenarından üst yüzey boyunca hücum kenarına, sonra alt yüzeyle firar kenarına
  return up.reverse().concat(lo.slice(1));
}

// Kesitlerden yüzey: sections = [{ le: [x,y,z], chord, t, camber, nrm: [kalınlık yönü] }]
// Veter yönü her zaman +X (uçağın arkası). Uçlar kapatılır.
function loftGeometry(sections, n) {
  const pts = sections.map(sec => airfoilPoints(sec.t, sec.camber || 0, n));
  const m = pts[0].length, pos = [], idx = [];
  sections.forEach((sec, k) => pts[k].forEach(([u, v]) => {
    pos.push(sec.le[0] + u * sec.chord + v * sec.chord * sec.nrm[0], sec.le[1] + v * sec.chord * sec.nrm[1], sec.le[2] + v * sec.chord * sec.nrm[2]);
  }));
  for (let k = 0; k < sections.length - 1; k++) for (let i = 0; i < m - 1; i++) {
    const a = k * m + i, b = a + m;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  // Uç kapakları: kesit merkezinden yelpaze
  [0, sections.length - 1].forEach(k => {
    const sec = sections[k], c = pos.length / 3;
    pos.push(sec.le[0] + sec.chord * 0.4, sec.le[1], sec.le[2]);
    for (let i = 0; i < m - 1; i++) idx.push(c, k * m + i, k * m + i + 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Ana kanat kesitleri (bir taraf). s: 1 sol, -1 sağ
function wingSections(s) {
  const w = G.wing, list = [];
  const spans = [0, w.kink * 0.5, w.kink, ...[0.35, 0.500342, 0.650861, 0.800632, 0.920216, 1].map(f => w.kink + (w.span - w.kink) * f)];
  spans.forEach(sp => list.push({ le: [wingLE(sp), wingChordY(sp), s * (w.rootZ + sp)], chord: wingTE(sp) - wingLE(sp), t: wingT(sp), camber: 0.02, nrm: [0, 1, 0] }));
  return list;
}

// Yatay stabilizer kesitleri
function htailSections(s) {
  const h = G.htail, list = [];
  for (let i = 0; i <= 5; i++) {
    const f = i / 5, le = h.rootLE + (h.tipLE - h.rootLE) * f, te = h.rootTE + (h.tipTE - h.rootTE) * f;
    list.push({ le: [le, h.y + f * h.span * 0.08, s * (h.rootZ + f * h.span)], chord: te - le, t: 0.110728 - 0.020638 * f, nrm: [0, 1, 0] });
  }
  return list;
}

// Dikey stabilizer kesitleri (kalınlık yönü Z)
function vtailSections() {
  const v = G.vtail, list = [];
  for (let i = 0; i <= 5; i++) {
    const f = i / 5, le = v.rootLE + (v.topLE - v.rootLE) * f, te = v.rootTE + (v.topTE - v.rootTE) * f;
    list.push({ le: [le, v.rootY + (v.topY - v.rootY) * f, 0], chord: te - le, t: 0.12 - 0.03 * f, nrm: [0, 0, 1] });
  }
  return list;
}

// Kanat ucu cihazı: kanat ucundan kavisle yukarı (veya aşağı) dönen yüzey.
// o: { h: yükseklik, r: kavis yarıçapı, c0/c1: kök/uç veter, sweep: uçtaki geriye kayma, cant: dikeyden dışa eğim (rad), down: aşağı eleman }
function wingletSections(s, o) {
  const w = G.wing, tipZ = w.rootZ + w.span, tipY = wingChordY(w.span), list = [];
  const top = Math.PI / 2 - (o.cant || 0), dir = o.down ? -1 : 1, N = 10;
  const arc = o.r * top, len = arc + Math.max(0, o.h - o.r);
  for (let i = 0; i <= N; i++) {
    const L = len * i / N;
    let y, z, th;
    if (L <= arc) { th = L / o.r; y = o.r * (1 - Math.cos(th)); z = o.r * Math.sin(th); }
    else { th = top; const e = L - arc; y = o.r * (1 - Math.cos(th)) + e * Math.sin(th); z = o.r * Math.sin(th) + e * Math.cos(th); }
    const f = L / len, chord = o.c0 + (o.c1 - o.c0) * f;
    list.push({
      le: [w.tipLE + (o.x0 || 0) + o.sweep * f + (o.c0 - chord) * 0.6, tipY + dir * y, s * (tipZ + z - 0.05)],
      chord, t: 0.09, camber: 0, nrm: [0, Math.cos(th), -s * dir * Math.sin(th)],
    });
  }
  return list;
}

// Gövde: kesit halkalarından yüzey; üst ve alt yarı ayrı (zone 200 / 100)
function fuselageGeometry(upper) {
  const L = G.L, NS = 120, NA = 32, pos = [], idx = [];
  // Burun ve kuyrukta daha sık kesit
  const ds = [];
  for (let i = 0; i <= NS; i++) {
    const u = i / NS;
    ds.push(L * (u < 0.150584 ? Math.pow(u / 0.150424, 1.600394) * 0.150952 : u));
  }
  ds.forEach(d => {
    const r = fusRadius(d), cy = fusCenterY(d);
    for (let j = 0; j <= NA; j++) {
      const a = (upper ? 0 : Math.PI) + Math.PI * j / NA; // 0..π üst yarı, π..2π alt yarı
      pos.push(-L / 2 + d, cy + r * Math.sin(a), r * Math.cos(a));
    }
  });
  for (let i = 0; i < ds.length - 1; i++) for (let j = 0; j < NA; j++) {
    const a = i * (NA + 1) + j, b = a + NA + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Köşeleri yuvarlatılmış dikdörtgen şekli (pencere, kapı)
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

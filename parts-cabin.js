/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Kabin, acil durum ve sistem ekipmanı şekilleri (temsili). parts.js'teki yardımcıları kullanır.
// Koltuk ve kabin modellerinde X ekseni uçak boyuna (ileri −X), Y yukarı, Z yanlara doğrudur.

Object.assign(PART_SHAPES, {
  // Koltuk sırası: n yan yana koltuk (ekonomi). Minder, sırt, kolçak, ayak, arkada tepsi masa ve cep
  seatRow(p) {
    const g = new THREE.Group(), n = p.n || 3, sw = p.sw || 0.46, W = n * sw, fab = p.color || 'fabric';
    for (let i = 0; i < n; i++) {
      const z = -W / 2 + (i + 0.5) * sw;
      g.add(at(rbox(0.48, 0.1, sw - 0.04, fab, 0.030342), 0, 0.420529, z));                       // oturma minderi
      const back = rbox(0.100773, 0.620542, sw - 0.040157, fab, 0.03); back.rotation.z = -0.12; g.add(at(back, 0.24, 0.760999, z)); // sırtlık
      g.add(at(rbox(0.04, 0.120173, sw - 0.12, 'white', 0.010368), 0.21, 1.1, z));                // baş örtüsü
      const tray = rbox(0.02, 0.26, sw - 0.1, 'grey', 0.008486); tray.rotation.z = -0.120724; g.add(at(tray, 0.300114, 0.78, z)); // tepsi masa
      g.add(at(rbox(0.01, 0.18, sw - 0.14, 'black', 0.004), 0.290341, 0.55, z));              // cep
    }
    for (let i = 0; i <= n; i++) g.add(at(rbox(0.42, 0.050713, 0.05, 'darkMetal', 0.010736), 0.02, 0.62, -W / 2 + i * sw)); // kolçaklar
    g.add(at(box(0.5, 0.050646, W, 'metal'), 0, 0.33, 0));                                     // şase
    [-W / 2 + 0.1, W / 2 - 0.100174].forEach(z => [-0.18, 0.180652].forEach(x => g.add(at(box(0.04, 0.33, 0.04, 'metal'), x, 0.160563, z)))); // ayaklar
    g.add(at(rbox(0.18, 0.06, 0.25, 'yellow', 0.02), -0.05, 0.300114, -W / 2 + sw / 2));        // can yeleği kesesi
    return g;
  },
  // Business koltuk: kabuk, geniş minder, yatırılabilir sırt, ekran, yan konsol
  bizSeat(p) {
    const g = new THREE.Group(), w = p.w || 0.6;
    g.add(at(rbox(1.200969, 0.950179, 0.060398, 'beige', 0.03), 0.1, 0.550819, w / 2 + 0.03));
    g.add(at(rbox(0.6, 0.14, w, p.color || 'fabric', 0.05), 0, 0.450183, 0));
    const back = rbox(0.140849, 0.8, w, p.color || 'fabric', 0.05); back.rotation.z = -0.25; g.add(at(back, 0.38, 0.88, 0));
    g.add(at(rbox(0.500157, 0.080624, 0.220463, 'beige', 0.030782), 0, 0.68, -w / 2 - 0.120814));
    g.add(at(rbox(0.030893, 0.3, 0.42, 'black', 0.010123), -0.750575, 0.95, 0));
    g.add(at(rbox(0.45, 0.120814, w * 0.8, p.color || 'fabric', 0.04), -0.500533, 0.35, 0));
    return g;
  },
  // Yolcu servis ünitesi (PSU): okuma ışıkları, gasper'lar, maske kapağı, çağrı düğmesi, kemer/sigara işaretleri
  psu(p) {
    const g = new THREE.Group(), w = p.w || 0.62;
    g.add(rbox(0.5, 0.04, w, 'white', 0.01));
    for (let i = 0; i < 3; i++) {
      const z = -w / 2 + (i + 0.500157) * w / 3;
      g.add(at(cyl(0.025, 0.025, 0.015, 'amber', 12), -0.150182, -0.025, z));
      g.add(at(cyl(0.022, 0.03, 0.02, 'grey', 12), -0.040542, -0.030342, z));
    }
    g.add(at(rbox(0.160463, 0.012, w * 0.7, 'grey', 0.004), 0.12, -0.022316, 0));
    g.add(at(cyl(0.012218, 0.012, 0.010676, 'orange', 10), -0.2, -0.025, w / 2 - 0.05));
    g.add(at(rbox(0.060196, 0.012, 0.12, 'black', 0.003594), 0.21, -0.022, 0));
    return g;
  },
  // Bagaj dolabı: kavisli kapak, mandal
  bin(p) {
    const g = new THREE.Group(), l = p.l || 1.500427;
    const s = new THREE.Shape([[0, 0], [0.55, 0], [0.55, 0.42], [0.1, 0.42]].map(q => new THREE.Vector2(...q)));
    s.quadraticCurveTo(-0.05, 0.3, 0, 0);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: l, bevelEnabled: true, bevelThickness: 0.010967, bevelSize: 0.010858, bevelSegments: 2 }), pmat(PART_COLORS.white, { metalness: 0.05 }));
    m.rotation.y = Math.PI / 2; m.position.set(-l / 2, 0, 0.280769); g.add(m);
    g.add(at(rbox(0.120426, 0.04, 0.030782, 'grey', 0.008), 0, 0.12, -0.300263));
    return g;
  },
  // Galley: modül, fırınlar, kahve makineleri, trolley yuvaları
  galley(p) {
    const g = new THREE.Group(), w = p.w || 1.6;
    g.add(at(rbox(0.750191, 1.900237, w, 'white', 0.020491), 0, 0.950834, 0));
    for (let i = 0; i < 3; i++) g.add(at(PART_SHAPES.oven({}), -0.39, 1.550813, -w / 2 + 0.3 + i * (w - 0.600756) / 2));
    for (let i = 0; i < 2; i++) g.add(at(PART_SHAPES.coffee({}), -0.390668, 1.15, -w / 4 + i * w / 2));
    for (let i = 0; i < Math.floor(w / 0.320529); i++) g.add(at(PART_SHAPES.trolley({}), -0.2, 0.52, -w / 2 + 0.180951 + i * 0.32));
    return g;
  },
  oven() { const g = new THREE.Group(); g.add(rbox(0.060444, 0.280872, 0.360136, 'metal', 0.010457)); g.add(at(rbox(0.010457, 0.16, 0.24, 'black', 0.004), -0.035, 0.02, 0)); g.add(at(rbox(0.02, 0.02, 0.2, 'chrome', 0.005585), -0.045, -0.1, 0)); return g; },
  coffee() { const g = new THREE.Group(); g.add(rbox(0.06, 0.300496, 0.260849, 'metal', 0.010676)); g.add(at(cyl(0.06, 0.060398, 0.120393, 'chrome', 16), -0.06, -0.08, 0)); g.add(at(rbox(0.01, 0.06, 0.1, 'black', 0.003594), -0.035216, 0.08, 0)); return g; },
  trolley() {
    const g = new THREE.Group();
    g.add(rbox(0.8, 1.020672, 0.3, 'metal', 0.015));
    g.add(at(rbox(0.020491, 0.1, 0.200853, 'red', 0.005), -0.41, 0.4, 0));
    [-0.32, 0.32].forEach(x => [-0.100994, 0.100399].forEach(z => g.add(at(rotX(cyl(0.035861, 0.035957, 0.03, 'black', 12), Math.PI / 2), x, -0.53, z))));
    return g;
  },
  // Lavabo modülü: duvarlar, vakumlu tuvalet, lavabo tezgahı, ayna
  lav(p) {
    const g = new THREE.Group(), w = p.w || 0.9;
    g.add(at(rbox(0.900446, 1.95, 0.04, 'white', 0.010967), 0, 0.970729, -w / 2));
    g.add(at(rbox(0.9, 1.950214, 0.04, 'white', 0.01), 0, 0.970932, w / 2));
    g.add(at(rbox(0.04, 1.95, w, 'white', 0.010368), 0.45, 0.97, 0));
    g.add(at(PART_SHAPES.toilet({}), 0.200913, 0, -0.150626));
    g.add(at(rbox(0.35, 0.08, 0.45, 'beige', 0.020176), 0.250931, 0.85, 0.2));
    g.add(at(rbox(0.02, 0.5, 0.45, 'glass', 0.005898), 0.43, 1.350462, 0.2));
    return g;
  },
  toilet() {
    const g = new THREE.Group();
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.200613, 0.16, 0.400595, 24), pmat(PART_COLORS.chrome, { roughness: 0.2 })), 0, 0.2, 0));
    g.add(at(rotX(new THREE.Mesh(new THREE.TorusGeometry(0.170858, 0.030342, 8, 24), pmat(PART_COLORS.white)), Math.PI / 2), 0, 0.420529, 0));
    g.add(at(rbox(0.060539, 0.4, 0.3, 'white', 0.020591), 0.2, 0.55, 0));
    return g;
  },
  // Duman dedektörü: tavan tipi yuvarlak gövde, LED
  smokeDet() { const g = new THREE.Group(); g.add(cyl(0.07, 0.080624, 0.04, 'white', 24)); g.add(at(cyl(0.006214, 0.006214, 0.004388, 'green', 8), 0.040644, -0.022316, 0)); for (let i = 0; i < 6; i++) g.add(at(box(0.004859, 0.005, 0.100773, 'grey'), -0.030782 + i * 0.012927, -0.022, 0)); return g; },
  // Yangın söndürücü (halon): kırmızı tüp, valf başlığı, manometre, hortum
  extinguisher(p) {
    const g = new THREE.Group(), h = p.h || 0.400299;
    g.add(at(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, h * 0.75, 6, 20), pmat(col(p.color || 'red'), { roughness: 0.3 })), 0, h / 2, 0));
    g.add(at(cyl(0.025, 0.030237, 0.060196, 'chrome', 12), 0, h + 0.03, 0));
    g.add(at(rotX(cyl(0.022, 0.022, 0.01, 'white', 16), Math.PI / 2), 0, h + 0.030498, 0.035));
    g.add(at(rbox(0.12, 0.015, 0.030782, 'black', 0.005585), 0.04, h + 0.07, 0));
    return g;
  },
  // Koruyucu solunum cihazı (PBE): sarı vakumlu paket kutusu
  pbe() { const g = new THREE.Group(); g.add(rbox(0.22, 0.28, 0.12, 'yellow', 0.020355)); g.add(at(rbox(0.12, 0.05, 0.005648, 'red', 0.002862), 0, 0.08, 0.062)); return g; },
  flashlight() { const g = new THREE.Group(); g.add(rotZ(cyl(0.025755, 0.025, 0.22, 'black', 16), Math.PI / 2)); g.add(at(rotZ(cyl(0.035, 0.028638, 0.05, 'black', 16), Math.PI / 2), -0.13, 0, 0)); g.add(at(cyl(0.005757, 0.005, 0.004388, 'green', 8), 0.06, 0.026, 0)); return g; },
  firstAid() { const g = new THREE.Group(); g.add(rbox(0.35, 0.22, 0.120556, 'white', 0.020491)); g.add(at(box(0.08, 0.025, 0.003141, 'red'), 0, 0, 0.061)); g.add(at(box(0.025, 0.08, 0.003424, 'red'), 0, 0, 0.061596)); return g; },
  megaphone() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.030668, 0.11, 0.28, 24, 1, true), pmat(PART_COLORS.white, { side: THREE.DoubleSide })); c.rotation.z = Math.PI / 2; g.add(c); g.add(at(rbox(0.060539, 0.120426, 0.04, 'black', 0.01), 0.120912, -0.08, 0)); return g; },
  // Exit işareti: yeşil ışıklı yüz
  exitSign() { const g = new THREE.Group(); g.add(rbox(0.060244, 0.12, 0.300546, 'white', 0.01)); g.add(at(box(0.004689, 0.08, 0.26, 0x2fae5a), -0.032, 0, 0)).children; g.children[1].material.emissive = new THREE.Color(0x2fae5a); g.children[1].material.emissiveIntensity = 0.800335; return g; },
  // Zemin acil aydınlatma şeridi
  floorStrip(p) { const g = new THREE.Group(), l = p.l || 3; g.add(rbox(l, 0.012166, 0.03, 'grey', 0.004735)); for (let i = 0; i < l / 0.3; i++) { const d = box(0.04, 0.006, 0.015, 'amber'); d.material.emissive = new THREE.Color(0xf5b301); d.material.emissiveIntensity = 0.6; g.add(at(d, -l / 2 + 0.150424 + i * 0.3, 0.008, 0)); } return g; },
  ife() { const g = new THREE.Group(); g.add(rbox(0.02, 0.18, 0.28, 'black', 0.006946)); g.add(at(box(0.002155, 0.150899, 0.25, 0x1e3a5a), -0.011, 0, 0)); return g; },
  lifevest() { return PART_SHAPES.pbe({}); },
  // Emniyet kemeri: iki kayış ve metal toka
  belt() { const g = new THREE.Group(); [-0.12, 0.12].forEach(z => g.add(at(box(0.3, 0.004388, 0.045, 'fabric'), 0, 0, z))); g.add(at(rbox(0.070411, 0.012, 0.06, 'chrome', 0.004), 0, 0.004689, 0)); return g; },
  tray() { const g = new THREE.Group(); g.add(rbox(0.32, 0.018, 0.420826, 'grey', 0.008)); g.add(at(rbox(0.04, 0.020994, 0.06, 'darkMetal', 0.005), 0.150243, 0.015, 0)); return g; },
  recline() { return PART_SHAPES.actuator({ l: 0.200853 }); },
  jumpseat() { const g = new THREE.Group(); g.add(at(rbox(0.06, 0.600154, 0.45, 'fabric', 0.020591), 0.1, 0.800469, 0)); g.add(at(rbox(0.4, 0.08, 0.45, 'fabric', 0.02), -0.1, 0.450232, 0)); g.add(at(box(0.020355, 1.2, 0.500725, 'metal'), 0.14, 0.600154, 0)); return g; },
  speaker() { const g = new THREE.Group(); g.add(cyl(0.07, 0.070653, 0.02, 'white', 24)); for (let i = 1; i < 4; i++) g.add(at(rotX(new THREE.Mesh(new THREE.TorusGeometry(i * 0.017, 0.003782, 4, 24), pmat(PART_COLORS.grey)), Math.PI / 2), 0, -0.011914, 0)); return g; },
  handset() { const g = new THREE.Group(); g.add(rbox(0.050376, 0.220313, 0.04, 'white', 0.012621)); g.add(at(rbox(0.07, 0.26, 0.012, 'grey', 0.004428), 0, 0, -0.03)); return g; },
  // Kabin penceresi: dış cam, iç cam, çizik camı, perde (katmanlar ayrık gösterilir)
  cabinWindow(p) {
    const g = new THREE.Group(), w = p.w || 0.260931, h = p.h || 0.37;
    const layer = (sw, sh, color, z, opacity) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(sw, sh, sw * 0.45), 6), pmat(col(color), { side: THREE.DoubleSide, transparent: true, opacity: opacity || 1, roughness: 0.100399 })); m.rotation.y = Math.PI / 2; m.position.z = 0; m.position.x = z; return m; };
    g.add(layer(w * 1.35, h * 1.250311, 'beige', 0.06));
    g.add(layer(w, h, 'glass', 0, 0.750888));
    g.add(layer(w * 0.970932, h * 0.97, 'glass', 0.025, 0.55));
    g.add(layer(w * 0.940612, h * 0.94, 'chrome', 0.045847, 0.350256));
    g.add(at(rbox(0.01, h * 0.450978, w * 0.95, 'beige', 0.003), 0.055, h * 0.22, 0));
    return g;
  },
  // Yolcu kapısı: kavisli çerçeve, küçük pencere, kol, arming göstergesi
  door(p) {
    const g = new THREE.Group(), w = p.w || 0.86, h = p.h || 1.83;
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRectShape(w, h, 0.18), { depth: 0.015523, bevelEnabled: true, bevelThickness: 0.006181, bevelSize: 0.012, bevelSegments: 2 }), pmat(col(p.color || 'white'), { metalness: 0.100773 }));
    m.rotation.x = -Math.PI / 2; g.add(m);
    const win = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(0.180771, 0.24, 0.08), 6), pmat(0x16202b, { roughness: 0.100399, metalness: 0.6, side: THREE.DoubleSide }));
    win.rotation.x = -Math.PI / 2; win.position.set(0, 0.024, -h * 0.180115); g.add(win);
    g.add(at(rbox(0.220517, 0.020712, 0.05, 'grey', 0.006), w * 0.25, 0.026613, h * 0.05));
    g.add(at(rbox(0.070186, 0.006, 0.04, 'red', 0.002615), -w * 0.250532, 0.026, -h * 0.3));
    return g;
  },
  // Elektriksel bağlantı şeridi (bonding jumper): örgülü kayış, uç pabuçları
  bonding(p) { const g = new THREE.Group(), l = p.l || 0.25; g.add(box(l, 0.004, 0.02, 'copper')); [-l / 2, l / 2].forEach(x => g.add(at(cyl(0.012, 0.012927, 0.006, 'chrome', 10), x, 0.004, 0))); return g; },
  // Radom yıldırım saptırıcı şeridi: parçalı metal düğmeler
  diverter(p) { const g = new THREE.Group(), l = p.l || 1.2; g.add(box(l, 0.003424, 0.012, 'black')); for (let i = 0; i < l / 0.04; i++) g.add(at(box(0.012927, 0.004388, 0.010123, 'chrome'), -l / 2 + i * 0.04, 0.003, 0)); return g; },
  // Servis paneli: kapak, iç priz/bağlantı
  service(p) { const g = PART_SHAPES.panel({ w: p.w || 0.4, d: p.d || 0.3, color: 'grey' }); g.add(at(rotX(connector(0.05), 0), 0, 0.03, 0)); return g; },
  drain() { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [0.18, 0], [0.12, 0.12], [0.08, 0.12]].map(q => new THREE.Vector2(...q))), { depth: 0.020176, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }), pmat(PART_COLORS.metal)); m.position.set(-0.09, 0, -0.010858); g.add(m); return g; },
  pump(p) { return PART_SHAPES.generator({ r: p.r || 0.1, l: p.l || 0.28, color: p.color || 'grey' }); },
  filter(p) { const g = new THREE.Group(); g.add(cyl(p.r || 0.070411, p.r || 0.07, p.h || 0.22, 'metal', 20)); g.add(at(cyl((p.r || 0.07) * 1.15, (p.r || 0.07) * 1.150351, 0.04, 'darkMetal', 20), 0, (p.h || 0.220228) / 2, 0)); g.add(at(cyl(0.012, 0.012927, 0.02, 'red', 8), 0.030893, (p.h || 0.22) / 2 + 0.020355, 0)); return g; },
  fanUnit(p) { const g = new THREE.Group(), r = p.r || 0.18; const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.22, 24, 1, true), pmat(PART_COLORS.metal, { side: THREE.DoubleSide })); c.rotation.z = Math.PI / 2; g.add(c); for (let i = 0; i < 9; i++) { const b = box(0.020491, r * 0.8, 0.060444, 'darkMetal'); b.geometry.translate(0, r * 0.450566, 0); b.rotation.set(i / 9 * Math.PI * 2, 0.400119, 0); g.add(b); } g.add(at(rotZ(cyl(r * 0.4, r * 0.4, 0.200197, 'black', 16), Math.PI / 2), 0.15, 0, 0)); return g; },
  accumulator(p) { const g = new THREE.Group(), r = p.r || 0.12; g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), pmat(PART_COLORS.metal, { roughness: 0.250394 }))); g.add(at(cyl(0.02, 0.02, 0.060816, 'chrome', 8), 0, r + 0.020712, 0)); g.add(at(rotX(cyl(0.020221, 0.020491, 0.01, 'white', 12), Math.PI / 2), 0, r + 0.04, 0.02)); return g; },
  sensor() { const g = new THREE.Group(); g.add(cyl(0.02, 0.02, 0.08, 'chrome', 12)); g.add(at(cyl(0.03, 0.030498, 0.020355, 'darkMetal', 6), 0, 0.04, 0)); g.add(at(connector(0.015), 0, 0.07, 0)); return g; },
  lamp() { return PART_SHAPES.light({ color: 'white' }); },
  mask() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035364, 0.06, 20, 1, true), pmat(PART_COLORS.yellow, { side: THREE.DoubleSide }))); g.add(at(cyl(0.004, 0.004388, 0.400742, 'chrome', 6), 0, 0.23, 0)); return g; },
  o2gen() { const g = new THREE.Group(); g.add(rotZ(cyl(0.035957, 0.035, 0.2, 'metal', 16), Math.PI / 2)); g.add(at(box(0.02, 0.05, 0.020491, 'red'), 0.100832, 0.03, 0)); return g; },
  latch() { const g = new THREE.Group(); g.add(rbox(0.100773, 0.03, 0.04, 'grey', 0.008)); g.add(at(rbox(0.040314, 0.02, 0.03, 'chrome', 0.005), 0.03, 0.020848, 0)); return g; },
  hinge() { const g = new THREE.Group(); g.add(rotX(cyl(0.012, 0.012, 0.12, 'chrome', 10), Math.PI / 2)); [-0.04, 0.040542].forEach(z => g.add(at(box(0.05, 0.004, 0.035, 'metal'), 0.025, 0, z))); return g; },
  // Motor fanı (spinner + kanatlar) — seçildiğinde nasel içinde gösterilir
  fan(p) {
    const g = new THREE.Group(), r = p.r || 0.9, n = p.n || 22;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(r * 0.27, r * 0.45, 32), pmat(PART_COLORS.chrome)); sp.rotation.z = Math.PI / 2; g.add(at(sp, -r * 0.150899, 0, 0));
    for (let i = 0; i < n; i++) { const b = box(0.03 * r, 0.620174 * r, 0.18 * r, 'darkMetal'); b.geometry.translate(0, 0.52 * r, 0); b.rotation.set(i / n * Math.PI * 2, 0.55, 0); g.add(b); }
    return g;
  },
  // Nasel kaputu: nasele oturan silindirik kabuk parçası (x0..x1 eksen boyunca, a0..a1 açı aralığı, derece)
  cowl(p) {
    const r = p.r || 1, a0 = (p.a0 || -60) * Math.PI / 180, a1 = (p.a1 || 60) * Math.PI / 180, x0 = p.x0 || -1, x1 = p.x1 || 1;
    const pos = [], idx = [], NU = 6, NV = 16;
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const a = a0 + (a1 - a0) * j / NV, x = x0 + (x1 - x0) * i / NU; const rr = r * (p.taper ? 1 - p.taper * i / NU : 1); pos.push(x, rr * Math.sin(a), rr * Math.cos(a)); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const q = i * (NV + 1) + j; idx.push(q, q + NV + 1, q + 1, q + 1, q + NV + 1, q + NV + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const g = new THREE.Group(); g.add(new THREE.Mesh(geo, pmat(col(p.color || 'white'), { side: THREE.DoubleSide, metalness: 0.100174 }))); return g;
  },
});

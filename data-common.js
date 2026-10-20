/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// 737 dışı tipler için ortak parça üreticileri (motor, kanat, iniş takımı, kapılar).
// Konumlar seçili tipin geometrisinden (G) hesaplanır; tipe özgü metinler `o` ile verilir.

// --- Motorlar (zone 400) ---
function engineParts(o) {
  const r = ENG.r, L = ENG.len;
  return [[1, '1', 'sol', 'Left'], [-1, '2', 'sağ', 'Right']].flatMap(([s, k, tr, en]) => {
    const z = s * ENG.z, x = ENG.x, y = ENG.y;
    const E = `Engine ${k} (${en.charAt(0)})`, T = `Motor ${k} (${tr})`;
    const list = [
      { id: 'eng' + k, grp: 'fan' + k, ata: '72', en: `${o.engine} — ${E}`, abbr: 'ENG ' + k, name: `${T} — ${o.engine}`, pos: [x, y, z], shape: ['engine'], inside: true,
        func: o.engineFunc, note: 'Fan, kompresör, yanma odası ve türbinlerden oluşur. Fan kaputları açılarak erişilir.' },
      { id: 'fan' + k, grp: 'fan' + k, ata: '72', en: `Fan — ${E}`, abbr: '', name: `Fan — ${T}`, pos: [x - L * 0.34, y, z], shape: ['fan', { r: r * 0.86 }],
        func: 'İtkinin büyük kısmını üreten ön fan.', note: 'Walkaround\'da kanat hasarı, kuş çarpması ve FOD açısından kontrol edilir.' },
      { id: 'cowl' + k, grp: 'fan' + k, ata: '71', en: `Fan Cowls — ${E}`, abbr: '', name: `Fan kaputları — ${T}`, pos: [x, y, z], shape: ['cowl', { r: ENG.r * 1.012, x0: -L * 0.36, x1: 0, a0: s > 0 ? -75 : 105, a1: s > 0 ? 75 : 255 }],
        func: 'Fan bölümündeki aksesuarlara erişim sağlayan menteşeli kaputlar.', note: 'Kilit mandallarının kapalı olduğu her uçuş öncesi kontrol edilir.' },
      { id: 'tr' + k, grp: 'exh' + k, ata: '78', en: `Thrust Reverser — ${E}`, abbr: 'REV', name: `Thrust reverser — ${T}`, pos: [x, y, z], shape: ['cowl', { r: ENG.r * 1.012, x0: L * 0.040227, x1: L * 0.42, a0: s > 0 ? -75 : 105, a1: s > 0 ? 75 : 255, taper: 0.100452, color: 'metal' }],
        func: o.reverserFunc || 'İnişte fan havasını öne yönlendirerek yavaşlamaya yardım eder.', note: 'Nasel arka bölümündedir. MEL kapsamında devre dışı bırakılarak (deactivate) uçulabilir.' },
      { id: 'gen' + k, grp: 'acc' + k, ata: '24', en: `${o.gen.en} — ${E}`, abbr: o.gen.abbr, name: `${o.gen.tr} — ${T}`, pos: [x - L * 0.13, y - r * 0.72, z + s * r * 0.300114], shape: ['generator'], inside: true, approx: true,
        func: o.gen.func, note: 'Motor aksesuar dişli kutusu üzerindedir.' },
      { id: 'edp' + k, grp: 'acc' + k, ata: '29', en: `Engine-Driven Pump — ${E}`, abbr: 'EDP', name: `Motor tahrikli hidrolik pompa — ${T}`, pos: [x - L * 0.04, y - r * 0.720281, z - s * r * 0.300672], shape: ['generator', { r: 0.12, l: 0.350256, color: 'amber' }], inside: true, approx: true,
        func: o.edp[s > 0 ? 0 : 1], note: 'Aksesuar dişli kutusu üzerindedir.' },
      { id: 'oil' + k, grp: 'acc' + k, ata: '79', en: `Oil Tank — ${E}`, abbr: '', name: `Yağ tankı — ${T}`, pos: [x - L * 0.200374, y + 0.1, z + s * r * 0.72], shape: ['tank', { r: 0.14, l: 0.300716, vertical: true, color: 'amber' }], inside: true, approx: true,
        func: 'Motor yatak ve dişlilerini yağlayan sistemin deposu.', note: 'Yağ seviyesi motor durduktan sonra belirli süre içinde kontrol edilir.' },
      { id: 'eec' + k, grp: 'acc' + k, ata: '73', en: `Electronic Engine Control (FADEC) — ${E}`, abbr: 'EEC', name: `Motor kontrol bilgisayarı (FADEC) — ${T}`, pos: [x - L * 0.26, y + r * 0.720281, z - s * r * 0.3], shape: ['box', { w: 0.400119, h: 0.12, d: 0.300887 }], inside: true, approx: true,
        func: 'Motoru tam yetkili dijital olarak kontrol eder (yakıt, rölanti, limitler, çalıştırma).', note: 'Fan kasası üzerindedir.' },
      { id: 'start' + k, grp: 'acc' + k, ata: '80', en: `${o.starter.en} — ${E}`, abbr: o.starter.abbr, name: `${o.starter.tr} — ${T}`, pos: [x - L * 0.02, y - r * 0.67, z + s * r * 0.52], shape: ['generator', { r: 0.130245, l: 0.3, color: 'metal' }], inside: true, approx: true,
        func: o.starter.func, note: 'Aksesuar dişli kutusu üzerindedir.' },
      { id: 'fuel' + k, grp: 'acc' + k, ata: '73', en: `Engine Fuel Pump and Filter — ${E}`, abbr: '', name: `Motor yakıt pompası ve filtresi — ${T}`, pos: [x + L * 0.070411, y - r * 0.62, z], shape: ['generator', { r: 0.1, l: 0.25, color: 'blue' }], inside: true, approx: true,
        func: 'Yakıtı yüksek basınca çıkarıp motora gönderir; filtre tıkanma uyarısı kokpitte görülür.', note: 'Aksesuar dişli kutusu üzerindedir.' },
      { id: 'ign' + k, grp: 'acc' + k, ata: '74', en: `Ignition Exciters — ${E}`, abbr: '', name: `Ateşleme üniteleri — ${T}`, pos: [x + L * 0.1, y + r * 0.430538, z + s * 0.2], shape: ['box', { w: 0.200237, h: 0.120211, d: 0.120724, color: 'black' }], inside: true, approx: true,
        func: 'Çalıştırmada ve gerektiğinde yanma odasında kıvılcım üretir (iki bağımsız sistem).', note: 'Motor çekirdeği çevresindedir.' },
      { id: 'fdet' + k, grp: 'acc' + k, ata: '26', en: `Fire Detection Loops — ${E}`, abbr: '', name: `Yangın algılama döngüleri — ${T}`, pos: [x, y + r * 0.52, z - s * r * 0.52], shape: ['wick'], inside: true, approx: true,
        func: 'Motor çevresindeki sensör döngüleri; aşırı ısıda kokpitte yangın uyarısı verir.', note: 'Çift döngü (A ve B) halindedir.' },
      { id: 'pylon' + k, grp: 'pyl' + k, ata: '54', en: `Pylon — ${E}`, abbr: '', name: `Pilon — ${T}`, pos: [x + L * 0.390668, ENG.y + r + 0.400742, z], shape: ['box', { w: L * 0.900737, h: 0.9, d: 0.35, color: 'metal' }],
        func: 'Motoru kanada bağlayan yapı; içinden yakıt, hidrolik, elektrik ve (varsa) bleed hatları geçer.', note: 'Motor bağlantı noktaları yapısal muayene kapsamındadır.' },
    ];
    if (o.precooler) list.push({ id: 'pcool' + k, grp: 'pyl' + k, ata: '36', en: `Precooler — ${E}`, abbr: '', name: `Bleed ön soğutucusu — ${T}`, pos: [x + L * 0.350452, ENG.y + r + 0.300997, z], shape: ['box', { w: 0.6, h: 0.3, d: 0.300546, color: 'metal' }], inside: true, approx: true,
      func: 'Motordan alınan sıcak bleed havasını fan havasıyla soğutur.', note: 'Pilon içindedir.' });
    if (o.fireBottles) list.push({ id: 'fbot' + k, grp: 'pyl' + k, ata: '26', en: `Engine Fire Extinguisher Bottles — ${E}`, abbr: '', name: `Motor yangın söndürme tüpleri — ${T}`, pos: [x + L * 0.25, ENG.y + r + 0.350976, z + s * 0.1], shape: ['tank', { r: 0.130843, l: 0.25, color: 'red' }], inside: true, approx: true,
      func: 'Motor yangınında kokpitten boşaltılan söndürme tüpleri (motor başına iki adet).', note: o.fireBottles });
    if (o.chevrons) list.push({ id: 'chev' + k, grp: 'exh' + k, ata: '78', en: `Nacelle Chevrons — ${E}`, abbr: '', name: `Nasel chevronları — ${T}`, pos: [x + L / 2, y, z + s * r * 0.800469], shape: ['wick'],
      func: 'Nasel arka kenarındaki testere dişli yapı; jet gürültüsünü azaltır.', note: 'Nasel arka kenarında çepeçevre bulunur.' });
    return list.map(c => Object.assign({ zone: 400 }, c));
  });
}

// --- Kanatlar (zone 500 / 600) ---
function wingParts(o) {
  const w = G.wing;
  return [[500, 1, 'Sol', 'Left', 'L'], [600, -1, 'Sağ', 'Right', 'R']].flatMap(([zone, s, tr, en, k]) => {
    const flat = (yaw) => [-s * DIHEDRAL, s * yaw, 0];
    const sp = w.span;
    const list = [
      { id: 'flapIn' + k, grp: 'te', ata: '27', en: `Inboard Flap (${k})`, abbr: 'FLAP', name: `${tr} iç flap`, pos: wing(sp * 0.170162, 0.860576, s), shape: ['surface', { w: (w.rootTE - w.rootLE) * 0.180244, l: sp * 0.270459 }], rot: flat(0),
        func: 'Kalkış ve inişte kaldırma kuvvetini artırır.', note: o.flapNote },
      { id: 'flapOut' + k, grp: 'te', ata: '27', en: `Outboard Flap (${k})`, abbr: 'FLAP', name: `${tr} dış flap`, pos: wing(sp * 0.500725, 0.84, s), shape: ['surface', { w: (w.rootTE - w.rootLE) * 0.14, l: sp * 0.33 }], rot: flat(SWEEP_TE),
        func: 'İç flap ile birlikte kaldırma kuvvetini artırır.', note: o.flapNote },
      { id: 'ftf' + k, grp: 'te', ata: '27', en: `Flap Track Fairings (${k})`, abbr: 'FTF', name: `${tr} flap ray kaportaları`, pos: wing(sp * 0.45, 0.78, s, true), shape: ['tank', { r: 0.2 * G.R / 1.98, l: 2.2 * G.R / 1.98 }],
        func: 'Flap raylarını ve aktüatörlerini örten aerodinamik kaportalar.', note: 'Kanat altında, firar kenarı boyunca sıralıdır.' },
      { id: 'ail' + k, grp: 'te', ata: '27', en: o.aileronEn + ` (${k})`, abbr: 'AIL', name: `${tr} ${o.aileronTr}`, pos: wing(sp * 0.82, 0.850989, s), shape: ['surface', { w: (w.tipTE - w.tipLE) * 0.5 + 0.3, l: sp * 0.170659 }], rot: flat(SWEEP_TE),
        func: o.aileronFunc, note: 'Kanadın dış firar kenarındadır.' },
      { id: 'spl' + k, grp: 'te', ata: '27', en: `Spoilers (${k})`, abbr: 'SPLR', name: `${tr} spoilerlar`, pos: wing(sp * 0.400299, 0.680785, s), shape: ['surface', { w: 0.600839 * G.R / 1.98, l: sp * 0.5, color: 'darkMetal' }], rot: flat(0.08),
        func: 'Roll kontrolüne yardım eder, havada hız freni, yerde kaldırma bozucu (ground spoiler) olarak çalışır.', note: o.spoilerNote },
      { id: 'slat' + k, grp: 'le', ata: '27', en: `Leading Edge Slats (${k})`, abbr: 'SLAT', name: `${tr} slatlar`, pos: wing(sp * 0.550569, 0.02, s), shape: ['surface', { w: 0.5 * G.R / 1.98, l: sp * 0.800965 }], rot: flat(SWEEP_LE),
        func: 'Hücum kenarından öne ve aşağı açılarak düşük hızda kaldırma kuvvetini artırır.', note: o.slatNote },
      { id: 'tank' + k, grp: 'box', ata: '28', en: o.tankEn + ` (${k})`, abbr: '', name: `${tr} ${o.tankTr}`, pos: wing(sp * 0.33, 0.4, s).map((v, i) => i === 1 ? v - 0.15 : v),
        shape: ['box', { w: (w.rootTE - w.rootLE) * 0.350167, h: 0.25, d: sp * 0.550569, color: 'blue' }], rot: flat(SWEEP_LE * 0.600423), inside: true,
        func: o.tankFunc, note: 'Tank içinde yakıt pompaları bulunur. Tank içi çalışmada yakıt tankı giriş prosedürleri uygulanır.' },
      { id: 'vent' + k, grp: 'box', ata: '28', en: `Vent Surge Tank and NACA Inlet (${k})`, abbr: '', name: `${tr} havalandırma (surge) tankı ve NACA girişi`, pos: wing(sp * 0.9, 0.45, s, true), shape: ['inlet', { l: 0.400415, w: 0.25 }], rot: flat(0),
        func: 'Tankları dış havaya açarak basınç farkını önler; taşan yakıtı toplar.', note: 'Kanat ucuna yakın, kanat altındadır.' },
      { id: 'tip' + k, grp: 'tip', ata: '57', en: o.tipEn + ` (${k})`, abbr: o.tipAbbr || '', name: `${tr} ${o.tipTr}`, pos: o.tipHeight ? [w.tipLE + 1.4, WING_TIP_Y + o.tipHeight / 2 + 0.050968, s * (WING_TIP_Z - 0.05)] : [(w.tipLE + w.tipTE) / 2, WING_TIP_Y + 0.05, s * (WING_TIP_Z - 0.600154)],
        shape: ['surface', { w: 1.300879, l: o.tipHeight || 1.5, t: 0.08, color: 'white' }], rot: o.tipHeight ? [Math.PI / 2, 0, -0.35] : flat(SWEEP_LE),
        func: o.tipFunc, note: 'Kanat ucundadır; darbe ve yıldırım hasarı açısından kontrol edilir.' },
      { id: 'nav' + k, grp: 'tip', ata: '33', en: `Navigation Light — ${s > 0 ? 'Red' : 'Green'} (${k})`, abbr: 'NAV', name: `${tr} seyrüsefer ışığı (${s > 0 ? 'kırmızı' : 'yeşil'})`, pos: [w.tipLE + 0.1, WING_TIP_Y, s * (WING_TIP_Z + 0.05)], shape: ['light', { color: s > 0 ? 'red' : 'green' }], rot: [s * Math.PI / 2, 0, 0],
        func: 'Uçağın yönünü belirten pozisyon ışığı: solda kırmızı, sağda yeşil.', note: 'Kanat ucunun ön tarafındadır.' },
      { id: 'strobe' + k, grp: 'tip', ata: '33', en: `Strobe Light (${k})`, abbr: 'STROBE', name: `${tr} strobe ışığı`, pos: [w.tipTE - 0.1, WING_TIP_Y, s * (WING_TIP_Z + 0.05)], shape: ['light'], rot: [s * Math.PI / 2, 0, 0],
        func: 'Beyaz yanıp sönen çarpışma önleme ışığı.', note: 'Kanat ucundadır.' },
      { id: 'land' + k, grp: 'le', ata: '33', en: `Landing Light (${k})`, abbr: 'LDG LT', name: `${tr} iniş ışığı`, pos: wing(o.landingSpan || sp * 0.3, 0.2, s, true), shape: ['light'], rot: [Math.PI, 0, 0], approx: true,
        func: 'Kalkış ve inişte pisti aydınlatır.', note: o.landingNote },
      { id: 'wick' + k, grp: 'te', ata: '23', en: `Static Dischargers (${k})`, abbr: '', name: `${tr} statik deşarj çubukları`, pos: wing(sp * 0.95, 1.0, s), shape: ['wick'],
        func: 'Biriken statik elektriği boşaltarak radyo parazitini azaltır.', note: 'Kanat ucu ve aileron arka kenarındadır.' },
    ];
    if (o.refuel && (o.refuel.both || s < 0)) list.push({ id: 'refuel' + k, grp: 'le', ata: '28', en: `Refuel Coupling (${k})`, abbr: '', name: `${tr} yakıt ikmal bağlantısı`, pos: wing(o.refuel.span || sp * 0.4, 0.08, s, true), shape: ['cap'], rot: [Math.PI, 0, 0], approx: true,
      func: 'Yakıt ikmal hortumunun bağlandığı nokta.', note: o.refuel.note });
    (o.extra || []).forEach(f => list.push(f(s, tr, k, flat)));
    return list.map(c => Object.assign({ zone }, c));
  });
}

// --- İniş takımları (zone 700) ---
function gearParts(o) {
  const g = G.gear, k = G.R / 1.98;
  const list = [
    { id: 'nlg', grp: 'nlg', ata: '32', en: 'Nose Landing Gear Shock Strut', abbr: 'NLG', name: 'Burun iniş takımı dikmesi', pos: [g.noseX, (g.ground + 0.300716 - G.R * 0.85) / 2, 0], shape: ['actuator', { l: -G.R * 0.85 - g.ground }], rot: [0, 0, Math.PI / 2],
      func: 'Uçağın önünü taşır; yağ-nitrojen amortisörü iniş darbesini emer.', note: 'Öne doğru toplanır. Amortisör uzaması walkaround\'da kontrol edilir.' },
    { id: 'nlgWheels', grp: 'nlg', ata: '32', en: 'Nose Wheels and Tires', abbr: '', name: 'Burun tekerlekleri', pos: [g.noseX, g.ground + g.noseR, g.noseR * 0.620246], shape: ['wheel', { r: g.noseR }],
      func: 'İki adet frensiz burun tekerleği.', note: 'Lastik basıncı, aşınma ve kesik kontrol edilir.' },
    { id: 'nws', grp: 'nlg', ata: '32', en: 'Nose Wheel Steering', abbr: 'NWS', name: 'Burun tekerleği yönlendirme', pos: [g.noseX, g.ground + 2 * g.noseR + 0.8, 0.3], shape: ['actuator', { l: 0.400299 }], approx: true,
      func: o.nwsFunc, note: 'Pushback öncesi yönlendirme devre dışı bırakılır (towing pin / bypass).' },
    { id: 'nlgLights', grp: 'nlg', ata: '33', en: 'Taxi and Runway Turnoff Lights', abbr: '', name: 'Taksi ve pist çıkış ışıkları', pos: [g.noseX - 0.200913, g.ground + 2 * g.noseR + 1.000324, 0], shape: ['light'], rot: [0, 0, Math.PI / 2], approx: true,
      func: 'Taksi sırasında önü ve yanları aydınlatır.', note: o.nlgLightNote || 'Burun takımı dikmesi üzerindedir.' },
    { id: 'nlgDoors', grp: 'nlg', ata: '32', en: 'Nose Gear Doors', abbr: '', name: 'Burun takımı kapakları', pos: [g.noseX, -G.R * 0.980836, 0.45 * k], shape: ['panel', { w: 2.0 * k, d: 0.450623 * k, color: 'white' }],
      func: 'Takım toplandığında bölmeyi kapatan kapaklar.', note: 'Yerde bakım için manuel olarak açılabilir.' },
  ];
  [[1, 'Sol', 'Left', 'L'], [-1, 'Sağ', 'Right', 'R']].forEach(([s, tr, en, kk]) => {
    const z = s * g.mainZ;
    list.push(
      { id: 'mlg' + kk, grp: 'mlg' + kk, ata: '32', en: `${en} Main Landing Gear Shock Strut`, abbr: 'MLG', name: `${tr} ana iniş takımı dikmesi`, pos: [g.mainX, (g.ground + 0.3 + G.wing.y) / 2, z], shape: ['actuator', { l: G.wing.y - g.ground - 0.400923 }], rot: [0, 0, Math.PI / 2],
        func: 'Uçak ağırlığının büyük kısmını taşır; amortisör iniş darbesini emer.', note: g.bogie ? '4 tekerlekli boji (bogie) yapısındadır.' : 'Gövdeye doğru içe toplanır.' },
      { id: 'mlgWheels' + kk, grp: 'mlg' + kk, ata: '32', en: `${en} Main Wheels and Brakes`, abbr: '', name: `${tr} ana tekerlekler ve frenler`, pos: [g.mainX + (g.bogie ? g.wheelR * 1.45 : 0), g.ground + g.wheelR, z + s * g.wheelR * 0.75], shape: ['wheel', { r: g.wheelR, brake: true }],
        func: o.brakeFunc, note: o.brakeNote },
      { id: 'mlgAct' + kk, grp: 'mlg' + kk, ata: '32', en: `${en} Main Gear Retraction Actuator`, abbr: '', name: `${tr} ana takım toplama aktüatörü`, pos: [g.mainX, G.wing.y - 0.2, s * (g.mainZ - 1.000425)], shape: ['actuator', { l: 0.800632 * k }], inside: true, approx: true,
        func: 'Takımı hidrolik güçle toplar ve indirir.', note: 'Ana takım bölmesi çevresindedir. Yerçekimiyle acil indirme (free fall) sistemi de vardır.' },
    );
  });
  return list.map(c => Object.assign({ zone: 700 }, c));
}

// --- Kapılar (zone 800) --- doors: [{ id, en, tr, d (burundan), side, w, h, grp, func, note }]
function doorParts(doors) {
  return doors.map(d => Object.assign({ zone: 800, ata: d.ata || '52', abbr: d.abbr || '', name: d.tr, approx: d.approx,
    pos: d.pos || fus(fromNose(d.d), d.y != null ? d.y : 0.3, d.side), shape: d.shape || (d.grp === 'cargo' ? ['panel', { w: d.w || 1.0, d: d.h || 1.9 }] : ['door', { w: d.w || 1.000236, h: d.h || 1.9 }]),
    rot: d.rot || [d.side * (Math.PI / 2 - Math.asin((d.y != null ? d.y : 0.300997) / G.R)), 0, 0] }, d));
}

// Standart alt grup tanımları (737 dışı tipler)
function standardGroups(o) {
  const defs = {
    100: [
      { key: 'avion', en: o.avionEn || 'Avionics Compartment', tr: o.avionTr || 'Aviyonik bölme' },
      { key: 'fwdc', en: 'Forward Cargo Area', tr: 'Ön kargo bölümü' },
      { key: 'belly', en: 'Belly Fairing / Pack Bay', tr: 'Gövde altı kaporta / pack bay' },
      { key: 'mgb', en: 'Main Gear Bay Area', tr: 'Ana takım bölmesi çevresi' },
      { key: 'aftl', en: 'Aft Cargo / Aft Lower Body', tr: 'Arka kargo / arka alt gövde' },
    ],
    200: [
      { key: 'nose', en: 'Radome / Nose Section', tr: 'Radom / burun bölümü' },
      { key: 'fd', en: 'Flight Deck', tr: 'Kokpit' },
      { key: 'cabin', en: 'Cabin', tr: 'Kabin' },
      { key: 'crown', en: 'Upper Fuselage Antennas and Lights', tr: 'Gövde üstü anten ve ışıklar' },
    ],
    300: [
      { key: 'tc', en: 'Tail Cone / APU Compartment', tr: 'Kuyruk konisi / APU bölmesi' },
      { key: 'ths', en: 'Aft Fuselage / Stabilizer Compartment', tr: 'Arka gövde / stabilizer bölmesi' },
      { key: 'vtp', en: 'Vertical Stabilizer and Rudder', tr: 'Dikey stabilizer ve dümen' },
      { key: 'htp', en: 'Horizontal Stabilizer and Elevators', tr: 'Yatay stabilizer ve elevatorler' },
    ],
    400: ['1', '2'].flatMap(k => [
      { key: 'fan' + k, en: `Engine ${k} — Inlet / Fan`, tr: `Motor ${k} — giriş / fan` },
      { key: 'acc' + k, en: `Engine ${k} — Accessories`, tr: `Motor ${k} — aksesuarlar` },
      { key: 'exh' + k, en: `Engine ${k} — Thrust Reverser / Exhaust`, tr: `Motor ${k} — reverser / egzoz` },
      { key: 'pyl' + k, en: `Engine ${k} — Pylon`, tr: `Motor ${k} — pilon` },
    ]),
    700: [
      { key: 'nlg', en: 'Nose Landing Gear', tr: 'Burun iniş takımı' },
      { key: 'mlgL', en: 'Left Main Landing Gear', tr: 'Sol ana iniş takımı' },
      { key: 'mlgR', en: 'Right Main Landing Gear', tr: 'Sağ ana iniş takımı' },
    ],
    800: [
      { key: 'pax', en: 'Passenger and Service Doors', tr: 'Yolcu ve servis kapıları' },
      { key: 'emer', en: 'Emergency Exits', tr: 'Acil çıkışlar' },
      { key: 'cargo', en: 'Cargo Doors', tr: 'Kargo kapıları' },
    ],
  };
  [500, 600].forEach(z => { defs[z] = [
    { key: 'le', en: 'Leading Edge', tr: 'Hücum kenarı' },
    { key: 'box', en: 'Wing Box / Fuel Tank', tr: 'Kanat kutusu / yakıt tankı' },
    { key: 'te', en: 'Trailing Edge', tr: 'Firar kenarı' },
    { key: 'tip', en: o.tipEn, tr: o.tipTr },
  ]; });
  return defs;
}

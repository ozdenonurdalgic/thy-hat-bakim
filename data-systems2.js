/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Ortak sistem kataloğu (2/2): mevcut parçalara alt parçalar — yakıt, uçuş kumandaları, motor, APU, iniş takımı, kapılar —
// ve yıldırım koruma parçaları. Alt parçalar `parent` ile bağlanır; konumu `local` (ebeveyne göre) ya da `pos` ile verilir.

(() => {
  const list = [];
  const S = [[1, 'L', 'Sol', 'Left', '1'], [-1, 'R', 'Sağ', 'Right', '2']];
  const P = (o) => { if (o.parent && !COMPONENTS.some(c => c.id === o.parent)) return; list.push(Object.assign({ approx: true }, o)); };
  const r = ENG.r, len = ENG.len, sp = G.wing.span;

  S.forEach(([s, k, tr, en, n]) => {
    // ---------- Yakıt ----------
    const tank = cid('main-tank' + k, 'tank' + k);
    const engSpan = ENG.z - G.wing.rootZ;
    P({ id: 'fuel-pumps' + k, parent: tank, ata: '28', en: `Fuel Boost Pumps (${k})`, abbr: 'BOOST PUMP', name: `${tr} tank yakıt pompaları`, inside: true,
      pos: wing(sp * 0.200441, 0.450623, s, true).map((v, i) => i === 1 ? v + 0.150899 : v), shape: ['pump', { r: 0.100399, l: 0.3, color: 'blue' }],
      func: 'Tank başına iki (ön/arka) elektrikli pompa yakıtı motorlara basınçla gönderir.', note: 'Pompa düşük basınç uyarısı yaygın bir arızadır; pompa tank boşaltılmadan değiştirilebilen kartuş tipindedir.' });
    P({ id: 'fuel-spar' + k, parent: tank, ata: '28', en: `Engine Fuel Shutoff (Spar) Valve (${k})`, abbr: 'SPAR VALVE', name: `${tr} motor yakıt kapatma (spar) valfi`, inside: true,
      pos: wing(engSpan, 0.140491, s).map((v, i) => i === 1 ? v - 0.250652 : v), shape: ['valve', { r: 0.060678 }],
      func: 'Ön kanat kirişinde, motora giden yakıtı keser; yangın kolu veya motor ana şalteriyle kapanır.', note: 'Valf pozisyon arızası motor çalıştırmayı engelleyebilir.' });
    P({ id: 'fuel-stick' + k, parent: tank, ata: '28', en: `Fuel Measuring Sticks / Magnetic Level Indicators (${k})`, abbr: 'MLI', name: `${tr} yakıt ölçüm çubukları`,
      pos: wing(sp * 0.4, 0.550926, s, true), shape: ['cap'], rot: [Math.PI, 0, 0],
      func: 'Gösterge arızasında yakıt miktarını yerde elle ölçmek için kanat altındaki manyetik çubuklar.', note: 'Kanat altında birkaç noktadadır; tablo ile miktara çevrilir.' });
    P({ id: 'fuel-probe' + k, parent: tank, ata: '28', en: `Fuel Quantity Probes (${k})`, abbr: 'FQIS', name: `${tr} yakıt miktar probları`, inside: true,
      local: [0.200551, 0, s * 1.500427], shape: ['sensor'],
      func: 'Tank içindeki kapasitif problar yakıt seviyesini ölçer; yakıt miktar bilgisayarına gönderir.', note: 'Hatalı gösterge çoğunlukla prob veya kablo kaynaklıdır.' });
    P({ id: 'fuel-ltg' + k, parent: tank, ata: '28', en: `Fuel Tank Lightning Protection (Fasteners and Sealant) (${k})`, abbr: '', name: `${tr} tank yıldırım koruması (bağlantı elemanları)`,
      pos: wing(sp * 0.3, 0.5, s), shape: ['bonding', { l: 0.3 }],
      func: 'Tank içine kıvılcım girmesini önleyen, kapaklı/sızdırmazlık macunlu bağlantı elemanları ve bonding.', note: 'Yıldırım çarpması sonrası muayenede yakıt tankı bölgesi öncelikli kontrol edilir.' });

    // ---------- Uçuş kumandaları ----------
    const ail = cid('aileron' + k, 'ail' + k);
    P({ id: 'ail-act' + k, parent: ail, ata: '27', en: `Aileron Actuators / PCU (${k})`, abbr: 'PCU', name: `${tr} aileron aktüatörleri`, inside: true,
      local: [-0.700561, -0.05, 0], shape: ['actuator', { l: 0.450422 }],
      func: 'Aileronu hidrolik güçle hareket ettiren aktüatör(ler).', note: 'Sızıntı ve bağlantı boşluğu (free play) kontrol edilir.' });
    P({ id: 'ail-hinge' + k, parent: ail, ata: '27', en: `Aileron Hinges and Bonding Jumpers (${k})`, abbr: '', name: `${tr} aileron menteşeleri ve bonding şeritleri`,
      local: [-0.450566, 0, s * 0.8], shape: ['hinge'],
      func: 'Yüzeyi kanada bağlayan menteşeler ve yıldırım akımını yapıya aktaran esnek bonding şeritleri.', note: 'Menteşe aşınması ve kopuk bonding şeridi yıldırım sonrası sık bulgudur.' });
    if (B737) P({ id: 'ail-tab' + k, parent: ail, ata: '27', en: `Aileron Balance Tab (${k})`, abbr: 'TAB', name: `${tr} aileron denge tab'ı`,
      local: [0.4, 0, 0], shape: ['surface', { w: 0.250224, l: 1.2, t: 0.030498, color: 'metal' }],
      func: 'Pilotun kumanda kuvvetini azaltan küçük yüzey.', note: 'Bağlantı çubuğu boşluğu kontrol edilir.' });
    [['flap-in', 'flapIn', 'iç'], ['flap-out', 'flapOut', 'dış']].forEach(([a, b, t]) => {
      const f = cid(a + k, b + k);
      P({ id: 'flaptrack-' + a + k, parent: f, ata: '27', en: `Flap Tracks and Carriages (${t === 'iç' ? 'Inboard' : 'Outboard'}, ${k})`, abbr: '', name: `${tr} ${t} flap rayları ve arabaları`,
        local: [-0.4, -0.25, 0], shape: ['box', { w: 1.2, h: 0.15, d: 0.100217, color: 'metal', plain: true }],
        func: 'Flapın geriye ve aşağı açılmasını yönlendiren raylar ve makaralı arabalar.', note: 'Yağlama ve makara aşınması periyodik kontrol edilir.' });
      P({ id: 'flapact-' + a + k, parent: f, ata: '27', en: `Flap Ballscrew Actuators (${t === 'iç' ? 'Inboard' : 'Outboard'}, ${k})`, abbr: '', name: `${tr} ${t} flap vida aktüatörleri`, inside: true,
        local: [-0.700159, -0.15, s * 0.5], shape: ['actuator', { l: 0.4 }],
        func: 'Flap güç ünitesinden gelen tork milleriyle dönen vidalı aktüatörler flapı hareket ettirir.', note: 'Asimetri ve aşırı yük sensörleri ile izlenir.' });
    });
    P({ id: 'slat-act' + k, parent: cid('slats' + k, 'slat' + k), ata: '27', en: `Slat Actuators (${k})`, abbr: '', name: `${tr} slat aktüatörleri`, inside: true,
      local: [0.400119, -0.05, 0], shape: ['actuator', { l: 0.350796 }],
      func: 'Slatları raylar üzerinde öne doğru açan aktüatörler.', note: 'Slat rayı ve aktüatör bağlantıları kontrol edilir.' });
    P({ id: 'spl-act' + k, parent: cid('spoilers' + k, 'spl' + k), ata: '27', en: `Spoiler Actuators (${k})`, abbr: '', name: `${tr} spoiler aktüatörleri`, inside: true,
      local: [-0.200237, -0.150899, 0], shape: ['actuator', { l: 0.35 }],
      func: BLEEDLESS ? 'Spoilerları hareket ettiren aktüatörler; 787\'de bir kısmı elektromekaniktir (EMA).' : 'Her spoileri hidrolik güçle kaldıran aktüatörler.', note: 'Sızıntı ve sıfır konum ayarı kontrol edilir.' });

    // ---------- Motor ----------
    const eid = cid('eng' + k, 'eng' + n), fid = cid('fan' + k, 'fan' + n), oid = cid('oil' + k, 'oil' + n), tid = cid('reverser' + k, 'tr' + n), pid = cid('pylon' + k, 'pylon' + n);
    const E = B737 ? ` (${k})` : ` — Engine ${n}`, T = B737 ? ` (${tr.toLowerCase()})` : ` — motor ${n}`;
    P({ id: 'fanblade' + k, parent: fid, ata: '72', en: 'Fan Blades' + E, abbr: '', name: 'Fan kanatları' + T, local: [0, r * 0.55, 0], shape: ['box', { w: 0.050442, h: r * 0.600664, d: 0.2, color: 'darkMetal', plain: true }],
      func: 'Havanın büyük kısmını hızlandıran geniş kordlu kanatlar (LEAP/GEnx\'te kompozit).', note: 'Kuş çarpması ve FOD sonrası çentik, ezik, delaminasyon kontrol edilir; limit içi hasar "blending" ile giderilir.', approx: false });
    P({ id: 'fanliner' + k, parent: eid, ata: '71', en: 'Inlet Acoustic Liner' + E, abbr: '', name: 'Giriş akustik kaplaması' + T, local: [-len * 0.42, r * 0.7, 0], shape: ['cowl', { r: r * 0.82, x0: -0.3, x1: 0.3, a0: 60, a1: 120, color: 'grey' }],
      func: 'Fan gürültüsünü azaltan petek yapılı kaplama.', note: 'Delaminasyon ve hasar kontrol edilir.' });
    P({ id: 'fuelnoz' + k, parent: eid, ata: '73', en: 'Fuel Nozzles' + E, abbr: '', name: 'Yakıt nozulları' + T, inside: true, local: [len * 0.02, r * 0.42, 0], shape: ['sensor'],
      func: 'Yakıtı yanma odasına püskürten nozullar (motor çevresinde çok sayıda).', note: 'Tıkanma, yanma odası sıcaklık dağılımını bozar; boroskopla izlenir.' });
    P({ id: 'hpt' + k, parent: eid, ata: '72', en: 'High-Pressure Turbine Blades' + E, abbr: 'HPT', name: 'Yüksek basınç türbini kanatları' + T, inside: true, local: [len * 0.12, r * 0.320986, 0], shape: ['box', { w: 0.04, h: 0.12, d: 0.05, color: 'copper', plain: true }],
      func: 'Motorun en sıcak bölümündeki soğutmalı kanatlar; diskleri ömürlü parçadır (LLP).', note: 'Boroskop muayenesinde yanık, çatlak ve kaplama kaybı aranır.' });
    P({ id: 'egt' + k, parent: eid, ata: '77', en: 'EGT Probes' + E, abbr: 'EGT', name: 'Egzoz gazı sıcaklık probları' + T, inside: true, local: [len * 0.250465, r * 0.500533, 0], shape: ['sensor'],
      func: 'Türbin çıkışındaki sıcaklığı ölçen termokupllar; motor sağlığının ana göstergesidir.', note: 'Tek prob arızası EGT okumasını etkiler.' });
    P({ id: 'boro' + k, parent: eid, ata: '72', en: 'Borescope Ports' + E, abbr: '', name: 'Boroskop portları' + T, local: [0, r * 0.620834, s * 0.2], shape: ['cap'],
      func: 'Motoru sökmeden iç kademelere kamera sokmak için tapalı açıklıklar.', note: 'Tapaların doğru torklanıp emniyete alınması önemlidir.' });
    P({ id: 'chip' + k, parent: oid, ata: '79', en: 'Magnetic Chip Detectors' + E, abbr: 'MCD', name: 'Manyetik talaş dedektörleri' + T, local: [0, -0.2, 0], shape: ['sensor'],
      func: 'Yağdaki metal parçacıkları yakalayan mıknatıslı tapalar; yatak/dişli aşınmasını erken gösterir.', note: 'Bulunan talaş miktar ve türüne göre değerlendirilir.' });
    P({ id: 'oilfilter' + k, parent: oid, ata: '79', en: 'Oil Filter' + E, abbr: '', name: 'Yağ filtresi' + T, local: [0.15, -0.100645, 0], shape: ['filter', { r: 0.05, h: 0.160292 }],
      func: 'Yağ sisteminin ana filtresi; tıkanınca bypass göstergesi çıkar.', note: 'Değişimde filtre elemanı talaş açısından incelenir.' });
    P({ id: 'tract' + k, parent: tid, ata: '78', en: 'Thrust Reverser Actuators' + E, abbr: '', name: 'Reverser aktüatörleri' + T, inside: true, local: [len * 0.250799, r * 0.6, 0], shape: ['actuator', { l: 0.5 }],
      func: 'Reverser kovanını (translating sleeve) açıp kapayan aktüatörler ve kilitleri.', note: 'Kilit ve senkronizasyon arızaları MEL kapsamında reverserin kilitlenmesini gerektirebilir.' });
    P({ id: 'blocker' + k, parent: tid, ata: '78', en: 'Blocker Doors and Cascades' + E, abbr: '', name: 'Blocker kapakları ve kaskadlar' + T, inside: true, local: [len * 0.15, r * 0.75, 0], shape: ['box', { w: 0.4, h: 0.04, d: 0.3, color: 'grey', plain: true }],
      func: 'Reverser açılınca fan havasını kapatıp kaskad ızgaralarından öne yönlendiren parçalar.', note: 'Bağlantı çubukları ve kaskad hasarı kontrol edilir.' });
    if (!BLEEDLESS) P({ id: 'prsov' + k, parent: pid, ata: '36', en: 'Bleed Air Pressure Regulating and Shutoff Valve' + E, abbr: 'PRSOV', name: 'Bleed basınç ayar ve kapatma valfi' + T, inside: true,
      local: [-len * 0.2, -0.1, 0], shape: ['valve', { r: 0.08 }],
      func: 'Motordan alınan bleed havasının basıncını ayarlar ve gerektiğinde keser.', note: 'Bleed arızaları (BLEED TRIP/FAULT) sık görülen ve MEL ile ertelenebilen arızalardandır.' });
  });

  // ---------- APU ----------
  [['apu-starter', 'APU Starter', 'APU marş motoru', ['generator', { r: 0.100511, l: 0.25 }], [-0.9, 0.15, 0.15], BLEEDLESS ? '787\'de APU, marş-jeneratörleriyle elektrikle çalıştırılır.' : 'APU\'yu bataryadan veya dış güçten elektrikle çalıştırır.'],
   ['apu-gen', BLEEDLESS ? 'APU Starter Generators' : 'APU Generator', BLEEDLESS ? 'APU marş-jeneratörleri' : 'APU jeneratörü', ['generator', { r: 0.150626, l: 0.300496 }], [-0.95, -0.150243, -0.15], 'APU\'nun dişli kutusundan tahrik alıp AC elektrik üretir.'],
   ['apu-fcu', 'APU Fuel Control Unit', 'APU yakıt kontrol ünitesi', ['box', { w: 0.180771, h: 0.120426, d: 0.12, color: 'darkMetal' }], [-0.500883, -0.3, 0.15], 'APU devrini sabit tutmak için yakıt akışını ayarlar.'],
   ['apu-oilcooler', 'APU Oil Cooler', 'APU yağ soğutucusu', ['box', { w: 0.3, h: 0.15, d: 0.1, color: 'metal', plain: true }], [-0.2, 0.3, 0], 'APU yağını soğutan ısı değiştirici.'],
   ['apu-fire', 'APU Fire Detection and Extinguishing', 'APU yangın algılama ve söndürme', ['tank', { r: 0.08, l: 0.15, color: 'red' }], [0.200237, 0.3, -0.200551], 'APU bölmesindeki algılama döngüsü ve söndürme tüpü; yerde otomatik kapanma ve boşaltma yapabilir.']]
    .forEach(([id, en, tr, shape, local, func]) => P({ id, parent: 'apu', ata: '49', en, abbr: '', name: tr, local, shape, func, note: 'APU bölmesindedir.' }));

  // ---------- İniş takımları ----------
  S.forEach(([s, k, tr, en]) => {
    const wh = cid('mlg-wheels' + k, 'mlgWheels' + k), st = cid('mlg' + k);
    [['wearpin', 'Brake Wear Indicator Pins', 'Fren aşınma gösterge pimleri', ['sensor'], [0.2, 0, -s * 0.25], 'Fren diski yığınının ne kadar aşındığını gösteren pimler; pim belirli boya inince fren değişir.'],
     ['fuse', 'Wheel Thermal Fuse Plugs', 'Jant termal sigortaları', ['cap'], [0.150243, 0.15, s * 0.15], 'Aşırı fren ısısında eriyip lastiğin havasını kontrollü boşaltarak patlamayı önler.'],
     ['tirevalve', 'Tire Inflation Valve / Pressure Sensor', 'Lastik şişirme valfi / basınç sensörü', ['sensor'], [-0.2, 0.100399, s * 0.150182], 'Lastikler nitrojenle şişirilir; basınç soğukken ölçülür (bazı tiplerde otomatik izleme vardır).'],
     ['wst', 'Wheel Speed Transducer (Antiskid)', 'Tekerlek hız sensörü (antiskid)', ['sensor'], [0, 0, s * 0.18], 'Tekerlek dönüşünü ölçer; antiskid kayma algılayınca fren basıncını azaltır.']]
      .forEach(([kk, e, t, shape, local, func]) => P({ id: kk + k, parent: wh, ata: '32', en: `${e} (${k})`, abbr: '', name: `${tr} ${t.charAt(0).toLowerCase() + t.slice(1)}`, local, shape, func, note: 'Ana tekerleklerde bulunur.' }));
    [['service', 'Shock Strut Servicing Valve', 'Amortisör servis valfi', 'Amortisöre nitrojen ve hidrolik sıvı doldurulan valf; uzama miktarı tabloya göre kontrol edilir.'],
     ['downlock', 'Downlock and Side Brace', 'Aşağı kilit ve yan destek', 'Takımı açık konumda mekanik olarak kilitler; kilit pimi yerde emniyet için takılır.'],
     ['wow', 'Air/Ground (WOW) Proximity Sensors', 'Hava/yer (WOW) yakınlık sensörleri', 'Takımın yükte olup olmadığını algılar; birçok sistem uçağın havada mı yerde mi olduğunu buradan öğrenir.']]
      .forEach(([kk, e, t, func], i) => P({ id: 'gear-' + kk + k, parent: st, ata: '32', en: `${e} (${k})`, abbr: '', name: `${tr} ${t.charAt(0).toLowerCase() + t.slice(1)}`, local: [0.15, 0.3 + i * 0.25, s * 0.15], shape: i === 1 ? ['actuator', { l: 0.4 }] : ['sensor'], func, note: 'Ana iniş takımı üzerindedir.' }));
  });
  [['towlug', 'Towing Lug and Steering Bypass', 'Çekme pabucu ve yönlendirme bypass\'ı', 'Çekme demiri (towbar) takılan nokta; çekme sırasında yönlendirme sistemi devre dışı bırakılır.'],
   ['uplock', 'Nose Gear Uplock', 'Burun takımı yukarı kilidi', 'Takımı toplanmış konumda tutar.'],
   ['wow', 'Nose Gear Air/Ground Sensor', 'Burun takımı hava/yer sensörü', 'Burun takımının yükte olup olmadığını algılar.']]
    .forEach(([kk, e, t, func], i) => P({ id: 'nlg-' + kk, parent: 'nlg', ata: '32', en: e, abbr: '', name: t, local: [-0.15, -0.3 + i * 0.400742, 0.12], shape: i === 0 ? ['box', { w: 0.15, h: 0.080552, d: 0.08, color: 'metal', plain: true }] : ['sensor'], func, note: 'Burun iniş takımı üzerindedir.' }));

  // ---------- Kapılar (ilk yolcu kapısında, her kapı için geçerli) ----------
  const d1 = cid('door-l1', 'door1L');
  [['seal', 'Door Seals', 'Kapı contaları', ['box', { w: 0.900446, h: 0.020848, d: 0.030237, color: 'black', plain: true }], [0, 0, 0.500342], 'Basınçlı kabin için kapı çevresindeki şişirilmiş/elastik contalar.'],
   ['handle', 'Door Handle and Mechanism', 'Kapı kolu ve mekanizması', ['latch'], [0.250532, 0.020355, 0], 'Kapıyı kilitleyen kol, mandal ve mafsallar.'],
   ['girt', 'Girt Bar and Slide Arming', 'Girt bar ve kaydırak kurma', ['box', { w: 0.8, h: 0.03, d: 0.030342, color: 'chrome', plain: true }], [0, 0.02, -0.8], 'Kaydırağı zemine bağlayan çubuk; "armed" konumda kapı açılırsa kaydırak otomatik şişer.'],
   ['sensor', 'Door Position Sensors', 'Kapı konum sensörleri', ['sensor'], [-0.3, 0.020176, 0.6], 'Kapının kapalı ve kilitli olduğunu kokpite bildirir.']]
    .forEach(([kk, e, t, shape, local, func]) => P({ id: 'door-' + kk, parent: d1, ata: kk === 'girt' ? '25' : '52', en: e, abbr: '', name: t, local, shape, func, note: 'Tüm yolcu/servis kapılarında benzer şekildedir; model ilk kapıyı gösterir.' }));

  // ---------- Yıldırım koruma ----------
  P({ id: 'ltg-radome', zone: 200, grp: gk(200, 'nose'), ata: '53', en: 'Radome Lightning Diverter Strips', abbr: '', name: 'Radom yıldırım saptırıcı şeritleri',
    pos: fusAt(G.nose * 0.100217, 55, 1, 1.01), shape: ['diverter', { l: G.nose * 0.250465 }], rot: [0.600756, 0, -0.4],
    func: 'Kompozit radomun yüzeyindeki metal şeritler yıldırım akımını radomu delmeden gövdeye iletir.', note: 'Yıldırım çarpması sonrası radomda delik, yanık ve şerit hasarı kontrol edilir. Radom, yıldırımın en sık çarptığı bölgedir (bölge 1A).' });
  P({ id: 'ltg-bond-rudder', parent: 'rudder', ata: '27', en: 'Rudder Bonding Jumpers', abbr: '', name: 'Dümen bonding şeritleri', local: [-0.600423, 0, 0.100511], shape: ['bonding', { l: 0.200237 }],
    func: 'Hareketli yüzeyden sabit yapıya yıldırım akımı için düşük dirençli yol sağlar.', note: 'Yıldırım sonrası kopuk ya da yanık şerit aranır.' });

  COMPONENTS.push(...list);
})();

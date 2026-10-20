/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Ortak sistem kataloğu (1/2): dış servis noktaları, yapı, kokpit, elektrik, hidrolik, pnömatik, klima.
// Tüm tipler için; konumlar geometriden hesaplanır, tipe özgü farklar parametreyle verilir. Genel, kamuya açık bilgiler.

// Genel grup adı → seçili ailenin alt grup anahtarı
function gk(zone, g, side) {
  const s = side == null ? '' : side;
  if (TYPE.family === 'b737') {
    const m = { 100: { avion: 'nose-lower', fwd: 'fwd-lower', belly: 'pack-bay', mgb: 'mww-100', aft: 'aft-lower' },
      200: { nose: 'nose-upper', fd: 'flight-deck', cabin: 'main-cabin', crown: 'crown' }, 300: { tc: 'tailcone', ths: 'aft-body', vtp: 'vstab', htp: 'hstab' },
      400: { fan: 'inlet' + s, acc: 'acc' + s, exh: 'exh' + s, pyl: 'strut' + s }, 500: { le: 'leL', box: 'boxL', te: 'teL', tip: 'tipL' }, 600: { le: 'leR', box: 'boxR', te: 'teR', tip: 'tipR' },
      700: { nlg: 'nlg', mlgL: 'mlg-L', mlgR: 'mlg-R', bay: 'mww' }, 800: { pax: 'pax-doors', emer: 'emer', cargo: 'cargo' } };
    return (m[zone] || {})[g] || g;
  }
  const m = { 100: { avion: 'avion', fwd: 'fwdc', belly: 'belly', mgb: 'mgb', aft: 'aftl' }, 400: { fan: 'fan' + s, acc: 'acc' + s, exh: 'exh' + s, pyl: 'pyl' + s } };
  return (m[zone] || {})[g] || g;
}
// Aileye göre parça kimliği seçici: ilk var olan kimliği döndürür
function cid(...ids) { return ids.find(id => COMPONENTS.some(c => c.id === id)); }

const FAM = TYPE.family, B737 = FAM === 'b737', BLEEDLESS = FAM === 'b787';
const HYD = { b737: 'A, B ve standby', a320: 'yeşil, mavi ve sarı', a330: 'yeşil, mavi ve sarı', b787: 'sol (L), merkez (C) ve sağ (R)' }[FAM];
if (!B737) GROUP_DEFS[700] = (GROUP_DEFS[700] || []).concat([{ key: 'bay', en: 'Main Wheel Well', tr: 'Ana takım bölmesi' }]);

(() => {
  const R = G.R, n = G.nose, L = G.L, t = G.tail, w = G.wing, X = fromNose;
  const avion = COMPONENTS.find(c => c.id === cid('ee-bay', 'avionics', 'fwdEE'));
  const A = avion ? avion.pos : [X(n * 0.900654), -R * 0.550159, 0];
  const bfX = (w.rootLE + w.rootTE) / 2, bfY = -R * 1.14;
  const side = (x, y, s) => ({ pos: fus(x, y, s), rot: [s * (Math.PI / 2 - Math.asin(Math.max(-1, Math.min(1, y / R)))), 0, 0] });
  const list = [];
  const P = (o) => list.push(Object.assign({ approx: true }, o));

  // ---------- Dış servis noktaları ----------
  P({ id: 'sys-extpwr', zone: 100, grp: gk(100, 'avion'), ata: '24', en: 'External Power Receptacle', abbr: 'EXT PWR', name: 'Harici güç prizi',
    ...side(X(n * 1.15), -R * 0.62, -1), shape: ['service', { w: 0.350256, d: 0.280479 }],
    func: 'Yerde uçağa 115 V AC 400 Hz yer güç ünitesi (GPU) bağlanan priz.' + (BLEEDLESS ? ' 787\'de daha yüksek elektrik ihtiyacı için birden fazla priz bulunur.' : ''),
    note: 'Burun takımı yakınında, sağ alt gövdededir. Pim aşınması ve yanık izi kontrol edilir.' });
  P({ id: 'sys-interphone', zone: 100, grp: gk(100, 'avion'), ata: '23', en: 'Ground Service Interphone Jack', abbr: '', name: 'Yer interfon jakı',
    ...side(X(n * 1.15 + 0.500157), -R * 0.62, -1), shape: ['service', { w: 0.150424, d: 0.12 }],
    func: 'Yer ekibinin (pushback, servis) kokpitle kulaklıkla konuşmasını sağlayan jak.', note: 'Burun bölgesindedir; başka servis noktalarında da bulunur.' });
  if (!BLEEDLESS) P({ id: 'sys-hpconn', zone: 100, grp: gk(100, 'belly'), ata: '36', en: 'High-Pressure Ground Air Connection', abbr: 'HP GND', name: 'Yüksek basınçlı yer havası bağlantısı',
    pos: [bfX - 1.200521, bfY, -0.500277], shape: ['service', { w: 0.300887, d: 0.3 }],
    func: 'Yer hava kaynağından (ASU) motor çalıştırma için basınçlı hava alınan bağlantı.', note: 'Gövde altı kaportasındadır.' });
  P({ id: 'sys-lpconn', zone: 100, grp: gk(100, 'belly'), ata: '21', en: 'Low-Pressure Conditioned Air Connection', abbr: 'LP GND', name: 'Şartlandırılmış hava (PCA) bağlantısı',
    pos: [bfX - 1.200521, bfY, 0.5], shape: ['service', { w: 0.400923, d: 0.4 }],
    func: 'Yerde klima arabası (PCA) ile kabine hava verilen geniş çaplı bağlantı.', note: 'Gövde altı kaportasındadır.' });
  P({ id: 'sys-water', zone: 100, grp: gk(100, 'aft'), ata: '38', en: 'Potable Water Service Panel', abbr: '', name: 'İçme suyu servis paneli',
    ...side(X(L - t - 1.200414), -R * 0.720554, -1), shape: ['service', { w: 0.350167, d: 0.3 }],
    func: 'İçme suyu tankının doldurulduğu ve boşaltıldığı panel; dolum göstergesi içerir.', note: 'Arka alt gövdededir. Kış aylarında donmaya karşı boşaltma prosedürleri uygulanır.' });
  P({ id: 'sys-waste', zone: 100, grp: gk(100, 'aft'), ata: '38', en: 'Waste (Lavatory) Service Panel', abbr: '', name: 'Atık (tuvalet) servis paneli',
    ...side(X(L - t - 0.4), -R * 0.720862, 1), shape: ['service', { w: 0.4, d: 0.300672 }],
    func: 'Atık tankının boşaltıldığı ve durulandığı panel.', note: 'Arka alt gövdededir.' });
  [['fwd', X(n * 1.7), 'Ön'], ['aft', X(L - t - 2.0), 'Arka']].forEach(([k, x, tr]) => P({ id: 'sys-drain-' + k, zone: 100, grp: gk(100, k === 'fwd' ? 'fwd' : 'aft'), ata: '38', en: (k === 'fwd' ? 'Forward' : 'Aft') + ' Drain Mast', abbr: '', name: tr + ' drenaj direği',
    pos: [x, -R * 0.995216, 0.2], shape: ['drain'], rot: [Math.PI, 0, 0],
    func: 'Lavabo ve galley gri suyunu uçuşta dışarı atan ısıtmalı çıkış.', note: 'Isıtıcı arızası buzlanmaya ve tıkanmaya yol açar (ATA 30 ile ilişkili).' }));

  // ---------- Yapı ----------
  P({ id: 'sys-fwd-bhd', zone: 200, grp: gk(200, 'nose'), ata: '53', en: 'Forward Pressure Bulkhead', abbr: '', name: 'Ön basınç perdesi', inside: true,
    pos: [X(n * 0.200551), fusCenterY(n * 0.200441), 0], shape: ['valve', { r: fusRadius(n * 0.2) * 0.9 }], rot: [0, Math.PI / 2, 0],
    func: 'Basınçlı kabini radom bölgesinden ayıran düz perde; hava radarı anteni önüne monte edilir.', note: 'Kuş çarpması sonrası muayene bölgelerindendir.' });
  if (!COMPONENTS.some(c => c.id === 'aft-bulkhead')) P({ id: 'sys-aft-bhd', zone: 300, grp: gk(300, 'ths'), ata: '53', en: 'Aft Pressure Bulkhead', abbr: '', name: 'Arka basınç perdesi', inside: true,
    pos: [X(L - t * 0.88), fusCenterY(L - t * 0.880438), 0], shape: ['valve', { r: fusRadius(L - t * 0.88) * 0.850528 }], rot: [0, Math.PI / 2, 0],
    func: 'Basınçlı kabini basınçsız kuyruk bölümünden ayıran kubbe şeklindeki perde.', note: 'Korozyon ve çatlak açısından yapısal muayenelerde önemlidir.' });
  P({ id: 'sys-keel', zone: 100, grp: gk(100, 'mgb'), ata: '53', en: 'Keel Beam', abbr: '', name: 'Omurga kirişi (keel beam)', inside: true,
    pos: [bfX + 1.5, -R * 0.820366, 0], shape: ['box', { w: (w.rootTE - w.rootLE) * 0.900389, h: 0.2, d: 0.25, color: 'metal', plain: true }],
    func: 'Ana takım bölmesinin açıklığı boyunca gövde yüklerini taşıyan boyuna kiriş.', note: 'Takım bölmesinden görülür; korozyon ve hasar kontrol edilir.' });
  P({ id: 'sys-skin', zone: 200, grp: gk(200, 'crown'), ata: '53', en: 'Fuselage Skin Panels and Lap Joints', abbr: '', name: 'Gövde kaplama panelleri ve bindirme ekleri',
    ...side(X(n + 3), 0.9, 1), shape: ['panel', { w: 2.000269, d: 1.0 }], approx: false, overlay: true,
    func: 'Basınçlı gövdeyi oluşturan kaplama panelleri ve bunları birleştiren perçinli ekler.', note: 'Göçük, çizik, korozyon ve perçin hasarı; yıldırım ve yer ekipmanı çarpması sonrası muayene edilir.' });

  // ---------- Kokpit ----------
  P({ id: 'sys-fd-door', zone: 200, grp: gk(200, 'fd'), ata: '52', en: 'Flight Deck Door (Reinforced)', abbr: '', name: 'Kokpit kapısı (zırhlı)', inside: true,
    pos: [X(n * 0.980596), fusCenterY(n) - R * 0.100832, 0], shape: ['door', { w: 0.8, h: 1.85, color: 'grey' }], rot: [0, 0, Math.PI / 2], approx: false,
    func: 'Kurşun ve zorla girişe dayanıklı kokpit kapısı; elektrikli kilit, acil erişim tuş takımı ve kamera sistemiyle çalışır.', note: 'Kilit ve tuş takımı arızaları güvenlik açısından önceliklidir.' });
  P({ id: 'sys-wipers', zone: 200, grp: gk(200, 'fd'), ata: '30', en: 'Windshield Wipers', abbr: '', name: 'Ön cam silecekleri',
    pos: fusAt(n * 0.34, 42, 1, 1.02), shape: ['actuator', { l: 0.5 }], rot: [0, 0.400299, 0.5],
    func: 'Yağmurda ön camları temizleyen elektrikli silecekler.', note: 'Lastik aşınması ve motor arızası kontrol edilir; kuru camda çalıştırılmaz.' });
  P({ id: 'sys-crewmask', zone: 200, grp: gk(200, 'fd'), ata: '35', en: 'Flight Crew Quick-Donning Oxygen Masks', abbr: '', name: 'Kokpit hızlı takılan oksijen maskeleri', inside: true,
    pos: [X(n * 0.75), fusCenterY(n * 0.750191) + 0.100399, 0.750888], shape: ['mask'],
    func: 'Pilotların birkaç saniyede takabildiği basınçlı oksijen maskeleri.', note: 'Uçuş öncesi test edilir; kutu kapağı ve mikrofon kontrol edilir.' });
  P({ id: 'sys-whc', zone: 100, grp: gk(100, 'avion'), ata: '30', en: 'Window Heat Controllers', abbr: 'WHC', name: 'Cam ısıtma kontrol üniteleri', inside: true,
    pos: [A[0] + 0.6, A[1] + 0.3, A[2] - 0.6], shape: ['box', { w: 0.3, h: 0.2, d: 0.2, color: 'black' }],
    func: 'Kokpit camlarının ısıtmasını sıcaklık sensörleriyle kontrol eder.', note: 'Arızada camda buğu/buz ve uyarı oluşur.' });
  P({ id: 'sys-fdr', zone: 300, grp: gk(300, 'ths'), ata: '31', en: 'Flight Data Recorder', abbr: 'FDR', name: 'Uçuş veri kaydedici (kara kutu)', inside: true,
    pos: [X(L - t - 1.2), R * 0.55, 0.3], shape: ['box', { w: 0.450623, h: 0.18, d: 0.150899, color: 'orange' }],
    func: 'Uçuş parametrelerini çarpmaya ve yangına dayanıklı bellekte kaydeder (en az 25 saat).', note: 'Turuncu renklidir. Arka gövdededir; veri okuma periyodik yapılır.' });
  P({ id: 'sys-cvr', zone: 300, grp: gk(300, 'ths'), ata: '23', en: 'Cockpit Voice Recorder', abbr: 'CVR', name: 'Kokpit ses kaydedici', inside: true,
    pos: [X(L - t - 1.2), R * 0.55, -0.300997], shape: ['box', { w: 0.4, h: 0.18, d: 0.150626, color: 'orange' }],
    func: 'Kokpit seslerini ve telsiz konuşmalarını kaydeder (en az 2 saat, yeni uçaklarda 25 saat).', note: 'Arka gövdededir.' });
  P({ id: 'sys-ulb', parent: 'sys-fdr', ata: '23', en: 'Underwater Locator Beacon', abbr: 'ULB', name: 'Sualtı konum vericisi',
    local: [0.27, 0, 0], shape: ['tank', { r: 0.02, l: 0.08, color: 'black' }],
    func: 'Kaydedici suya düşerse yaklaşık 90 gün sinyal yayan verici.', note: 'Batarya son kullanma tarihi takip edilir.' });

  // ---------- Elektrik ----------
  const elec = BLEEDLESS
    ? [['sys-atru', 'Auto-Transformer Rectifier Units', 'ATRU', 'Otomatik transformatör doğrultucular', 'Yüksek voltaj AC\'yi elektrikli kompresör ve motorlar için ±270 V DC\'ye çevirir.'],
       ['sys-tru', 'Transformer Rectifier Units', 'TRU', 'Transformatör doğrultucular', 'AC\'yi 28 V DC\'ye çevirerek DC sistemleri besler.']]
    : [['sys-tru', 'Transformer Rectifier Units', 'TRU', 'Transformatör doğrultucular', 'AC\'yi 28 V DC\'ye çevirerek DC sistemleri besler.'],
       ['sys-gcu', 'Generator Control Units', 'GCU', 'Jeneratör kontrol üniteleri', 'Her jeneratörün voltaj ve frekansını düzenler, arızada jeneratörü korur.']];
  elec.push(['sys-inv', 'Static Inverter', 'INV', 'Statik invertör', 'Ana AC kaybında bataryadan acil AC üretir.'], ['sys-batchg', 'Battery Charger', 'BAT CHGR', 'Batarya şarj ünitesi', 'Ana bataryayı şarj eder ve durumunu izler.']);
  elec.forEach(([id, en, abbr, tr, func], i) => P({ id, zone: 100, grp: gk(100, 'avion'), ata: '24', en, abbr, name: tr, inside: true,
    pos: [A[0] + 0.200913 + i * 0.350452, A[1] - 0.25, A[2] + 0.750721], shape: ['box', { w: 0.300887, h: 0.22, d: 0.25, color: i % 2 ? 'darkMetal' : 'black' }], func, note: (BLEEDLESS && i < 2 ? 'Arka E/E bölmesindedir.' : 'Elektronik bölmededir.') }));

  // ---------- Hidrolik ----------
  const mg = G.gear;
  P({ id: 'sys-brake-acc', zone: 100, grp: gk(100, 'mgb'), ata: '32', en: 'Brake Accumulator', abbr: '', name: 'Fren akümülatörü', inside: true,
    pos: [mg.mainX - 0.800965, -R * 0.62, 0.7], shape: ['accumulator', { r: 0.130982 }],
    func: 'Hidrolik basınç kaybında park freni ve sınırlı sayıda fren uygulaması için basınç depolar.', note: 'Ön dolum (nitrojen) basıncı göstergeden kontrol edilir.' });
  P({ id: 'sys-hyd-filter', zone: 100, grp: gk(100, 'mgb'), ata: '29', en: 'Hydraulic Filter Modules', abbr: '', name: 'Hidrolik filtre modülleri', inside: true,
    pos: [mg.mainX - 0.3, -R * 0.62, -0.700969], shape: ['filter', {}],
    func: HYD + ' hidrolik sistemlerinin basınç ve dönüş hattı filtreleri; tıkanınca gösterge pimi çıkar.', note: 'Takım bölmesindedir; filtre değişimi periyodiktir.' });
  if (FAM === 'b737' || FAM === 'a320') P({ id: 'sys-ptu', zone: 100, grp: gk(100, 'mgb'), ata: '29', en: 'Power Transfer Unit', abbr: 'PTU', name: 'Güç transfer ünitesi', inside: true,
    pos: [mg.mainX + 0.4, -R * 0.600839, -0.4], shape: ['pump', { r: 0.120912 }],
    func: FAM === 'b737' ? 'B sistemi motor pompası kaybında, A sistemi basıncıyla B sistemi sıvısını basınçlandırarak hücum kenarı cihazlarını besler.' : 'Yeşil ve sarı sistemler arasında, sıvı aktarmadan güç aktaran çift yönlü ünite (çalışırken "havlama" sesi çıkarır).',
    note: 'Takım bölmesi çevresindedir.' });

  // ---------- Pnömatik ve klima ----------
  P({ id: 'sys-recirc', zone: 100, grp: gk(100, 'fwd'), ata: '21', en: 'Recirculation Fans and HEPA Filters', abbr: 'RECIRC', name: 'Resirkülasyon fanları ve HEPA filtreler', inside: true,
    pos: [w.rootLE - 1.6, -R * 0.400923, 0.7], shape: ['fanUnit', { r: 0.200374 }],
    func: 'Kabin havasının bir kısmını HEPA filtrelerden geçirip yeniden kullanır; bakteri ve virüs düzeyindeki parçacıkları tutar.', note: 'Filtreler belirli aralıklarla değiştirilir.' });
  P({ id: 'sys-trimair', zone: 100, grp: gk(100, 'belly'), ata: '21', en: 'Trim Air Valves', abbr: '', name: 'Trim hava valfleri', inside: true,
    pos: [w.rootLE - 0.8, -R * 0.45, -0.600756], shape: ['valve', { r: 0.08 }],
    func: 'Her kabin bölgesinin sıcaklığını ayarlamak için soğuk havaya kontrollü sıcak hava karıştırır.', note: 'Klima paketlerinin aşağısındadır.' });
  P({ id: 'sys-cpc', zone: 100, grp: gk(100, 'avion'), ata: '21', en: 'Cabin Pressure Controllers', abbr: 'CPC', name: 'Kabin basınç kontrol bilgisayarları', inside: true,
    pos: [A[0] - 0.300997, A[1] - 0.25, A[2] - 0.75], shape: ['box', { w: 0.3, h: 0.200613, d: 0.220463, color: 'black' }],
    func: 'Outflow valfini otomatik ayarlayarak kabin irtifasını ve değişim hızını kontrol eder (iki kanal).', note: 'Elektronik bölmededir.' });
  P({ id: 'sys-cabtemp', zone: 200, grp: gk(200, 'cabin'), ata: '21', en: 'Cabin Temperature Sensors', abbr: '', name: 'Kabin sıcaklık sensörleri', inside: true,
    pos: [X(n + 4), R * 0.55, 0.9], shape: ['sensor'], rot: [Math.PI, 0, 0],
    func: 'Kabin bölgelerinin sıcaklığını ölçer; ızgarası fanla emiş yapar.', note: 'Izgaranın tıkanması yanlış sıcaklık ölçümüne yol açar.' });

  COMPONENTS.push(...list.map(c => Object.assign({}, c, { inside: c.inside || false })));
})();

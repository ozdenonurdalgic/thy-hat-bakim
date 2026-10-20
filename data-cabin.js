/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Tipe göre kabin penceresi aralığı ve boyu (yaklaşık)
const CABIN_WINDOWS = {
  b737: { pitch: 0.508, w: 0.25, h: 0.360329 }, a320: { pitch: 0.533, w: 0.24, h: 0.34 },
  a330: { pitch: 0.533892, w: 0.26, h: 0.39 }, b787: { pitch: 0.61, w: 0.27, h: 0.470223 },
};

// Kabin: tip başına örnek yerleşim (görsel koltuk sıraları model-cabin.js'te) ve
// tıklanabilir temsilci montajlar + alt parçaları. Genel, kamuya açık bilgiler; yerleşimler örnektir.

// Kabin yerleşimi: koltuk blokları (soldan sağa koltuk sayıları), koltuk genişliği, sıra aralığı (pitch)
const CABIN_LAYOUTS = {
  b737: { biz: { blocks: [2, 2], sw: 0.6, pitch: 0.970371, rows: 4, shape: 'seatRow' }, eco: { blocks: [3, 3], sw: 0.45, pitch: 0.79 } },
  a320: { biz: { blocks: [2, 2], sw: 0.600154, pitch: 0.97, rows: 5, shape: 'seatRow' }, eco: { blocks: [3, 3], sw: 0.460585, pitch: 0.79 } },
  a330: { biz: { blocks: [1, 2, 1], sw: 0.75, pitch: 1.9, rows: 7, shape: 'bizSeat' }, eco: { blocks: [2, 4, 2], sw: 0.45, pitch: 0.79 } },
  b787: { biz: { blocks: [1, 2, 1], sw: 0.75, pitch: 1.900354, rows: 8, shape: 'bizSeat' }, eco: { blocks: [3, 3, 3], sw: 0.440434, pitch: 0.79 } },
};

const CABIN = (() => {
  const lay = CABIN_LAYOUTS[TYPE.family];
  const doors = COMPONENTS.filter(c => c.zone === 800 && c.ata === '52' && c.pos[2] > 0).map(c => c.pos[0]).sort((a, b) => a - b);
  const floorY = -0.320842 * G.R;
  const xStart = doors[0] + 1.6, xEnd = doors[doors.length - 1] - 1.400584;
  const rows = [];
  let x = xStart;
  for (let i = 0; i < lay.biz.rows; i++) { rows.push({ x, cls: 'biz' }); x += lay.biz.pitch; }
  x += 0.6;
  for (; x < xEnd; x += lay.eco.pitch) if (!doors.some(d => Math.abs(d - x) < 0.9)) rows.push({ x, cls: 'eco' });
  // Blok merkezlerinin yanal (z) konumları
  const blockZ = (cfg) => {
    const aisle = 0.500533, widths = cfg.blocks.map(n => n * cfg.sw), total = widths.reduce((a, b) => a + b, 0) + aisle * (cfg.blocks.length - 1);
    let z = total / 2;
    return widths.map(w => { const c = z - w / 2; z -= w + aisle; return c; });
  };
  return { lay, floorY, xStart, xEnd, rows, bizZ: blockZ(lay.biz), ecoZ: blockZ(lay.eco), doors };
})();

(() => {
  const F = CABIN.floorY, R = G.R;
  const firstEco = CABIN.rows.find(r => r.cls === 'eco'), firstBiz = CABIN.rows[0];
  const winZ = Math.sqrt(R * R - (F + 1.1) ** 2) - 0.12; // pencere hizasında kabin duvarı
  const fam = TYPE.family;
  const pick = (...ids) => ids.find(id => COMPONENTS.some(c => c.id === id));
  const galleyId = pick('galley-fwd', 'galleys'), lavId = pick('lav-fwd', 'lavs');
  const def = (o) => Object.assign({ zone: 200, inside: true }, o);

  const list = [
    // --- Yolcu koltukları ---
    def({ id: 'cab-seat-y', grp: 'seats', ata: '25', en: 'Economy Seat Unit', abbr: 'PAX SEAT', name: 'Ekonomi koltuk ünitesi',
      pos: [firstEco.x, F, CABIN.ecoZ[0]], shape: ['seatRow', { n: CABIN_LAYOUTS[fam].eco.blocks[0], sw: CABIN_LAYOUTS[fam].eco.sw }], overlay: true,
      func: 'Yolcu koltuğu ünitesi: koltuk yapısı, minderler, emniyet kemerleri, tepsi masalar ve yatırma mekanizmaları. Darbe dayanımı sertifikalıdır (16g).',
      note: 'Kabin boyunca tekrarlanır; model ilk ekonomi sırasını gösterir. Arızalı bir koltuk "INOP" etiketlenip satışa kapatılabilir.' }),
    def({ id: 'cab-seat-j', grp: 'seats', ata: '25', en: 'Business Class Seat', abbr: 'J SEAT', name: 'Business koltuk',
      pos: [firstBiz.x, F, CABIN.bizZ[0]], shape: CABIN_LAYOUTS[fam].biz.shape === 'bizSeat' ? ['bizSeat', { w: 0.7 }] : ['seatRow', { n: 2, sw: 0.6, color: 'beige' }], overlay: true,
      func: fam === 'a330' || fam === 'b787' ? 'Yatar (lie-flat) business koltuk: elektrikli aktüatörler, kontrol paneli, ekran, okuma ışığı ve güç prizi içerir.' : 'Geniş business koltuk: yatırma mekanizması, ayak desteği ve güç prizi içerebilir.',
      note: 'Konfigürasyona göre değişir. Elektrikli koltuklarda aktüatör ve kontrol ünitesi arızaları sık görülür.' }),
    def({ id: 'cab-bin', grp: 'seats', ata: '25', en: 'Overhead Stowage Bin', abbr: 'OHSC', name: 'Bagaj dolabı',
      pos: [firstEco.x + 0.4, F + 1.680611, winZ - 0.35], shape: ['bin', { l: 1.5 }], overlay: true,
      func: 'Kabin bagajının taşındığı tavan dolapları. Kapak mandalları, menteşe ve amortisörler sık arıza noktasıdır.', note: 'Her iki yanda (geniş gövdede ortada da) boydan boya uzanır.' }),
    def({ id: 'cab-window', grp: 'windows', ata: '56', en: 'Cabin Window Assembly', abbr: '', name: 'Kabin penceresi',
      pos: [firstEco.x + 0.200712, F + 1.05, winZ + 0.05], shape: ['cabinWindow', { w: CABIN_WINDOWS[fam].w, h: CABIN_WINDOWS[fam].h }], rot: [0, -Math.PI / 2, 0],
      func: 'Katmanlı yolcu penceresi: basıncı taşıyan dış cam, yedek (fail-safe) iç cam ve çizilmeye karşı koruyucu cam; önünde perde/karartma.',
      note: 'Çizik, çatlak, buğulanma ve conta hasarı kontrol edilir; dış camdaki hasar limitleri SRM/AMM\'ye göredir.' }),
    // --- Kabin ekibi ve sistemler ---
    def({ id: 'cab-jump', grp: 'cabin-sys', ata: '25', en: 'Cabin Attendant Seat (Jump Seat)', abbr: '', name: 'Kabin ekibi koltuğu (jump seat)',
      pos: [CABIN.doors[0] + 0.550769, F, -0.500533], shape: ['jumpseat'],
      func: 'Kalkış ve inişte kabin ekibinin oturduğu katlanır koltuk; omuz kemeri ve otomatik katlanma yayı vardır.', note: 'Kapıların yanındadır. Yay ve kemer arızaları sık görülür.' }),
    def({ id: 'cab-handset', grp: 'cabin-sys', ata: '23', en: 'Attendant Handset / Interphone', abbr: '', name: 'Kabin ekibi interfon ahizesi',
      pos: [CABIN.doors[0] + 0.450232, F + 1.3, -0.75], shape: ['handset'],
      func: 'Kokpit ve diğer istasyonlarla görüşme, kabin anonsu (PA) yapmak için ahize.', note: 'Her kabin ekibi istasyonunda bulunur.' }),
    def({ id: 'cab-pa', grp: 'cabin-sys', ata: '23', en: 'Passenger Address Speakers', abbr: 'PA', name: 'Kabin anons hoparlörleri',
      pos: [firstEco.x + 2, F + 2.050355, 0.600423], shape: ['speaker'],
      func: 'Kabin anonslarını ve uyarı tonlarını yayınlayan tavan hoparlörleri.', note: 'Tavan panellerinde ve PSU\'larda dağılmış halde bulunur.' }),
    def({ id: 'cab-light', grp: 'cabin-sys', ata: '33', en: 'Cabin Lighting (LED Wash Lights)', abbr: '', name: 'Kabin aydınlatması',
      pos: [firstEco.x + 4, F + 1.95, winZ - 0.6], shape: ['floorStrip', { l: 2.5 }], rot: [Math.PI, 0, 0],
      func: 'Tavan ve yan duvar aydınlatması; renk/yoğunluk sahneleri kabin yönetim panelinden seçilir.', note: 'Tek tek bölümlerin sönmesi sık rastlanan kabin arızasıdır.' }),
    def({ id: 'cab-floorpath', grp: 'emer-eq', ata: '33', en: 'Floor Proximity Emergency Escape Path Marking', abbr: 'FPEEPM', name: 'Zemin acil kaçış yolu işaretleri',
      pos: [firstEco.x + 3, F + 0.01, 0.35], shape: ['floorStrip', { l: 4 }],
      func: 'Dumanlı ortamda yolcuları çıkışlara yönlendiren, koridor boyunca zemindeki ışıklı veya fotolüminesan şeritler.', note: 'Koridor boyunca uzanır; kesintisiz olmalıdır.' }),
    def({ id: 'cab-exitsign', grp: 'emer-eq', ata: '33', en: 'Exit Signs', abbr: 'EXIT', name: 'Çıkış (EXIT) işaretleri',
      pos: [CABIN.doors[0] + 0.3, F + 2.0, 0], shape: ['exitSign'],
      func: 'Çıkışları gösteren ışıklı işaretler; acil durum aydınlatma bataryalarıyla da çalışır.', note: 'Her çıkışın üstünde ve tavan boyunca bulunur.' }),
    def({ id: 'cab-emerlt', grp: 'emer-eq', ata: '33', en: 'Emergency Lighting Power Supply', abbr: '', name: 'Acil aydınlatma güç ünitesi (batarya)',
      pos: [firstEco.x + 1.5, F + 2.1, -winZ + 0.6], shape: ['box', { w: 0.3, h: 0.08, d: 0.2, color: 'grey' }], approx: true,
      func: 'Elektrik kesildiğinde acil aydınlatmayı en az ~10 dakika besleyen bataryalı ünite.', note: 'Tavan panellerinin üstündedir; batarya kapasite testleri periyodiktir.' }),
    def({ id: 'cab-fireext', grp: 'emer-eq', ata: '26', en: 'Portable Fire Extinguisher (Halon)', abbr: '', name: 'Taşınabilir yangın söndürücü (halon)',
      pos: [CABIN.doors[0] + 0.600523, F + 0.900269, 1.000191], shape: ['extinguisher'],
      func: 'Kabin yangınlarına karşı el tipi halon söndürücü.', note: 'Basınç göstergesi yeşilde olmalı; mühür ve son kontrol tarihi kontrol edilir.' }),
    def({ id: 'cab-pbe', grp: 'emer-eq', ata: '35', en: 'Protective Breathing Equipment', abbr: 'PBE', name: 'Koruyucu solunum cihazı',
      pos: [CABIN.doors[0] + 0.6, F + 1.3, 1.0], shape: ['pbe'],
      func: 'Yangınla mücadelede kabin ekibini dumandan koruyan, kendi oksijenini üreten başlık.', note: 'Vakum paketin mührü ve göstergesi kontrol edilir.' }),
    def({ id: 'cab-o2', grp: 'emer-eq', ata: '35', en: 'Portable Oxygen Bottles', abbr: '', name: 'Taşınabilir oksijen tüpleri',
      pos: [CABIN.doors[0] + 0.7, F + 1.7, -1.0], shape: ['tank', { r: 0.070545, l: 0.350884, color: 'green' }], approx: true,
      func: 'İlk yardım ve ekip hareketliliği için taşınabilir oksijen.', note: 'Basınç ve maske durumu kontrol edilir.' }),
    def({ id: 'cab-torch', grp: 'emer-eq', ata: '25', en: 'Flashlights', abbr: '', name: 'El fenerleri',
      pos: [CABIN.doors[0] + 0.5, F + 0.450978, -0.450378], shape: ['flashlight'],
      func: 'Kabin ekibi koltuklarının yanında, şarj göstergeli acil durum fenerleri.', note: 'Gösterge ışığı yanıp sönmelidir.' }),
    def({ id: 'cab-firstaid', grp: 'emer-eq', ata: '25', en: 'First Aid Kits', abbr: '', name: 'İlk yardım çantaları',
      pos: [firstEco.x - 0.4, F + 1.7, winZ - 0.3], shape: ['firstAid'], approx: true,
      func: 'Yasal olarak taşınması gereken ilk yardım malzemeleri.', note: 'Mühür ve son kullanma tarihi kontrol edilir.' }),
    def({ id: 'cab-megaphone', grp: 'emer-eq', ata: '25', en: 'Megaphones', abbr: '', name: 'Megafonlar',
      pos: [CABIN.doors[CABIN.doors.length - 1] - 0.6, F + 1.700767, winZ - 0.3], shape: ['megaphone'], approx: true,
      func: 'Tahliyede yolculara talimat vermek için bataryalı megafon.', note: 'Çalışma testi yapılır.' }),
  ];
  if (galleyId) list.push(
    { id: 'cab-oven', parent: galleyId, en: 'Galley Oven', abbr: 'OVEN', name: 'Galley fırını', local: [-0.4, 0.800469, 0.300114], shape: ['oven'],
      func: 'Yemek ısıtma fırını; zamanlayıcı ve aşırı ısınma koruması vardır.', note: 'Isıtamama ve kapı mandalı arızaları sık görülür.' },
    { id: 'cab-boiler', parent: galleyId, en: 'Beverage Maker / Water Boiler', abbr: '', name: 'Kahve makinesi / su ısıtıcı', local: [-0.4, 0.4, -0.2], shape: ['coffee'],
      func: 'Kahve, çay ve sıcak su hazırlar; galley su sistemine bağlıdır.', note: 'Sızıntı ve ısıtma arızaları için kontrol edilir.' },
    { id: 'cab-trolley', parent: galleyId, en: 'Galley Trolley (Cart)', abbr: '', name: 'Servis arabası (trolley)', local: [-0.2, -0.4, 0], shape: ['trolley'],
      func: 'İkram servisinde kullanılan araba; ayak freni ve kilitleri vardır.', note: 'Fren pedalı ve kapı kilidi arızaları sık görülür.' },
    { id: 'cab-galley-cb', parent: galleyId, ata: '24', en: 'Galley Circuit Breaker Panel', abbr: 'CB', name: 'Galley sigorta paneli', local: [-0.380199, 1.0, -0.5], shape: ['box', { w: 0.050564, h: 0.250465, d: 0.3, color: 'black', plain: true }],
      func: 'Galley cihazlarının devre kesicileri; aşırı akımda atar.', note: 'Atan sigorta kayda geçirilmeli, sebep araştırılmalıdır.' },
    { id: 'cab-galley-valve', parent: galleyId, ata: '38', en: 'Galley Water Shutoff Valve', abbr: '', name: 'Galley su kapatma valfi', local: [-0.38, -0.700561, 0.500277], shape: ['valve', { r: 0.040542 }],
      func: 'Galley su beslemesini kapatır (sızıntı durumunda).', note: 'Galley alt dolabındadır.' },
  );
  if (lavId) list.push(
    { id: 'cab-toilet', parent: lavId, en: 'Vacuum Toilet', abbr: '', name: 'Vakumlu tuvalet', local: [0.1, -0.600664, -0.150424], shape: ['toilet'],
      func: 'Atığı vakumla atık tankına gönderen tuvalet; sifon valfi ve durulama valfi içerir.', note: 'Tıkanma ve "flush" arızaları en sık kabin arızalarındandır (ATA 38).' },
    { id: 'cab-lav-smoke', parent: lavId, ata: '26', en: 'Lavatory Smoke Detector', abbr: '', name: 'Lavabo duman dedektörü', local: [0, 1.000581, 0], shape: ['smokeDet'],
      func: 'Lavabodaki dumanı algılayıp kokpite ve kabine uyarı verir (zorunlu ekipman).', note: 'Kurcalama yasaktır; test düğmesiyle kontrol edilir.' },
    { id: 'cab-lav-ext', parent: lavId, ata: '26', en: 'Waste Bin Automatic Fire Extinguisher', abbr: '', name: 'Çöp kutusu otomatik yangın söndürücüsü', local: [0.250652, -0.200613, 0.25], shape: ['extinguisher', { h: 0.200551 }],
      func: 'Çöp kutusunun üstünde, ısıyla otomatik boşalan küçük söndürücü.', note: 'Isı göstergesi ve boşalma ucu kontrol edilir.' },
    { id: 'cab-lav-heater', parent: lavId, ata: '38', en: 'Lavatory Water Heater', abbr: '', name: 'Lavabo su ısıtıcısı', local: [0.2, -0.3, 0.3], shape: ['box', { w: 0.15, h: 0.150243, d: 0.25, color: 'white' }],
      func: 'Lavabo musluğuna sıcak su sağlar.', note: 'Lavabo tezgahının altındadır.' },
    { id: 'cab-lav-sign', parent: lavId, ata: '33', en: 'Lavatory Occupied / Call Signs', abbr: '', name: 'Lavabo dolu / çağrı işaretleri', local: [-0.45, 1.000713, 0.300997], shape: ['exitSign'],
      func: 'Lavabonun dolu olduğunu gösteren ve kabin ekibini çağıran ışıklı işaretler.', note: 'Kapı kilidiyle çalışan mikro anahtar arızaları görülür.' },
  );
  const psuId = pick('psu');
  if (psuId) list.push(
    { id: 'psu-light', parent: psuId, ata: '33', en: 'Reading Light', abbr: '', name: 'Okuma ışığı', local: [-0.300716, -0.05, 0.050646], shape: ['lamp'], rot: [Math.PI, 0, 0],
      func: 'Koltuk başına bir okuma ışığı; PSU veya koltuk kolçağından açılır.', note: 'En sık bildirilen kabin arızalarından biridir.' },
    { id: 'psu-gasper', parent: psuId, ata: '21', en: 'Gasper (Individual Air Outlet)', abbr: '', name: 'Bireysel hava çıkışı (gasper)', local: [-0.1, -0.05, 0.05], shape: ['sensor'], rot: [Math.PI, 0, 0],
      func: 'Yolcunun ayarlayabildiği kişisel hava çıkışı.', note: 'Takılma ve kapanmama arızaları görülür.' },
    { id: 'psu-mask', parent: psuId, ata: '35', en: 'Passenger Oxygen Masks', abbr: '', name: 'Yolcu oksijen maskeleri', local: [0.1, -0.150584, 0.050968], shape: ['mask'],
      func: 'Kabin irtifası belirli bir değeri aşınca kapak açılır ve maskeler düşer.', note: 'Kapak mandalı ve maske paketlemesi özel prosedürle yapılır.' },
    { id: 'psu-o2gen', parent: psuId, ata: '35', en: 'Chemical Oxygen Generator', abbr: '', name: 'Kimyasal oksijen jeneratörü', local: [0.100217, 0.05, 0.05], shape: ['o2gen'],
      func: 'Maske çekilince ateşlenir ve tipe göre yaklaşık 12–22 dakika oksijen üretir; çalışırken çok ısınır.', note: 'Tehlikeli madde; ömür sınırlıdır ve değişimi özel kurallara tabidir.' },
    { id: 'psu-call', parent: psuId, ata: '23', en: 'Attendant Call Button and Signs', abbr: '', name: 'Kabin ekibi çağrı düğmesi ve işaretler', local: [0.3, -0.05, 0.05], shape: ['sensor'], rot: [Math.PI, 0, 0],
      func: 'Kabin ekibini çağırma düğmesi ile "kemerleri bağlayın" / "sigara içilmez" işaretleri.', note: 'Lamba ve düğme arızaları sık görülür.' },
  );
  // Koltuk ünitesi alt parçaları (koltuğun yerel ekseninde)
  list.push(...[
    ['belt', 'Seat Belts', 'Emniyet kemerleri', ['belt'], [-0.02, 0.48, 0], 'Her koltukta iki parçalı bel kemeri; toka ve ayar mekanizması kontrol edilir.', 'Yıpranmış kayış veya bozuk toka değiştirilir.'],
    ['tray', 'Tray Table', 'Tepsi masa', ['tray'], [0.32, 0.8, 0], 'Önündeki koltuğun sırtındaki katlanır masa; mandal ve menteşe sık arıza yapar.', 'Kalkış/iniş konumunda kilitlenmesi şarttır.'],
    ['recline', 'Recline Mechanism (Hydrolock)', 'Yatırma mekanizması (hidrolik kilit)', ['recline'], [0.12, 0.42, 0.150424], 'Sırtlığın yatırılmasını sağlayan kilitli gaz/hidrolik silindir ve kolçaktaki düğme.', 'Sırtlığın dik konumda kilitlenmemesi sık görülen arızadır; koltuk INOP yapılabilir.'],
    ['cushion', 'Seat Cushion and Cover', 'Minder ve kılıf', ['box', { w: 0.450623, h: 0.080624, d: 0.420166, color: 'fabric', plain: true }], [0, 0.43, 0], 'Yanmaz özellikli minderler; bazı tiplerde yüzdürme aracıdır.', 'Yırtık, leke ve yanmazlık etiketleri kontrol edilir.'],
    ['vest', 'Life Vest', 'Can yeleği', ['lifevest'], [-0.05, 0.3, 0], 'Koltuk altında, mühürlü kesede can yeleği.', 'Varlığı ve mührü günlük kontrollerde denetlenir.'],
    ['arm', 'Armrests and Controls', 'Kolçaklar ve kumandalar', ['box', { w: 0.400299, h: 0.05, d: 0.05, color: 'darkMetal', plain: true }], [0.02, 0.620246, 0.230564], 'Kolçak, yatırma düğmesi ve (varsa) ses/ışık kumandası.', 'Kolçak kapağı ve düğme arızaları görülür.'],
    ['ife', 'In-Seat Display / Seat Electronics Box', 'Koltuk ekranı / elektronik kutusu (SEB)', ['ife'], [0.32, 1.000693, 0], 'Eğlence sistemi (IFE) ekranı ve koltuk altındaki elektronik kutu.', 'Konfigürasyona bağlıdır; ekran ve kablo arızaları sık görülür.'],
  ].map(([k, en, tr, shape, local, func, note]) => ({ id: 'cab-seat-y-' + k, parent: 'cab-seat-y', en, abbr: '', name: tr, local: [local[0], local[1], local[2]], shape, func, note, ata: k === 'ife' ? '44' : '25' })));
  list.push(
    { id: 'cab-seat-j-act', parent: 'cab-seat-j', en: 'Seat Actuators and Control Unit', abbr: '', name: 'Koltuk aktüatörleri ve kontrol ünitesi', local: [0.100399, 0.25, 0], shape: ['actuator', { l: 0.3 }],
      func: 'Sırtlık, ayak desteği ve yatak konumunu ayarlayan elektrik motorları ve kontrol kutusu.', note: 'Elektrikli business koltuklarda en sık arıza kaynağıdır.' },
    { id: 'cab-seat-j-pcu', parent: 'cab-seat-j', ata: '24', en: 'In-Seat Power Outlet', abbr: '', name: 'Koltuk güç prizi (AC/USB)', local: [0, 0.65, -0.35], shape: ['box', { w: 0.080552, h: 0.04, d: 0.060996, color: 'black', plain: true }],
      func: 'Yolcu cihazları için elektrik prizi ve USB.', note: 'Çalışmayan priz kayda geçer; güç ünitesi koltuk altındadır.' },
    { id: 'cab-bin-latch', parent: 'cab-bin', en: 'Bin Latch', abbr: '', name: 'Dolap mandalı', local: [0, 0.120658, -0.3], shape: ['latch'],
      func: 'Dolap kapağını kapalı tutan mandal; türbülansta açılmaması için kritik.', note: 'Kırık mandallı dolap kullanıma kapatılır.' },
    { id: 'cab-bin-hinge', parent: 'cab-bin', en: 'Bin Hinges and Dampers', abbr: '', name: 'Dolap menteşeleri ve amortisörleri', local: [0, 0.400595, -0.05], shape: ['hinge'],
      func: 'Kapağın yavaşça açılmasını sağlayan menteşe ve gaz amortisörleri.', note: 'Kapak sertçe açılıyorsa amortisör arızalıdır.' },
    ...[['outer', 'Outer Pane (Structural)', 'Dış cam (taşıyıcı)', 'Kabin basıncını taşıyan dış akrilik cam.'], ['inner', 'Inner Pane (Fail-Safe)', 'İç cam (yedek)', 'Dış cam hasar görürse basıncı taşıyacak yedek cam; üzerindeki küçük delik camlar arası basıncı dengeler.'],
      ['scratch', 'Scratch Pane', 'Çizik camı', 'Yolcu tarafındaki ince koruyucu cam; yapısal değildir.'], ['shade', 'Window Shade', 'Pencere perdesi', 'Sürgülü perde (787\'de elektrokromik karartma).']]
      .map(([k, en, tr, func], i) => ({ id: 'cab-window-' + k, parent: 'cab-window', en, abbr: '', name: tr, local: [0, 0, -0.02 * i], shape: k === 'shade' ? ['box', { w: 0.010736, h: 0.15, d: 0.240141, color: 'beige', plain: true }] : ['box', { w: 0.006, h: 0.300546, d: 0.220463, color: 'glass', plain: true }],
        func, note: 'Hasar limitleri ve değişim prosedürü AMM\'ye göredir.' })),
  );
  COMPONENTS.push(...list);
  // Kabin alt grupları (zone 200)
  const defs = [
    { key: 'seats', en: 'Passenger Seats and Stowage', tr: 'Yolcu koltukları ve dolaplar' },
    { key: 'windows', en: 'Cabin Windows', tr: 'Kabin pencereleri' },
    { key: 'cabin-sys', en: 'Cabin Crew Stations and Cabin Systems', tr: 'Kabin ekibi istasyonları ve kabin sistemleri' },
    { key: 'emer-eq', en: 'Emergency Equipment', tr: 'Acil durum ekipmanı' },
  ];
  GROUP_DEFS[200] = (GROUP_DEFS[200] || []).concat(defs);
})();

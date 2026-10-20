/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Bakım takip demosu: referans veriler ve hayali başlangıç verisi.
// Tüm tescil, arıza ve kayıtlar uydurmadır. Aralıklar örnektir; gerçek değerler onaylı bakım programına (AMP/MPD) ve MEL'e göredir.

const T_TYPES = {
  'b737-8': '737 MAX 8', 'b737-800': '737-800', 'a321neo': 'A321neo', 'a330-300': 'A330-300', 'b787-9': '787-9',
};

const T_ATA = {
  21: 'Air Conditioning', 22: 'Auto Flight', 23: 'Communications', 24: 'Electrical Power', 25: 'Equipment / Furnishings',
  26: 'Fire Protection', 27: 'Flight Controls', 28: 'Fuel', 29: 'Hydraulic Power', 30: 'Ice and Rain Protection',
  31: 'Indicating / Recording', 32: 'Landing Gear', 33: 'Lights', 34: 'Navigation', 35: 'Oxygen', 36: 'Pneumatic',
  38: 'Water / Waste', 49: 'APU', 52: 'Doors', 56: 'Windows', 71: 'Power Plant', 72: 'Engine', 73: 'Engine Fuel and Control',
  78: 'Exhaust', 79: 'Oil', 80: 'Starting',
};

// MEL onarım aralığı kategorileri (genel tanım)
const MEL_CATS = {
  A: { days: null, label: 'A', desc: 'Süre, MEL maddesinin açıklamasında belirtilir' },
  B: { days: 3, label: 'B', desc: '3 ardışık takvim günü' },
  C: { days: 10, label: 'C', desc: '10 ardışık takvim günü' },
  D: { days: 120, label: 'D', desc: '120 ardışık takvim günü' },
};

// Planlı görev şablonları (örnek aralıklar)
const TASK_TEMPLATES = [
  { key: 'daily', name: 'Günlük kontrol (Daily check)', ata: 5, every: { hours: 48 } },
  { key: 'weekly', name: 'Haftalık kontrol (Weekly check)', ata: 5, every: { days: 7 } },
  { key: 'brake', name: 'Fren aşınma pimi kontrolü', ata: 32, every: { fc: 100 } },
  { key: 'acheck', name: 'A-check', ata: 5, every: { fh: 750, days: 120 } },
  { key: 'boro', name: 'Motor boroskop muayenesi', ata: 72, every: { fc: 1500 } },
  { key: 'oilan', name: 'Motor yağ numunesi (SOAP)', ata: 79, every: { fh: 250 } },
];

const HOUR = 3600e3, DAY = 24 * HOUR;

function buildSeed(now) {
  const ago = h => new Date(now - h * HOUR).toISOString();
  const inDays = d => new Date(now + d * DAY).toISOString();
  const fleet = [
    { reg: 'TC-ZZA', type: 'b737-8', msn: 'D-1001', fh: 6120, fc: 3410, util: { fh: 10.5, fc: 5.2 }, base: 'IST' },
    { reg: 'TC-ZZB', type: 'b737-8', msn: 'D-1002', fh: 5480, fc: 3105, util: { fh: 10.1, fc: 5.0 }, base: 'IST' },
    { reg: 'TC-ZZC', type: 'b737-8', msn: 'D-1003', fh: 4210, fc: 2390, util: { fh: 9.8, fc: 4.8 }, base: 'ESB' },
    { reg: 'TC-ZZD', type: 'b737-800', msn: 'D-0804', fh: 41230, fc: 24110, util: { fh: 9.2, fc: 4.6 }, base: 'IST' },
    { reg: 'TC-ZZE', type: 'a321neo', msn: 'D-2101', fh: 8730, fc: 4120, util: { fh: 11.0, fc: 4.4 }, base: 'IST' },
    { reg: 'TC-ZZF', type: 'a321neo', msn: 'D-2102', fh: 7905, fc: 3880, util: { fh: 10.6, fc: 4.2 }, base: 'ADB' },
    { reg: 'TC-ZZG', type: 'a330-300', msn: 'D-3301', fh: 58200, fc: 11800, util: { fh: 13.5, fc: 2.1 }, base: 'IST' },
    { reg: 'TC-ZZH', type: 'b787-9', msn: 'D-7891', fh: 21400, fc: 3600, util: { fh: 14.2, fc: 1.9 }, base: 'IST', inCheck: false },
  ];

  let n = 1000;
  const D = (o) => Object.assign({ id: 'D' + (++n), log: [] }, o);
  const defects = [
    D({ reg: 'TC-ZZA', ata: 30, comp: 'pitot', title: 'Kaptan pitot ısıtma arıza mesajı', detail: 'Uçuş sonrası teknik loga yazıldı; mesaj kalıcı.', reported: ago(30), by: 'Uçuş ekibi (PIREP)',
      status: 'deferred', mel: { cat: 'B', item: '30-xx-xx (örnek)', at: ago(28) } }),
    D({ reg: 'TC-ZZA', ata: 38, comp: 'lav-aft', title: 'Arka lavabo musluğu su kaçırıyor', detail: 'Lavabo devre dışı bırakıldı ve plakartlandı.', reported: ago(96), by: 'Kabin ekibi',
      status: 'deferred', mel: { cat: 'C', item: '38-xx-xx (örnek)', at: ago(94) } }),
    D({ reg: 'TC-ZZB', ata: 32, comp: 'mlg-wheelsR', title: 'Sağ ana tekerlek lastiğinde limit dışı kesik', detail: 'Walkaround\'da tespit edildi. Tekerlek değişimi gerekli; yedek parça istendi.', reported: ago(2), by: 'Hat teknisyeni',
      status: 'open', aog: true }),
    D({ reg: 'TC-ZZC', ata: 23, comp: 'vhf-upper', title: 'Üst VHF anten tabanında boya kalkması', detail: 'Kozmetik hasar.', reported: ago(50), by: 'Hat teknisyeni',
      status: 'closed', closed: { at: ago(26), by: 'B1 sertifikalı personel (demo)', action: 'Hasar SRM limitleri içinde bulundu; bölge temizlenip koruyucu boya uygulandı.' } }),
    D({ reg: 'TC-ZZD', ata: 24, comp: 'idgR', title: 'Motor #2 IDG yağ seviyesi düşük', detail: 'Gözetleme camında seviye ADD bölgesinde.', reported: ago(5), by: 'Hat teknisyeni',
      status: 'open' }),
    D({ reg: 'TC-ZZE', ata: 33, comp: 'psu', title: '23C okuma ışığı çalışmıyor', detail: 'Lamba değişimi sonrası da arıza devam ediyor.', reported: ago(480), by: 'Kabin ekibi',
      status: 'deferred', mel: { cat: 'D', item: '33-xx-xx (örnek)', at: ago(478) } }),
    D({ reg: 'TC-ZZE', ata: 49, comp: 'apu', title: 'APU çalıştırmada gecikme (yavaş start)', detail: 'İki denemede start süresi normalin üzerinde. ECAM\'de uyarı yok.', reported: ago(10), by: 'Uçuş ekibi (PIREP)',
      status: 'open' }),
    D({ reg: 'TC-ZZF', ata: 33, comp: 'landL', title: 'Sol iniş ışığı yanmıyor', detail: 'Lamba ve konnektör kontrol edildi; motor ünitesi şüpheli.', reported: ago(218), by: 'Uçuş ekibi (PIREP)',
      status: 'deferred', mel: { cat: 'C', item: '33-xx-xx (örnek)', at: ago(216) } }),
    D({ reg: 'TC-ZZG', ata: 29, comp: 'hydRes', title: 'Yeşil hidrolik rezervuar seviye uyarısı', detail: 'Seviye limitte; sızıntı kontrolü yapıldı.', reported: ago(72), by: 'Uçuş ekibi (PIREP)',
      status: 'closed', closed: { at: ago(60), by: 'B1 sertifikalı personel (demo)', action: 'Sızıntı bulunmadı. Rezervuar AMM\'ye göre servis edildi, operasyonel test başarılı.' } }),
    D({ reg: 'TC-ZZH', ata: 26, comp: 'fwdCargo', title: 'Ön kargo duman dedektörü arıza mesajı', detail: 'Bir dedektör kanalında arıza; diğer kanal çalışıyor.', reported: ago(66), by: 'Bakım mesajı (CMCF)',
      status: 'deferred', mel: { cat: 'B', item: '26-xx-xx (örnek)', at: ago(65) } }),
    D({ reg: 'TC-ZZH', ata: 25, comp: 'door2L', title: '2L kapı kaydırağı şişirme tüpü basıncı düşük', detail: 'Gösterge yeşil bölgenin altında.', reported: ago(3), by: 'Hat teknisyeni',
      status: 'open' }),
  ];
  defects.forEach(d => d.log.push({ at: d.reported, by: d.by, text: 'Arıza kaydedildi' }));
  defects.filter(d => d.mel).forEach(d => d.log.push({ at: d.mel.at, by: 'B1 sertifikalı personel (demo)', text: `MEL kategori ${d.mel.cat} ile ertelendi` }));
  defects.filter(d => d.closed).forEach(d => d.log.push({ at: d.closed.at, by: d.closed.by, text: 'Kapatıldı: ' + d.closed.action }));

  // Planlı görevler: her uçak için son yapılış (saat önce / FH, FC önce)
  const offsets = { daily: [6, 30, 44, 20, 12, 47, 8, 26], weekly: [2, 6.5, 4, 1, 5, 3, 6.8, 0.5], brake: [40, 92, 15, 70, 55, 98, 30, 10],
    acheck: [700, 300, 520, 745, 120, 610, 380, 690], boro: [400, 1100, 1480, 900, 200, 1350, 600, 1495], oilan: [120, 240, 30, 249, 180, 90, 210, 60] };
  const tasks = [];
  fleet.forEach((ac, i) => TASK_TEMPLATES.forEach(t => {
    const o = offsets[t.key][i];
    const last = { at: ago(t.every.hours ? o : t.key === 'weekly' ? o * 24 : (t.every.fc ? o / ac.util.fc : o / ac.util.fh) * 24), fh: ac.fh - (t.every.fh ? o : 0), fc: ac.fc - (t.every.fc ? o : 0) };
    tasks.push({ id: `${ac.reg}-${t.key}`, reg: ac.reg, key: t.key, last });
  }));

  // Ömürlü / süreli parçalar
  const llps = [];
  const L = (o) => llps.push(Object.assign({ id: 'L' + (llps.length + 1) }, o));
  fleet.forEach((ac, i) => {
    L({ reg: ac.reg, ata: 23, name: 'ELT bataryası', pn: 'ÖRNEK-ELT-BAT', sn: `SN${4100 + i}`, limit: { date: inDays([400, 25, 210, 6, 330, 180, 90, 520][i]) } });
    L({ reg: ac.reg, ata: 26, name: 'Motor yangın söndürme tüpü — hidrostatik test', pn: 'ÖRNEK-FB-01', sn: `SN${5200 + i}`, limit: { date: inDays([800, 640, 12, 300, 1200, 45, 700, 260][i]) } });
    L({ reg: ac.reg, ata: 25, name: 'L1 acil kaçış kaydırağı — revizyon', pn: 'ÖRNEK-SLIDE', sn: `SN${6300 + i}`, limit: { date: inDays([1000, 380, 600, 28, 900, 760, 150, 1100][i]) } });
    L({ reg: ac.reg, ata: 72, name: 'Motor #1 HPT disk (LLP)', pn: 'ÖRNEK-HPT-D1', sn: `SN${7400 + i}`, limit: { fc: 20000 }, used: { fc: [3410, 3105, 2390, 19650, 4120, 3880, 11800, 3600][i] } });
    L({ reg: ac.reg, ata: 32, name: 'Ana iniş takımı — revizyon', pn: 'ÖRNEK-MLG', sn: `SN${8500 + i}`, limit: { fc: ac.type.startsWith('a3') || ac.type.startsWith('b78') ? 20000 : 30000, date: inDays([2400, 2200, 2600, 120, 3000, 2900, 300, 2700][i]) }, used: { fc: ac.fc } });
  });

  // Sayaç bazlı parçalar: başlangıçtaki uçak FC değeri (sonraki uçuşlar kullanıma eklenir)
  llps.forEach(l => { l.baseFc = fleet.find(a => a.reg === l.reg).fc; });

  const audit = [
    ...defects.flatMap(d => d.log.map(l => ({ at: l.at, by: l.by, reg: d.reg, ref: d.id, text: l.text + ' — ' + d.title }))),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return { version: 1, seededAt: new Date(now).toISOString(), fleet, defects, tasks, llps, audit, nextId: n + 1 };
}

// 3D görüntüleyicide parça bağlantısı
function viewerLink(type, comp) { return `index.html#${type}${comp ? ':' + comp : ''}`; }

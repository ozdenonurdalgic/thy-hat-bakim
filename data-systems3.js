/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Ortak sistem kataloğu (3): aviyonik LRU'lar, klima paketi iç parçaları, kargo yangın koruması, prob ısıtıcıları.
// Ad ve görevler aileye göre değişir; genel, kamuya açık bilgiler.

(() => {
  const list = [];
  const P = (o) => { if (o.parent && !COMPONENTS.some(c => c.id === o.parent)) return; list.push(Object.assign({ approx: true }, o)); };
  const av = cid('ee-bay', 'avionics', 'fwdEE');

  // ---------- Aviyonik LRU'lar (aviyonik rafın alt parçaları) ----------
  const lru = {
    b737: [['FMC', 'Flight Management Computer', 'Uçuş yönetim bilgisayarı', 'Rota, performans ve navigasyon hesaplarını yapar; otopilot ve oto-gaza yol verir.', '34'],
      ['FCC', 'Flight Control Computers (Autopilot)', 'Otopilot bilgisayarları', 'Otopilot ve uçuş direktörü komutlarını üretir (A ve B).', '22'],
      ['DEU', 'Display Electronics Units', 'Ekran elektronik üniteleri', 'Kokpit ekranlarındaki görüntüleri oluşturur.', '31']],
    a320: [['FMGC', 'Flight Management and Guidance Computers', 'Uçuş yönetim ve güdüm bilgisayarları', 'Uçuş yönetimi, otopilot ve oto-gaz işlevlerini birlikte yürütür.', '22'],
      ['DMC', 'Display Management Computers', 'Ekran yönetim bilgisayarları', 'EFIS ve ECAM ekranlarının görüntülerini üretir.', '31'],
      ['FWC', 'Flight Warning Computers', 'Uçuş uyarı bilgisayarları', 'ECAM uyarılarını, sesli ikazları ve kontrol listelerini yönetir.', '31']],
    a330: [['FMGEC', 'Flight Management, Guidance and Envelope Computers', 'Uçuş yönetim, güdüm ve zarf bilgisayarları', 'Uçuş yönetimi, otopilot, oto-gaz ve uçuş zarfı hesaplarını yapar.', '22'],
      ['DMC', 'Display Management Computers', 'Ekran yönetim bilgisayarları', 'EFIS ve ECAM ekranlarının görüntülerini üretir.', '31'],
      ['FWC', 'Flight Warning Computers', 'Uçuş uyarı bilgisayarları', 'ECAM uyarılarını ve sesli ikazları yönetir.', '31']],
    b787: [['GPM', 'General Processing Modules', 'Genel işlem modülleri', 'Ortak çekirdek sistemde birçok uygulamayı (uçuş yönetimi, ekranlar, sistem izleme) çalıştıran kart modülleri.', '42'],
      ['FCE', 'Flight Control Electronics', 'Uçuş kontrol elektroniği', 'Fly-by-wire sistemi: kumanda komutlarını aktüatörlere iletir ve uçuş zarfı korumalarını sağlar.', '27'],
      ['RDC', 'Remote Data Concentrators', 'Uzak veri toplayıcılar', 'Uçağın çeşitli yerlerindeki sensör sinyallerini toplayıp ağa (AFDX) aktarır.', '42']],
  }[FAM];
  const common = [['ADIRU', 'Air Data Inertial Reference Units', 'Hava verisi ve atalet referans üniteleri', 'Hız, irtifa, konum ve duruş bilgisini hesaplar; hizalama (alignment) gerektirir.', '34'],
    ['XPDR', 'ATC Transponders', 'ATC transponderleri', 'Radar sorgularına kimlik ve irtifa ile cevap verir (Mode S, ADS-B).', '34'],
    ['VHF R/T', 'VHF Transceivers', 'VHF telsiz alıcı-vericileri', 'Ses ve veri (ACARS/CPDLC) haberleşmesi.', '23'],
    ['WXR R/T', 'Weather Radar Transceiver', 'Hava radarı alıcı-vericisi', 'Radom içindeki anteni süren radar ünitesi.', '34'],
    ['EGPWS', 'Enhanced Ground Proximity Warning Computer', 'Gelişmiş yere yaklaşma uyarı bilgisayarı', 'Arazi veritabanıyla yere/engele yaklaşma uyarıları verir.', '34']];
  if (FAM === 'b787') common.shift();
  lru.concat(common).forEach(([abbr, en, tr, func, ata], i) => P({ id: 'lru-' + abbr.toLowerCase().replace(/[^a-z]/g, ''), parent: av, ata, en, abbr, name: tr,
    local: [-0.55 + (i % 4) * 0.36, i < 4 ? 0.25 : -0.25, 0.05], shape: ['box', { w: 0.3, h: 0.320842, d: 0.5, color: i % 2 ? 'black' : 'darkMetal' }],
    func, note: 'Aviyonik raflarda, ön konnektörle takılan değiştirilebilir ünitedir (LRU). Arıza teşhisi bakım bilgisayarından yapılır.' }));

  // ---------- Klima paketi iç parçaları ----------
  [['acm', 'Air Cycle Machine', 'Hava döngü makinesi (ACM)', ['generator', { r: 0.180771, l: 0.4, color: 'grey' }], [0.75, -0.080325, 0], 'Havayı türbinden genleştirerek soğutan kompresör-türbin ünitesi; yataklar aşınabilir.'],
   ['hx', 'Primary and Secondary Heat Exchangers', 'Birincil ve ikincil ısı değiştiriciler', ['box', { w: 0.600346, h: 0.400923, d: 0.5, color: 'metal', plain: true }], [-0.2, 0, 0], 'Ram havasıyla sıcak havayı soğutur; kirlenince paket performansı düşer.'],
   ['wsep', 'Water Separator', 'Su ayırıcı', ['tank', { r: 0.12, l: 0.25, vertical: true }], [0.3, -0.300672, 0.25], 'Soğutulan havadaki nemi ayırır; tıkanırsa kabine buğu/su damlaması olabilir.'],
   ['fcv', 'Pack Flow Control Valve', 'Paket akış kontrol valfi', ['valve', { r: 0.080116 }], [-0.600932, 0.300263, 0], 'Pakete giren hava miktarını ayarlar ve paketi açıp kapatır.']]
    .forEach(([k, en, tr, shape, local, func]) => P({ id: 'pack-' + k, parent: 'packs', ata: '21', en, abbr: k === 'acm' ? 'ACM' : k === 'fcv' ? 'FCV' : '', name: tr, local, shape, func, note: 'Klima paketinin içindedir.' }));

  // ---------- Kargo yangın koruması ----------
  const fwdC = cid('fwd-cargo', 'fwdCargo'), aftC = cid('aft-cargo', 'aftCargo');
  P({ id: 'cgo-smoke', parent: fwdC, ata: '26', en: 'Cargo Smoke Detectors', abbr: '', name: 'Kargo duman dedektörleri', local: [0, 0.6, 0.6], shape: ['smokeDet'], rot: [Math.PI, 0, 0],
    func: 'Kargo bölmesi tavanındaki dedektörler dumanı algılayıp kokpite uyarı verir (çift döngü).', note: 'Dedektör arızası MEL kapsamında kargo yükleme kısıtı getirebilir.' });
  P({ id: 'cgo-bottle', parent: fwdC, ata: '26', en: 'Cargo Fire Extinguishing Bottles', abbr: '', name: 'Kargo yangın söndürme tüpleri', local: [0.800544, 0.2, -0.9], shape: ['tank', { r: 0.18, l: 0.400742, color: 'red' }], inside: true,
    func: 'Kargo yangınında kokpitten boşaltılan halon tüpleri; bir tüp hızlı boşalır, diğeri uzun süre düşük debiyle verir.', note: 'Basınç göstergesi ve son test tarihi kontrol edilir.' });
  P({ id: 'cgo-liner', parent: fwdC, ata: '25', en: 'Cargo Liners and Nets', abbr: '', name: 'Kargo kaplamaları ve ağları', local: [0, 0, 1.0], shape: ['box', { w: 2.0, h: 0.6, d: 0.02, color: 'beige', plain: true }],
    func: 'Yangını bölmede tutan yanmaz kaplamalar ve yükü sabitleyen ağlar.', note: 'Yırtık kaplama yangın sınırlamasını bozar; onarımı limitlere tabidir.' });
  if (G.R > 2.5) P({ id: 'cgo-pdu', parent: aftC, ata: '25', en: 'Cargo Loading System (PDUs and Locks)', abbr: 'PDU', name: 'Kargo yükleme sistemi (PDU ve kilitler)', local: [0, -0.7, 0], shape: ['box', { w: 0.300325, h: 0.100773, d: 0.3, color: 'darkMetal' }],
    func: 'Konteyner ve paletleri hareket ettiren motorlu tekerlekler (PDU) ve onları sabitleyen kilitler.', note: 'Arızalı PDU ve kilitler kargo yükleme gecikmelerine yol açar.' });

  // ---------- Prob ısıtıcıları ----------
  P({ id: 'probeheat', parent: 'pitot', ata: '30', en: 'Probe Heat Elements and Controllers', abbr: 'PROBE HEAT', name: 'Prob ısıtıcıları ve kontrol üniteleri', local: [0, 0, 0.08], shape: ['sensor'],
    func: 'Pitot, statik, AOA ve TAT problarını buzlanmaya karşı ısıtır; ısıtıcı arızası kokpitte uyarı verir.', note: 'Uçuş öncesi uyarı ışıkları ile kontrol edilir; prob kapakları ısıtmadan önce mutlaka çıkarılmalıdır.' });

  COMPONENTS.push(...list);
})();

/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Koşullu muayeneler (ATA 05-51 kapsamı): olay sonrası kontrol edilecek bölgeler ve parçalar.
// Kontrol listeleri geneldir; gerçek işte operatörün AMM 05-51 prosedürleri ve SRM limitleri esas alınır.

// Yıldırım bölgeleri (SAE ARP5414 genel tanımları)
const LTG_ZONES = {
  '1A': { color: 0xe5484d, tr: 'İlk çarpma, kısa tutunma', desc: 'Yıldırımın ilk bağlandığı öndeki uç noktalar: radom/burun, kanat ucu ön kısmı, nasel dudakları, stabilizer uçları.' },
  '1B': { color: 0xf0883e, tr: 'İlk çarpma, uzun tutunma', desc: 'Akımın uzun süre tutunabildiği arka uçlar: kanat ucu arka kenarı, kuyruk konisi, dümen ve elevator uçları.' },
  '2A': { color: 0xf5c84b, tr: 'Sürüklenen çarpma, kısa tutunma', desc: 'Kanal hava akışıyla geriye kayarken yüzeye tekrar tekrar değdiği bölgeler (gövde boyunca, nasel yanları).' },
  '2B': { color: 0xc59af0, tr: 'Sürüklenen çarpma, uzun tutunma', desc: '2A bölgelerinin arkasındaki firar kenarları; akım burada yeniden tutunup uzun süre kalabilir.' },
  '3': { color: 0x58a6ff, tr: 'İletilen akım', desc: 'Doğrudan çarpma beklenmeyen ama akımın yapı içinden geçtiği diğer tüm bölgeler (bağlantı elemanları, yakıt tankları, bonding).' },
};

// Yıldırım bölgesi işaretleri: [bölge, x, y, z, yarıçap]
function lightningMarkers() {
  const w = G.wing, h = G.htail, v = G.vtail, e = G.eng, tz = WING_TIP_Z, ty = WING_TIP_Y, k = G.R / 1.88;
  const out = [['1A', -G.L / 2 + 0.3, fusCenterY(0.3), 0, 1.3 * k], ['1B', ...tailAt(0.4), 0.9 * k]];
  [1, -1].forEach(s => {
    out.push(['1A', w.tipLE, ty, s * tz, 0.9 * k], ['1B', w.tipTE, ty + 0.3, s * tz, 0.8 * k]);
    out.push(['1A', e.x - e.len / 2, e.y, s * e.z, e.r * 1.1], ['2A', e.x + e.len * 0.1, e.y, s * (e.z + e.r * 0.8), e.r * 0.7]);
    out.push(['1A', h.tipLE, h.y + h.span * 0.08, s * (h.rootZ + h.span), 0.6 * k], ['1B', h.tipTE, h.y + h.span * 0.08, s * (h.rootZ + h.span), 0.55 * k]);
    out.push(['2B', wingTE(w.span * 0.75), wingChordY(w.span * 0.75), s * (w.rootZ + w.span * 0.75), 0.7 * k]);
  });
  out.push(['1A', v.topLE, v.topY, 0, 0.7 * k], ['1B', v.topTE, v.topY, 0, 0.7 * k]);
  for (let f = 0.12; f < 0.9; f += 0.12) out.push(['2A', -G.L / 2 + G.L * f, G.R * 0.95 + fusCenterY(G.L * f), 0, 0.55 * k], ['2A', -G.L / 2 + G.L * f, -G.R * 0.95 + fusCenterY(G.L * f), 0, 0.55 * k]);
  return out;
}

const INSPECTIONS = [
  { key: 'lightning', en: 'Lightning Strike', tr: 'Yıldırım çarpması', icon: '⚡',
    intro: 'Yıldırım genellikle bir uç noktadan girip başka bir uçtan çıkar. Amaç giriş/çıkış noktalarını bulmak, yanık ve erime hasarını değerlendirmek ve akımın geçtiği sistemleri kontrol etmektir.',
    match: /radome|ltg-|pitot|static|aoa|tat|nav|strobe|wick|tip|winglet|vor|vhf|tcas|elt|gps|satcom|antenna|fan|cowl|rudder|elev|ail|fuel-ltg|bond|skin|tail-light|tailLight|tail-nav|apu-exh|apuExh/i,
    checklist: [
      'Giriş ve çıkış noktalarını belirle: radom/burun, kanat uçları, nasel dudakları, kuyruk uçları, statik deşarj çubukları.',
      'Yüzeyde yanık izi, erime, küçük delikler ve boya kabarması ara; bağlantı elemanlarında ark izlerine bak.',
      'Radomu (delik, delaminasyon) ve yıldırım saptırıcı şeritleri kontrol et.',
      'Statik deşarj çubuklarını ve kumanda yüzeylerindeki bonding şeritlerini kontrol et; eksik/yanık olanları kaydet.',
      'Kumanda yüzeyi menteşe ve yataklarında ark/kaynama izi ara.',
      'Antenler ve hava verisi problarında hasar ara; sistemlerde arıza mesajı olup olmadığını kontrol et.',
      'Yakıt tankı bölgelerindeki bağlantı elemanlarında ark izi ara.',
      'Yedek manyetik pusula ve elektronik sistemleri (navigasyon, haberleşme) operasyonel olarak test et.',
      'Hasarları SRM limitlerine göre değerlendir; limit dışı hasar için onarım ve kayıt.',
    ] },
  { key: 'bird', en: 'Bird Strike', tr: 'Kuş çarpması', icon: '🐦',
    intro: 'Kuş çarpması çoğunlukla ön yüzeylerde ve motorlarda olur. Çarpma noktası kan veya tüy izinden bulunur; motor yuttuysa iç muayene gerekir.',
    match: /radome|cockpit|windows|wiper|pitot|static|aoa|tat|fan|liner|eng[12LR]?$|boro|slat|krueger|land|nlg|taxi|fwd-bhd|htail|elev/i,
    checklist: [
      'Çarpma noktasını belirle (kan, tüy, kalıntı izleri).',
      'Radomu, ön basınç perdesini ve burun yapısını kontrol et.',
      'Kokpit camlarında çatlak, delaminasyon ve ısıtma arızası ara.',
      'Pitot, statik, AOA ve TAT problarını kontrol et.',
      'Motor: spinner, fan kanatları, giriş dudağı ve akustik kaplamayı kontrol et; motor parametrelerine (titreşim, EGT) bak.',
      'Motor kuş yuttuysa boroskop muayenesi uygula.',
      'Kanat ve kuyruk hücum kenarlarını, slatları ve iniş ışıklarını kontrol et.',
      'İniş takımını ve takım bölmesini kontrol et.',
      'Kalıntıları uygun koruyucu ekipmanla temizle (biyolojik tehlike).',
    ] },
  { key: 'hardlanding', en: 'Hard / Overweight Landing', tr: 'Sert / aşırı ağır iniş', icon: '⬇',
    intro: 'Pilot raporu veya uçuş verisi limit aşımını gösterirse yapılır. Önce ilk aşama muayene; hasar bulunursa daha kapsamlı ikinci aşamaya geçilir.',
    match: /mlg|nlg|wheel|brake|wearpin|fuse|tire|gear-|downlock|wow|keel|skin|pylon|strut|eng[12LR]?$|tank|center|ctr/i,
    checklist: [
      'Uçuş verisinden dikey ivme / iniş hızı değerini al ve limit aşımını teyit et.',
      'Ana ve burun iniş takımlarını kontrol et: dikmeler, yan destekler, tork bağlantıları, sızıntı.',
      'Lastikleri, jantları ve frenleri kontrol et.',
      'Takım bağlantı noktaları ve çevresindeki yapıda çatlak veya deformasyon ara.',
      'Kanat üst ve alt kaplamasında buruşma ve perçin hasarı ara.',
      'Motor pilonlarını ve motor bağlantılarını kontrol et.',
      'Gövde kaplamasında, özellikle kanat-gövde birleşimi ve kuyruk bölgesinde buruşma ara.',
      'Hasar bulunursa ikinci aşama (daha kapsamlı) muayeneye geç.',
    ] },
  { key: 'tailstrike', en: 'Tail Strike', tr: 'Kuyruk sürtmesi (tail strike)', icon: '↘',
    intro: 'Kalkış veya inişte arka gövdenin piste sürtmesi. Arka alt gövde yapısı ve basınç perdesi öncelikli kontrol edilir.',
    match: /tail-skid|skid|aft|outflow|ofv|drain|water|waste|relief|safety|apu|radalt|bhd|bulkhead/i,
    checklist: [
      'Tail skid (varsa) aşınma göstergesini kontrol et.',
      'Arka alt gövde kaplamasında sürtme, göçük ve çizik ara.',
      'İç yapıda (çerçeveler, stringerlar) hasar ara.',
      'Arka basınç perdesini kontrol et.',
      'Arka gövdedeki antenleri, drenaj direklerini, servis panellerini ve outflow valfini kontrol et.',
      'APU erişim kapaklarını ve kuyruk konisini kontrol et.',
    ] },
  { key: 'turbulence', en: 'Severe Turbulence / Limit Exceedance', tr: 'Şiddetli türbülans / limit aşımı', icon: '〰',
    intro: 'Şiddetli türbülans veya hız/yük limiti aşımı sonrası yapı, kumanda yüzeyleri ve kabin donanımı kontrol edilir.',
    match: /pylon|strut|ail|flap|slat|spl|spoiler|rudder|elev|stab|ths|act|cab-bin|bin|galley|trolley|psu|mask|seat|skin/i,
    checklist: [
      'Kanat, yatay ve dikey stabilizer bağlantılarını kontrol et.',
      'Motor pilonlarını ve bağlantılarını kontrol et.',
      'Kumanda yüzeylerini, aktüatörleri ve menteşeleri kontrol et.',
      'Kabin: bagaj dolabı mandalları, tavan panelleri, galley ekipmanı ve trolley kilitleri.',
      'Oksijen maskeleri düştüyse PSU\'ları ve kimyasal jeneratörleri kontrol et/değiştir.',
      'Yaralanma veya kabin hasarı raporlarını değerlendir.',
    ] },
];

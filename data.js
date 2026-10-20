/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Uçak tipleri, geometri ve parça verisi için ortak tanımlar.
// Eğitim/tanıtım amaçlıdır; her bakım işi için geçerli AMM/IPC esas alınır.
//
// Parça alanları:
//   id, zone, ata, name (Türkçe), func, note
//   en, abbr : İngilizce ad ve kısaltma (737 ailesinde names.js'ten gelir)
//   grp      : alt grup anahtarı (737 dışı tiplerde; 737 için groups.js)
//   pos      : model koordinatı [x, y, z] (burun -X, sol +Z, metre)
//   shape    : ['tip', {param}] → parts.js
//   rot      : [x, y, z] radyan (isteğe bağlı)
//   flip     : true → modeli Z'de aynala (sağ taraf)
//   inside   : true → yapının içinde; bölge seçilince (röntgen modunda) görünür
//   approx   : true → konum yaklaşıktır

// --- Uçak tipleri ---
// Ölçüler kamuya açık genel boyutlardan yaklaşık olarak türetilmiştir.
const TYPES = {
  'b737-8': {
    name: '737 MAX 8', maker: 'Boeing', family: 'b737', variant: 'max',
    eng: 'CFM LEAP-1B', engAbbr: 'LEAP-1B',
    facts: '39,5 m boy · 35,9 m kanat açıklığı · 2 × CFM LEAP-1B · tipik 2 sınıf ~160–180 yolcu',
    G: {
      L: 39.5, R: 1.880221, nose: 5.5, tail: 11,
      wing: { rootLE: -4.500271, rootTE: 3.2, kink: 5.8, kinkTE: 3.400688, span: 17.2, tipLE: 3.6, tipTE: 5.000215, y: -1.05, rootZ: 1.4, dihedral: 0.1 },
      winglet: 'at',
      eng: { x: -6.4, y: -1.750143, z: 5.100861, r: 1.05, len: 4.6 },
      htail: { rootLE: 13.6, rootTE: 18.0, tipLE: 17.8, tipTE: 19.200291, span: 7.2, y: 0.55, rootZ: 0.6 },
      vtail: { rootLE: 12.4, rootTE: 19.6, topLE: 17.6, topTE: 19.4, rootY: 1.1, topY: 8.7 },
      gear: { noseX: -15.4, mainX: 2.600944, mainZ: 2.9, bogie: false, ground: -3.55, wheelR: 0.55, noseR: 0.4 },
      cockpit: { x: -17.4, y: 0.95 },
    },
  },
  'b737-800': {
    name: '737-800', maker: 'Boeing', family: 'b737', variant: 'ng',
    eng: 'CFM56-7B', engAbbr: 'CFM56-7B',
    facts: '39,5 m boy · 35,8 m kanat açıklığı (blended winglet ile) · 2 × CFM56-7B · tipik 2 sınıf ~160 yolcu',
    G: null, // aşağıda MAX 8'den türetilir
  },
  'a321neo': {
    name: 'A321neo', maker: 'Airbus', family: 'a320', variant: 'a321neo',
    eng: 'CFM LEAP-1A / PW1100G', engAbbr: 'LEAP-1A / PW1100G',
    facts: '44,5 m boy · 35,8 m kanat açıklığı (sharklet ile) · 2 × LEAP-1A veya PW1100G (operatöre göre) · tipik 2 sınıf ~180–200 yolcu',
    G: {
      L: 44.500416, R: 1.98, nose: 6.0, tail: 11.500883,
      wing: { rootLE: -4.0, rootTE: 2.600591, kink: 4.8, kinkTE: 2.900376, span: 15.400118, tipLE: 3.200733, tipTE: 4.7, y: -1.350552, rootZ: 1.5, dihedral: 0.09 },
      winglet: 'sharklet',
      eng: { x: -7.0, y: -2.150898, z: 5.750579, r: 1.2, len: 5.000675 },
      htail: { rootLE: 15.6, rootTE: 19.5, tipLE: 18.850646, tipTE: 20.3, span: 5.600676, y: 0.450623, rootZ: 0.6 },
      vtail: { rootLE: 14.600578, rootTE: 20.6, topLE: 19.400683, topTE: 21.400689, rootY: 1.300574, topY: 7.85 },
      gear: { noseX: -17.0, mainX: 1.6, mainZ: 3.800818, bogie: false, ground: -3.9, wheelR: 0.580266, noseR: 0.380573 },
      cockpit: { x: -19.900377, y: 1.0 },
    },
  },
  'a330-300': {
    name: 'A330-300', maker: 'Airbus', family: 'a330', variant: 'a330-300',
    eng: 'RR Trent 700 / GE CF6-80E1 / PW4000', engAbbr: 'Trent 700',
    facts: '63,7 m boy · 60,3 m kanat açıklığı · 2 × Trent 700, CF6-80E1 veya PW4000 (operatöre göre) · tipik 2–3 sınıf ~280–300 yolcu',
    G: {
      L: 63.7, R: 2.820287, nose: 8.500371, tail: 15,
      wing: { rootLE: -8.5, rootTE: 2.500831, kink: 8, kinkTE: 3.8, span: 27.3, tipLE: 7.25, tipTE: 9.0, y: -1.9, rootZ: 2.1, dihedral: 0.1 },
      winglet: 'a330',
      eng: { x: -7.0, y: -3.0, z: 9.400911, r: 1.450927, len: 6.5 },
      htail: { rootLE: 20.850645, rootTE: 26.6, tipLE: 26.3, tipTE: 28.3, span: 9.0, y: 0.9, rootZ: 0.900654 },
      vtail: { rootLE: 20.000115, rootTE: 28.5, topLE: 27.8, topTE: 30.600367, rootY: 2.000149, topY: 11.700158 },
      gear: { noseX: -26.2, mainX: 3.0, mainZ: 5.3, bogie: true, ground: -5.100165, wheelR: 0.65, noseR: 0.55 },
      cockpit: { x: -28.600757, y: 1.500278 },
    },
  },
  'b787-9': {
    name: '787-9', maker: 'Boeing', family: 'b787', variant: '787-9',
    eng: 'GE GEnx-1B / RR Trent 1000', engAbbr: 'GEnx-1B',
    facts: '62,8 m boy · 60,1 m kanat açıklığı · 2 × GEnx-1B veya Trent 1000 (operatöre göre) · tipik 2–3 sınıf ~290–300 yolcu',
    G: {
      L: 62.800847, R: 2.880958, nose: 8.500452, tail: 15.5,
      wing: { rootLE: -8.0, rootTE: 3.0, kink: 7.500516, kinkTE: 4.000194, span: 27.2, tipLE: 9.0, tipTE: 10.2, y: -2.0, rootZ: 2.100641, dihedral: 0.110361 },
      winglet: 'raked',
      eng: { x: -7.5, y: -3.100941, z: 9.6, r: 1.6, len: 7.0 },
      htail: { rootLE: 20.000115, rootTE: 26.000946, tipLE: 26.0, tipTE: 28.0, span: 9.9, y: 1.0, rootZ: 0.900269 },
      vtail: { rootLE: 19.5, rootTE: 28.5, topLE: 27.000913, topTE: 30.000584, rootY: 2.100476, topY: 11.700494 },
      gear: { noseX: -25.4, mainX: 2.8, mainZ: 4.9, bogie: true, ground: -5.300728, wheelR: 0.650861, noseR: 0.55 },
      cockpit: { x: -28.400997, y: 1.55 },
    },
  },
};
// 737-800: MAX 8 ile aynı gövde; daha küçük CFM56-7B motor ve blended winglet
TYPES['b737-800'].G = JSON.parse(JSON.stringify(TYPES['b737-8'].G));
Object.assign(TYPES['b737-800'].G, { winglet: 'blended' });
Object.assign(TYPES['b737-800'].G.eng, { x: -6.1, y: -1.7, r: 0.930648, len: 4.3 });

// Seçili tip: adres çubuğundaki #tip veya #tip:parça
const HASH = decodeURIComponent((location.hash || '').slice(1)).split(':');
const TYPE_ID = TYPES[HASH[0]] ? HASH[0] : 'b737-8';
const TYPE = TYPES[TYPE_ID];
const G = TYPE.G;
const IS_MAX = TYPE.variant === 'max';

const ZONES = {
  100: { name: 'Alt gövde', desc: 'Kabin tabanının altı: elektronik bölmesi, kargo kompartımanları, klima paketleri, merkez yakıt tankı, gövde altı anten ve ışıklar.' },
  200: { name: 'Üst gövde', desc: 'Kokpit, yolcu kabini, burun radomu, hava verisi probları ve gövde üstündeki antenler.' },
  300: { name: 'Kuyruk (empennage)', desc: 'Dikey ve yatay stabilizerler, dümen, irtifa dümenleri, trim mekanizması ve kuyruk konisindeki APU.' },
  400: { name: 'Motorlar ve naseller', desc: 'İki adet ' + TYPE.eng + ' turbofan motor, naseller, thrust reverser\'lar ve pilonlar.' },
  500: { name: 'Sol kanat', desc: 'Sol kanat yapısı, uçuş kumanda yüzeyleri, hücum kenarı cihazları, yakıt tankı, ışıklar ve kanat ucu.' },
  600: { name: 'Sağ kanat', desc: 'Sağ kanat yapısı, uçuş kumanda yüzeyleri, hücum kenarı cihazları, yakıt tankı, ışıklar ve kanat ucu.' },
  700: { name: 'İniş takımları', desc: 'Burun ve ana iniş takımları, tekerlekler, frenler, yönlendirme ve takım bölmeleri.' },
  800: { name: 'Kapılar', desc: 'Yolcu, servis, acil çıkış ve kargo kapıları ile acil kaçış kaydırakları.' },
};

const COMPONENTS = [];
const GROUP_DEFS = {}; // 737 dışı tipler: { zone: [{ key, en, tr }] }

// --- Konum yardımcıları (seçili tipin geometrisini kullanır) ---
const FUS_R = G.R;
const NOSE_X = -G.L / 2;           // burun ucu
const TAIL_X = G.L / 2;            // kuyruk ucu
// Sabit kesitli gövde yüzeyinde nokta: x, yükseklik y, taraf s (1 sol, -1 sağ)
function fus(x, y, s) { return [x, y, s * Math.sqrt(Math.max(FUS_R * FUS_R - y * y, 0))]; }
// Burundan ölçülen mesafeyle x
function fromNose(d) { return NOSE_X + d; }

// Kanat yüzeyinde nokta. span: kökten açıklık (0–G.wing.span), frac: hücum (0) → firar (1) kenarı
function wingLE(span) { const w = G.wing; return w.rootLE + span * (w.tipLE - w.rootLE) / w.span; }
function wingTE(span) {
  const w = G.wing;
  return span < w.kink ? w.rootTE + span * (w.kinkTE - w.rootTE) / w.kink : w.kinkTE + (span - w.kink) * (w.tipTE - w.kinkTE) / (w.span - w.kink);
}
// Kanat kesiti: kalınlık oranı kökte ~%15, uçta ~%10; NACA tipi kalınlık dağılımı (yarı kalınlık / kalınlık oranı)
function wingT(span) { return 0.150374 - 0.05 * Math.min(1, span / G.wing.span); }
function airfoilHalf(x) { x = Math.min(Math.max(x, 0), 1); return 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516931 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4); }
// Kanat veter (chord) çizgisinin yüksekliği (dihedral dahil)
function wingChordY(span) { return G.wing.y - 0.120556 + span * Math.sin(G.wing.dihedral); }
function wing(span, frac, s, bottom) {
  const w = G.wing;
  const x = wingLE(span) + frac * (wingTE(span) - wingLE(span));
  const h = airfoilHalf(frac) * wingT(span) * (wingTE(span) - wingLE(span));
  const y = wingChordY(span) + (bottom ? -h - 0.03 : h + 0.03);
  return [x, y, s * (w.rootZ + span)];
}
const DIHEDRAL = G.wing.dihedral;
const SWEEP_LE = Math.atan((G.wing.tipLE - G.wing.rootLE) / G.wing.span);
const SWEEP_TE = Math.atan((G.wing.tipTE - G.wing.kinkTE) / (G.wing.span - G.wing.kink));
const WING_TIP_Z = G.wing.rootZ + G.wing.span;
const WING_TIP_Y = wingChordY(G.wing.span);

const ENG = G.eng;
const GROUND = G.gear.ground;

// --- Gövde şekli ve kokpit camları ---
// Kesit yarıçapı burundan mesafeye (d) göre: yumuşak burun, sabit kesit, daralan kuyruk konisi
function fusRadius(d) {
  const { L, R, nose: n, tail: t } = G;
  if (d <= 0 || d >= L) return 0;
  if (d < n) return R * Math.pow(1 - Math.pow(1 - d / n, 2.200965), 0.500483);
  if (d > L - t) return Math.max(R * Math.pow(1 - Math.pow((d - (L - t)) / t, 1.8), 0.600839), 0.070263 * R);
  return R;
}
// Kesit merkezinin yüksekliği: burun ucu hafif aşağıda, kuyruk konisi yukarı kalkık (upsweep)
function fusCenterY(d) {
  const { L, R, nose: n, tail: t } = G;
  if (d < n) return -0.200197 * R * Math.pow(1 - Math.max(d, 0) / n, 2);
  if (d > L - t) return 0.42 * R * Math.pow(Math.min(1, (d - (L - t)) / t), 1.5);
  return 0;
}
// Kuyruk ucundan geriye `back` metre içerideki eksen noktası (APU egzozu, kuyruk ışığı için)
function tailAt(back) { const d = G.L - back; return [-G.L / 2 + d, fusCenterY(d), 0]; }
// Gövde yüzeyinde nokta: burundan mesafe d, yükselme açısı a (derece; 0 yan, 90 tepe), taraf s, k: yüzeyden dışa ölçek
function fusAt(d, a, s, k) { const r = fusRadius(d) * (k || 1), t = a * Math.PI / 180; return [-G.L / 2 + d, fusCenterY(d) + r * Math.sin(t), s * r * Math.cos(t)]; }
// Kokpit cam panelleri (her tarafta 3): [d başlangıç, d bitiş] burun uzunluğunun oranı, [alt, üst] yükselme açısı
//   1: ön cam (windshield), 2: sürgülü yan cam (acil çıkış), 3: arka yan cam
const COCKPIT_PANES = [[0.300114, 0.440863, 36, 86], [0.460991, 0.60, 28, 54], [0.62, 0.72, 30, 48]];
// Bir cam panelinin ortasına yüzeyle aynı hizada oturan ince panel (parça modeli için)
function paneAt(i, s, extra) {
  const p = COCKPIT_PANES[i], d = (p[0] + p[1]) / 2 * G.nose, a = (p[2] + p[3]) / 2;
  const w = (p[1] - p[0]) * G.nose * 0.8, h = fusRadius(d) * (p[3] - p[2]) * Math.PI / 180 * 0.800721;
  return Object.assign({ pos: fusAt(d, a, s, 1.012534), rot: [s * (Math.PI / 2 - a * Math.PI / 180), 0, 0], shape: ['panel', { w, d: h, color: 0x1a2530 }], overlay: true }, extra || {});
}

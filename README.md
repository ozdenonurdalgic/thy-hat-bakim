# Hat Bakım Görüntüleyici + Bakım Takip (demo)

Canlı adres: https://b737-hat-bakim.ozden-onur-dalgic.workers.dev

Eğitim ve tanıtım amaçlıdır. Bakım işlerinde geçerli AMM, IPC ve MEL esas alınır. Takip demosundaki tüm veriler hayalidir.

## Sayfalar

- `index.html` — 3D uçak görüntüleyici. Tipler: 737 MAX 8, 737-800, A321neo, A330-300, 787-9.
  Doğrudan bağlantı: `index.html#a321neo` veya bir parçaya `index.html#a321neo:landL`.
- `takip.html` — Bakım takip demosu (filo, arıza/MEL, planlı bakım, ömürlü parçalar, kayıt geçmişi, ürün mimarisi).
  Veriler tarayıcıda (`localStorage`) saklanır; görüntüleyici aynı kayıtları parça kartında gösterir.

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `data.js` | Uçak tipleri (`TYPES`), geometri, bölgeler, konum yardımcıları |
| `data-fuselage.js`, `data-tail-engine.js`, `data-wings.js`, `data-gear-doors.js` | 737 ailesi parçaları |
| `data-common.js` | Diğer tipler için ortak motor / kanat / takım / kapı üreticileri ve alt grup tanımı |
| `data-a320.js`, `data-a330.js`, `data-b787.js` | A321neo, A330-300, 787-9 parçaları |
| `data-cabin.js` | Kabin yerleşimi (koltuk blokları, sıra aralığı) ve kabin montajları + alt parçaları |
| `data-systems.js`, `data-systems2.js`, `data-systems3.js` | Ortak sistem kataloğu: servis noktaları, yapı, kokpit, elektrik/hidrolik/klima, yakıt, kumanda, motor, APU, takım, kapı alt parçaları, aviyonik LRU'lar |
| `inspections.js` | Koşullu muayeneler (ATA 05-51): yıldırım bölgeleri, kontrol listeleri |
| `geom.js` | Airfoil kesitli kanat/kuyruk/winglet ve gövde geometrisi |
| `model-engine-gear.js`, `model-cabin.js` | Motor, iniş takımı ve kabin görselleri |
| `parts-cabin.js` | Kabin, acil durum ve sistem ekipmanı şekilleri |
| `names.js` | İngilizce adlar, kısaltmalar, ATA chapter başlıkları |
| `groups.js` | Zone altındaki alt gruplar (737 için id listesi; diğerlerinde parçanın `grp` alanı) |
| `parts.js` | Parça şekil kütüphanesi (temsili 3D modeller) |
| `model.js` | Seçili tipin geometrisinden uçak modelini üretir |
| `app.js`, `style.css` | Görüntüleyici arayüzü |
| `tracker-data.js`, `tracker.js`, `tracker-views.js`, `tracker.css` | Takip demosu |

## Alt parçalar

Bir parçayı başka bir parçanın altına bağlamak için `parent: '<id>'` verin; konum `local: [dx, dy, dz]` ile ebeveyne göre yazılabilir.
Bölge, grup ve ATA ebeveynden miras alınır. Uçak modelinde zaten görünen parçalar (`overlay: true` veya `surface` şekli) yalnızca seçilince çizilir.

## Parça ekleme

İlgili `data-*.js` dosyasına bir nesne ekleyin:

```js
{ id: 'ornek', zone: 100, grp: 'avion', ata: '24', en: 'Example Unit', abbr: 'EU', name: 'Örnek ünite',
  pos: [x, y, z], shape: ['box', { w: 0.4, h: 0.3, d: 0.3 }], inside: true, approx: true,
  func: 'Ne işe yarar', note: 'Konum / not' }
```

Eksenler: burun −X, yukarı +Y, sol kanat +Z (metre). `fromNose(d)` burundan mesafeyi x'e çevirir; `wing(span, frac, side)` ve `fus(x, y, side)` yüzey üzerinde nokta verir.

Resmi alt bölge numaraları (AMM Chapter 06) öğrenildiğinde `groups.js` / `GROUP_DEFS` içindeki gruplara `sub: '711'` gibi eklenebilir; panelde otomatik görünür.

## Yayınlama

```sh
npx wrangler@3 deploy --name b737-hat-bakim --assets . --compatibility-date 2024-09-23
```

Not: `*.pages.dev` adresi bazı Türkiye ağlarında açılmıyor; Worker adresi (`*.workers.dev`) kullanılıyor.

## Çevrimdışı uygulama (PWA)

- three.js r147 `vendor/three/` altında; dışarıya istek yoktur.
- `manifest.webmanifest` + `sw.js`: ilk açılışta tüm dosyalar önbelleğe alınır, sonra internet olmadan çalışır. Tablette "Ana ekrana ekle" ile uygulama gibi açılır (HTTPS ya da localhost gerekir; `file://` altında service worker çalışmaz).
- Dosya ekleyip değiştirince: `node scripts/sw-assets.mjs` (önbellek listesini ve sürümü yeniler).
- Tablet (iPad, Android), masaüstü (Windows, macOS) ve iç ağ sunucusu paketleri: `paket/KURULUM.md`.

## Hazırlayanlar ve lisans

Liva Nur Maden · Ozden Onur Dalgic. Telif ve kullanım koşulları: `LICENSE`; üçüncü taraf bileşenler: `THIRD_PARTY_NOTICES.md`.

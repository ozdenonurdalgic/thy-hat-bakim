# Hat Bakım Görüntüleyici — Kurum İçi Kurulum Rehberi

Hazırlayanlar: **Liva Nur Maden, Ozden Onur Dalgic** · © 2026 · Kullanım koşulları: `LICENSE`

Uygulama tamamen çevrimdışı çalışır: sunucuya, buluta ya da internete bağlanmaz, kişisel veri toplamaz,
analitik veya izleme kodu içermez. Bakım takip demosunun kayıtları yalnızca cihazın kendi tarayıcı
deposunda (localStorage) tutulur.

Aynı kod tabanından dört kurulum yolu vardır; hepsi `ucak-liva/` klasöründen üretilir.

| Yol | Hedef | Çıktı | Kurum tarafında gereken |
| --- | --- | --- | --- |
| 1. İç ağ web sunucusu | Tüm cihazlar (tarayıcı) | Statik dosyalar / Docker imajı | Bir iç web sunucusu (nginx, IIS) |
| 2. Tablet: iPad | iPadOS | Xcode projesi | Apple Developer Enterprise ya da Apple Business Manager + MDM |
| 3. Tablet: Android | Android | APK / AAB | İmza anahtarı + MDM (Intune, Workspace ONE vb.) |
| 4. Masaüstü | Windows, macOS | zip / kurulum sihirbazı / dmg | Kurum kod imzalama sertifikası (önerilir) |

Ortak hazırlık: Node.js 20+. Uygulama dosyalarında değişiklik yapıldıysa önce `node scripts/sw-assets.mjs`.

---

## 1. İç ağ web sunucusu (en hızlı yol)

Tarayıcıdan açılır; tablette "Ana ekrana ekle" ile uygulama gibi kullanılır ve ilk açılıştan sonra
ağsız çalışır (PWA). Service worker için **HTTPS** gerekir (iç sertifika yeterlidir).

**Docker:**
```sh
node paket/web-kopyala.mjs paket/sunucu/www
docker build -t hat-bakim paket/sunucu
docker run -d -p 8080:80 hat-bakim
```

**nginx (Docker'sız):** `node paket/web-kopyala.mjs /usr/share/nginx/html`, sonra `paket/sunucu/nginx.conf`.

**IIS:** `node paket/web-kopyala.mjs C:\inetpub\hat-bakim`, `paket/sunucu/web.config` dosyasını aynı
klasöre kopyalayın ve bir site olarak tanımlayın (`.webmanifest` MIME türü bu dosyada tanımlıdır).

## 2. iPad

```sh
cd paket/mobil
npm install
npm run ios          # dosyaları eşitler ve projeyi Xcode'da açar
```
Xcode'da: *Signing & Capabilities* → kurumun takımı (Team) ve gerekirse paket kimliği
(`tr.dalgicmaden.hatbakim`) seçilir → *Product › Archive* → *Distribute App* → **Enterprise** ya da
**Custom App (Apple Business Manager)** → MDM ile dağıtım. App Store gerekmez.

## 3. Android

```sh
cd paket/mobil
npm install
npm run apk          # test için: android/app/build/outputs/apk/debug/app-debug.apk
```
Dağıtım için kurumun imza anahtarıyla imzalı sürüm: Android Studio'da `paket/mobil/android` açılır →
*Build › Generate Signed App Bundle / APK* → çıktı MDM'e (Intune vb.) yüklenir. JDK 21 gerekir.

## 4. Masaüstü (Windows / macOS)

```sh
cd paket/masaustu
npm install
npm run win          # Windows x64 taşınabilir zip: dist/Hat Bakım-1.0.0-win.zip
npm run win-kurulum  # Windows kurulum sihirbazı (Windows makinede ya da Rosetta'lı Mac'te)
npm run mac          # macOS dmg + zip
```
Uygulama içindeki dosyalar `app://` adresinden sunulur ve tüm http/https istekleri kabukta engellenir.
SmartScreen / Gatekeeper uyarısını kaldırmak için çıktılar kurumun kod imzalama sertifikasıyla
imzalanmalıdır (`CSC_LINK`, `CSC_KEY_PASSWORD` ortam değişkenleri ya da kurumun kendi imzalama
aracı). MSI/Intune paketi gerekiyorsa zip içeriği doğrudan paketlenebilir.

---

## Güvenlik özeti (BT güvenlik değerlendirmesi için)

- Dış bağımlılık: yalnızca three.js r147 (MIT), pakete gömülü (`vendor/three/`). CDN kullanılmaz.
- Ağ: uygulama hiçbir dış adrese istek göndermez; masaüstü kabuğu dış istekleri ayrıca engeller.
- İçerik güvenliği: `nginx.conf` içindeki Content-Security-Policy yalnız aynı kaynağa izin verir.
- Veri: yalnızca cihazdaki tarayıcı deposu; sunucu tarafı veri tabanı yoktur.
- Kişisel veri, çerez, analitik: yok.

## Sorumluluk

Eğitim ve tanıtım amaçlıdır. Modeller temsilidir; bakım işlerinde geçerli AMM, IPC ve MEL esas alınır.

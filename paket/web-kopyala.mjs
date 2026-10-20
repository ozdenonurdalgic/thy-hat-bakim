/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Uygulama dosyalarını bir paketleme klasörüne kopyalar: node web-kopyala.mjs <hedef>
// Liste sw.js'ten okunur (önce scripts/sw-assets.mjs çalıştırılır), lisans dosyaları da eklenir.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dest = resolve(process.argv[2] || 'www');
execFileSync('node', [join(root, 'scripts/sw-assets.mjs')], { stdio: 'inherit' });
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
const files = JSON.parse(sw.slice(sw.indexOf('const ASSETS = ') + 15, sw.indexOf('];', sw.indexOf('const ASSETS = ')) + 1))
  .filter(f => f !== './')
  .concat('sw.js', 'LICENSE', 'AUTHORS', 'THIRD_PARTY_NOTICES.md', 'vendor/three/LICENSE');

rmSync(dest, { recursive: true, force: true });
for (const f of files) {
  mkdirSync(dirname(join(dest, f)), { recursive: true });
  cpSync(join(root, f), join(dest, f));
}
console.log(`${files.length} dosya → ${dest}`);

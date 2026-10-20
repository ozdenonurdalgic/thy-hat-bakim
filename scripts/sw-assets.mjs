/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// sw.js.in → sw.js: önbelleğe alınacak dosya listesini ve içerik özetinden sürümü yazar.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const skip = new Set(['.wrangler', 'scripts', 'paket', 'node_modules', '.yayin', 'wrangler.jsonc', '.git', 'sw.js', 'sw.js.in', 'README.md', 'LICENSE', 'AUTHORS', 'THIRD_PARTY_NOTICES.md', '.gitignore', '.DS_Store']);
const files = [];
(function walk(dir) {
  for (const n of readdirSync(dir).sort()) {
    if (skip.has(n)) continue;
    const p = join(dir, n);
    statSync(p).isDirectory() ? walk(p) : files.push(relative(root, p));
  }
})(root);

const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(root, f)));
const out = readFileSync(join(root, 'sw.js.in'), 'utf8')
  .replace('__VERSION__', hash.digest('hex').slice(0, 10))
  .replace('__ASSETS__', JSON.stringify(['./', ...files], null, 2));
writeFileSync(join(root, 'sw.js'), out);
console.log(`sw.js: ${files.length} dosya`);

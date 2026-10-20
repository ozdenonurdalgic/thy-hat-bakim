/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Bakım takip demosu: durum, hesaplamalar, filo ve arıza ekranları.
// Veriler yalnızca bu tarayıcıda saklanır (gerçek bir üründe sunucu tarafı veritabanı kullanılır).

const STORE_KEY = 'mt-demo-v1';
const USER = 'Teknisyen (demo)';
let S = load();
save(); // ilk açılışta da kaydet: 3D görüntüleyici bu kayıtları okur

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (s && s.version === 1) return s;
  } catch (e) {}
  return Object.assign(buildSeed(Date.now()), { clock: 0 });
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) {} }
function now() { return Date.now() + (S.clock || 0); }

// --- Biçimlendirme ---
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]); }
function fmtDate(iso) { const d = new Date(iso); return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }) + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); }
function fmtDay(iso) { return new Date(iso).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }); }
function fmtLeft(ms) {
  const neg = ms < 0, a = Math.abs(ms), d = Math.floor(a / DAY), h = Math.floor((a % DAY) / HOUR);
  const t = d > 0 ? `${d} g ${h} sa` : `${h} sa ${Math.floor((a % HOUR) / 60000)} dk`;
  return neg ? `${t} geçti` : t;
}
function num(n) { return Math.round(n).toLocaleString('tr-TR'); }
function ac(reg) { return S.fleet.find(a => a.reg === reg); }
function ataName(a) { return T_ATA[a] ? `ATA ${a} · ${T_ATA[a]}` : `ATA ${a}`; }

// --- Hesaplamalar ---
function melDue(d) {
  if (!d.mel) return null;
  const c = MEL_CATS[d.mel.cat];
  return c.days ? new Date(d.mel.at).getTime() + c.days * DAY : null;
}
// Kalan süreye göre önem: 'over' | 'crit' | 'warn' | 'ok'
function urgency(ms, warnMs) {
  if (ms == null) return 'ok';
  if (ms < 0) return 'over';
  if (ms < DAY) return 'crit';
  return ms < (warnMs || 3 * DAY) ? 'warn' : 'ok';
}
function acStatus(a) {
  const ds = S.defects.filter(d => d.reg === a.reg && d.status !== 'closed');
  if (ds.some(d => d.status === 'open' && d.aog)) return { key: 'aog', label: 'AOG', desc: 'Yerde — uçuşa elverişsiz' };
  if (ds.some(d => d.status === 'deferred' && melDue(d) != null && melDue(d) < now())) return { key: 'aog', label: 'MEL süresi doldu', desc: 'Ertelenmiş arıza süresi aşıldı' };
  if (ds.some(d => d.status === 'open')) return { key: 'open', label: 'İnceleme gerekli', desc: 'Açık arıza değerlendirilmeli' };
  if (ds.some(d => d.status === 'deferred')) return { key: 'mel', label: 'MEL ile uçuşa elverişli', desc: 'Ertelenmiş arıza var' };
  return { key: 'ok', label: 'Uçuşa elverişli', desc: 'Açık kayıt yok' };
}
// Planlı görev: hangi sınır önce dolarsa o (gün cinsinden tahmini kalan)
function taskDue(t) {
  const tpl = TASK_TEMPLATES.find(x => x.key === t.key), a = ac(t.reg), e = tpl.every, out = [];
  const lastAt = new Date(t.last.at).getTime();
  if (e.hours) out.push({ unit: 'sa', left: (lastAt + e.hours * HOUR - now()) / HOUR, days: (lastAt + e.hours * HOUR - now()) / DAY, frac: (now() - lastAt) / (e.hours * HOUR) });
  if (e.days) out.push({ unit: 'gün', left: (lastAt + e.days * DAY - now()) / DAY, days: (lastAt + e.days * DAY - now()) / DAY, frac: (now() - lastAt) / (e.days * DAY) });
  if (e.fh) { const left = t.last.fh + e.fh - a.fh; out.push({ unit: 'FH', left, days: left / a.util.fh, frac: (a.fh - t.last.fh) / e.fh }); }
  if (e.fc) { const left = t.last.fc + e.fc - a.fc; out.push({ unit: 'FC', left, days: left / a.util.fc, frac: (a.fc - t.last.fc) / e.fc }); }
  out.sort((x, y) => x.days - y.days);
  return Object.assign({ tpl, all: out }, out[0]);
}
function llpDue(l) {
  const a = ac(l.reg), out = [];
  if (l.limit.date) { const days = (new Date(l.limit.date).getTime() - now()) / DAY; out.push({ text: fmtDay(l.limit.date), left: `${num(days)} gün`, days }); }
  if (l.limit.fc) { const used = l.used.fc + (a.fc - l.baseFc); const left = l.limit.fc - used; out.push({ text: `${num(used)} / ${num(l.limit.fc)} FC`, left: `${num(left)} FC`, days: left / a.util.fc, frac: used / l.limit.fc }); }
  out.sort((x, y) => x.days - y.days);
  return Object.assign({ all: out }, out[0]);
}

function logAudit(reg, ref, text) { S.audit.unshift({ at: new Date(now()).toISOString(), by: USER, reg, ref, text }); }

// --- Görünüm altyapısı ---
const view = document.getElementById('view');
const drawer = document.getElementById('drawer');
const drawerBody = document.getElementById('drawer-body');
let tab = 'fleet';
const filters = { status: 'active', reg: '' };
try { tab = localStorage.getItem('mt-tab') || 'fleet'; } catch (e) {}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2600);
}
function openDrawer(html) { drawerBody.innerHTML = html; drawer.hidden = false; }
function closeDrawer() { drawer.hidden = true; drawerBody.innerHTML = ''; }
drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('[data-close]')) closeDrawer(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });

function render() {
  document.querySelectorAll('.tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  view.innerHTML = (VIEWS[tab] || VIEWS.fleet)();
}
document.querySelector('.tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  tab = b.dataset.tab; try { localStorage.setItem('mt-tab', tab); } catch (err) {}
  render();
});
document.getElementById('reset').addEventListener('click', () => {
  S = Object.assign(buildSeed(Date.now()), { clock: 0 }); save(); render(); toast('Demo verisi baştan yüklendi');
});

const VIEWS = {};

// --- Filo ---
VIEWS.fleet = () => {
  const active = S.defects.filter(d => d.status !== 'closed');
  const st = S.fleet.map(acStatus);
  const melSoon = S.defects.filter(d => d.status === 'deferred' && melDue(d) != null && melDue(d) - now() < 2 * DAY).length;
  const tasksSoon = S.tasks.filter(t => taskDue(t).days < 1).length;
  const kpi = (n, label, tone, hint) => `<div class="kpi ${tone || ''}"><b>${n}</b><span>${label}</span>${hint ? `<small>${hint}</small>` : ''}</div>`;
  return `
  <section class="kpis">
    ${kpi(S.fleet.length, 'Uçak')}
    ${kpi(st.filter(s => s.key === 'ok' || s.key === 'mel').length, 'Uçuşa elverişli', 'ok', `${st.filter(s => s.key === 'mel').length} tanesi MEL ile`)}
    ${kpi(st.filter(s => s.key === 'aog').length, 'AOG', st.some(s => s.key === 'aog') ? 'over' : '')}
    ${kpi(active.filter(d => d.status === 'open').length, 'Açık arıza', 'warn')}
    ${kpi(melSoon, 'MEL bitişi < 48 sa', melSoon ? 'crit' : '')}
    ${kpi(tasksSoon, 'Görev < 24 sa', tasksSoon ? 'warn' : '', 'Planlı bakım sekmesinde')}
  </section>
  <div class="sim">
    <span>Simülasyon saati: <b>${fmtDate(new Date(now()).toISOString())}</b>${S.clock ? ` <small>(+${num(S.clock / DAY)} gün)</small>` : ''}</span>
    <button class="btn small" data-act="advance">Bir gün ilerlet</button>
    <small class="muted">Filo bir günlük uçuş yapar: FH/FC sayaçları artar, MEL ve görev süreleri azalır.</small>
  </div>
  <section class="cards">
    ${S.fleet.map((a, i) => {
      const s = st[i], ds = active.filter(d => d.reg === a.reg);
      const next = S.tasks.filter(t => t.reg === a.reg).map(taskDue).sort((x, y) => x.days - y.days)[0];
      return `<button class="ac-card st-${s.key}" data-ac="${a.reg}">
        <div class="ac-top"><span class="reg">${a.reg}</span><span class="pill st-${s.key}">${s.label}</span></div>
        <div class="ac-type">${T_TYPES[a.type]} · ${a.base}</div>
        <dl class="ac-nums"><div><dt>FH</dt><dd>${num(a.fh)}</dd></div><div><dt>FC</dt><dd>${num(a.fc)}</dd></div>
          <div><dt>Açık</dt><dd>${ds.filter(d => d.status === 'open').length}</dd></div><div><dt>MEL</dt><dd>${ds.filter(d => d.status === 'deferred').length}</dd></div></dl>
        <div class="ac-next">Sıradaki: ${esc(next.tpl.name)} · <span class="u-${urgency(next.days * DAY)}">${next.days < 0 ? 'gecikti' : '~' + (next.days < 1 ? num(next.days * 24) + ' sa' : num(next.days) + ' gün')}</span></div>
      </button>`;
    }).join('')}
  </section>`;
};

function acDrawer(reg) {
  const a = ac(reg), s = acStatus(a);
  const ds = S.defects.filter(d => d.reg === reg && d.status !== 'closed');
  const ts = S.tasks.filter(t => t.reg === reg).map(t => Object.assign({ t }, taskDue(t))).sort((x, y) => x.days - y.days);
  openDrawer(`
    <h2>${a.reg} <span class="pill st-${s.key}">${s.label}</span></h2>
    <p class="muted">${T_TYPES[a.type]} · MSN ${a.msn} (hayali) · Üs: ${a.base} · ${num(a.fh)} FH / ${num(a.fc)} FC</p>
    <div class="row"><a class="btn" href="${viewerLink(a.type)}">3D modelde aç</a><button class="btn" data-act="new-defect" data-reg="${a.reg}">Arıza kaydet</button><button class="btn" data-act="flight" data-reg="${a.reg}">Uçuş ekle (+${a.util.fh / a.util.fc < 4 ? '2' : '7'} FH, +1 FC)</button></div>
    <h3>Açık ve ertelenmiş arızalar (${ds.length})</h3>
    ${ds.length ? `<ul class="mini-list">${ds.map(d => defectLine(d)).join('')}</ul>` : '<p class="muted">Açık kayıt yok.</p>'}
    <h3>Planlı görevler</h3>
    <ul class="mini-list">${ts.map(x => `<li><span>${esc(x.tpl.name)}</span><span class="u-${urgency(x.days * DAY)}">${x.days < 0 ? 'Gecikti' : 'Kalan ' + num(x.left) + ' ' + x.unit}</span></li>`).join('')}</ul>`);
}
function defectLine(d) {
  const due = melDue(d);
  return `<li><button class="link-row" data-defect="${d.id}"><span class="mono">${d.id}</span> ${esc(d.title)}</button>
    <span>${d.status === 'deferred' ? `<span class="pill mel">MEL ${d.mel.cat}</span> <span class="u-${urgency(due == null ? null : due - now())}">${due == null ? 'Maddeye göre' : fmtLeft(due - now())}</span>` : `<span class="pill ${d.aog ? 'st-aog' : 'st-open'}">${d.aog ? 'AOG' : 'Açık'}</span>`}</span></li>`;
}

// --- Arızalar ve MEL ---
VIEWS.defects = () => {
  let list = S.defects.slice();
  if (filters.status === 'active') list = list.filter(d => d.status !== 'closed');
  else if (filters.status !== 'all') list = list.filter(d => d.status === filters.status);
  if (filters.reg) list = list.filter(d => d.reg === filters.reg);
  const sortKey = d => d.status === 'open' ? (d.aog ? -2e15 : -1e15) + new Date(d.reported).getTime() : d.status === 'deferred' ? (melDue(d) || 9e15) : 1e16 - new Date(d.closed.at).getTime();
  list.sort((a, b) => sortKey(a) - sortKey(b));
  const opt = (v, l, cur) => `<option value="${v}"${v === cur ? ' selected' : ''}>${l}</option>`;
  return `
  <div class="toolbar">
    <label>Durum <select id="f-status">${[['active', 'Aktif (açık + MEL)'], ['open', 'Açık'], ['deferred', 'Ertelenmiş (MEL)'], ['closed', 'Kapatılmış'], ['all', 'Tümü']].map(([v, l]) => opt(v, l, filters.status)).join('')}</select></label>
    <label>Uçak <select id="f-reg">${opt('', 'Tüm filo', filters.reg)}${S.fleet.map(a => opt(a.reg, a.reg + ' · ' + T_TYPES[a.type], filters.reg)).join('')}</select></label>
    <button class="btn primary" data-act="new-defect">+ Arıza kaydet</button>
  </div>
  <div class="table-wrap"><table class="grid">
    <thead><tr><th>No</th><th>Uçak</th><th>ATA</th><th>Arıza</th><th>Durum</th><th>Bitiş / kalan</th><th></th></tr></thead>
    <tbody>${list.map(d => {
      const due = melDue(d), a = ac(d.reg);
      return `<tr class="${d.status}">
        <td class="mono">${d.id}</td><td><b>${d.reg}</b><br><small>${T_TYPES[a.type]}</small></td><td class="mono">${d.ata}</td>
        <td><button class="link-row" data-defect="${d.id}">${esc(d.title)}</button><br><small class="muted">${fmtDate(d.reported)} · ${esc(d.by)}</small></td>
        <td>${d.status === 'open' ? `<span class="pill ${d.aog ? 'st-aog' : 'st-open'}">${d.aog ? 'AOG' : 'Açık'}</span>` : d.status === 'deferred' ? `<span class="pill mel">MEL kat. ${d.mel.cat}</span>` : '<span class="pill st-ok">Kapatıldı</span>'}</td>
        <td>${d.status === 'deferred' ? (due ? `<span class="u-${urgency(due - now())}">${fmtLeft(due - now())}</span><br><small>${fmtDate(new Date(due).toISOString())}</small>` : 'Maddeye göre') : d.status === 'closed' ? `<small>${fmtDate(d.closed.at)}</small>` : '—'}</td>
        <td>${d.comp ? `<a class="btn small" href="${viewerLink(a.type, d.comp)}" title="Parçayı 3D modelde göster">3D</a>` : ''}</td>
      </tr>`;
    }).join('') || '<tr><td colspan="7" class="muted">Bu filtreye uyan kayıt yok.</td></tr>'}</tbody>
  </table></div>
  <p class="note">MEL kategorileri: ${Object.values(MEL_CATS).map(c => `<b>${c.label}</b> — ${c.desc}`).join(' · ')}. Gerçek kullanımda erteleme koşulları (O) ve (M) prosedürleri ilgili MEL maddesinden uygulanır.</p>`;
};
document.addEventListener('change', e => {
  if (e.target.id === 'f-status') { filters.status = e.target.value; render(); }
  if (e.target.id === 'f-reg') { filters.reg = e.target.value; render(); }
});

function defectDrawer(id) {
  const d = S.defects.find(x => x.id === id), a = ac(d.reg), due = melDue(d);
  openDrawer(`
    <h2><span class="mono">${d.id}</span> · ${esc(d.title)}</h2>
    <p class="muted">${d.reg} · ${T_TYPES[a.type]} · ${esc(ataName(d.ata))}</p>
    <dl class="kv"><dt>Kaydeden</dt><dd>${esc(d.by)} · ${fmtDate(d.reported)}</dd><dt>Açıklama</dt><dd>${esc(d.detail || '—')}</dd>
      ${d.mel ? `<dt>MEL</dt><dd>Kategori ${d.mel.cat} · madde ${esc(d.mel.item)} · ertelenme ${fmtDate(d.mel.at)}${due ? ` · bitiş ${fmtDate(new Date(due).toISOString())} (<span class="u-${urgency(due - now())}">${fmtLeft(due - now())}</span>)` : ''}</dd>` : ''}
      ${d.closed ? `<dt>Yapılan işlem</dt><dd>${esc(d.closed.action)}<br><small>${esc(d.closed.by)} · ${fmtDate(d.closed.at)}</small></dd>` : ''}</dl>
    ${d.comp ? `<p><a class="btn" href="${viewerLink(a.type, d.comp)}">İlgili parçayı 3D modelde göster →</a></p>` : ''}
    ${d.status !== 'closed' ? `
      ${d.status === 'open' ? `<h3>MEL ile ertele</h3>
        <div class="form-row"><label>Kategori <select id="mel-cat">${['B', 'C', 'D', 'A'].map(c => `<option value="${c}">${c} — ${MEL_CATS[c].desc}</option>`).join('')}</select></label>
          <label>MEL maddesi <input id="mel-item" placeholder="örn. 33-41-01"></label></div>
        <button class="btn" data-act="defer" data-id="${d.id}">Ertele</button>` : ''}
      <h3>Kapat (rectification)</h3>
      <textarea id="close-text" rows="3" placeholder="Yapılan işlem ve referans (ör. AMM görev no, değişen parça P/N–S/N)"></textarea>
      <button class="btn primary" data-act="close" data-id="${d.id}">İşlemi kaydet ve kapat</button>` : ''}
    <h3>Geçmiş</h3>
    <ul class="timeline">${d.log.slice().reverse().map(l => `<li><small>${fmtDate(l.at)} · ${esc(l.by)}</small><br>${esc(l.text)}</li>`).join('')}</ul>`);
}

function newDefectDrawer(reg) {
  openDrawer(`
    <h2>Arıza kaydet</h2>
    <div class="form">
      <label>Uçak <select id="nd-reg">${S.fleet.map(a => `<option value="${a.reg}"${a.reg === reg ? ' selected' : ''}>${a.reg} · ${T_TYPES[a.type]}</option>`).join('')}</select></label>
      <label>ATA chapter <select id="nd-ata">${Object.keys(T_ATA).map(k => `<option value="${k}">${k} · ${T_ATA[k]}</option>`).join('')}</select></label>
      <label>Başlık <input id="nd-title" placeholder="örn. Sol iniş ışığı yanmıyor" required></label>
      <label>Açıklama <textarea id="nd-detail" rows="3"></textarea></label>
      <label>Parça kimliği (3D bağlantısı için, isteğe bağlı) <input id="nd-comp" placeholder="örn. landL"></label>
      <label class="check"><input type="checkbox" id="nd-aog"> Uçuşa engel (AOG)</label>
      <button class="btn primary" data-act="save-defect">Kaydet</button>
    </div>`);
}

// --- Eylemler ---
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-ac],[data-defect]');
  if (!b) return;
  if (b.dataset.ac) return acDrawer(b.dataset.ac);
  if (b.dataset.defect) return defectDrawer(b.dataset.defect);
  const act = b.dataset.act, t = now();
  if (act === 'advance') {
    S.clock = (S.clock || 0) + DAY;
    S.fleet.forEach(a => { a.fh += a.util.fh; a.fc += Math.round(a.util.fc); });
    logAudit('—', '—', 'Simülasyon: filo bir günlük uçuş yaptı');
    save(); render(); toast('Bir gün ilerletildi');
  } else if (act === 'flight') {
    const a = ac(b.dataset.reg), fh = a.util.fh / a.util.fc < 4 ? 2 : 7;
    a.fh += fh; a.fc += 1; logAudit(a.reg, '—', `Uçuş eklendi (+${fh} FH, +1 FC)`);
    save(); render(); acDrawer(a.reg); toast('Uçuş eklendi');
  } else if (act === 'new-defect') {
    newDefectDrawer(b.dataset.reg || filters.reg);
  } else if (act === 'save-defect') {
    const title = document.getElementById('nd-title').value.trim();
    if (!title) { document.getElementById('nd-title').focus(); return toast('Başlık girin'); }
    const d = { id: 'D' + (S.nextId++), reg: document.getElementById('nd-reg').value, ata: Number(document.getElementById('nd-ata').value), title,
      detail: document.getElementById('nd-detail').value.trim(), comp: document.getElementById('nd-comp').value.trim() || null,
      aog: document.getElementById('nd-aog').checked, status: 'open', reported: new Date(t).toISOString(), by: USER, log: [] };
    d.log.push({ at: d.reported, by: USER, text: 'Arıza kaydedildi' });
    S.defects.unshift(d); logAudit(d.reg, d.id, 'Arıza kaydedildi — ' + d.title);
    save(); closeDrawer(); render(); toast(`${d.id} kaydedildi`);
  } else if (act === 'defer') {
    const d = S.defects.find(x => x.id === b.dataset.id), cat = document.getElementById('mel-cat').value;
    d.status = 'deferred'; d.aog = false; d.mel = { cat, item: document.getElementById('mel-item').value.trim() || '—', at: new Date(t).toISOString() };
    d.log.push({ at: d.mel.at, by: USER, text: `MEL kategori ${cat} ile ertelendi` }); logAudit(d.reg, d.id, `MEL ${cat} ile ertelendi — ${d.title}`);
    save(); render(); defectDrawer(d.id); toast('Arıza ertelendi');
  } else if (act === 'close') {
    const d = S.defects.find(x => x.id === b.dataset.id), text = document.getElementById('close-text').value.trim();
    if (!text) { document.getElementById('close-text').focus(); return toast('Yapılan işlemi yazın'); }
    d.status = 'closed'; d.closed = { at: new Date(t).toISOString(), by: USER, action: text };
    d.log.push({ at: d.closed.at, by: USER, text: 'Kapatıldı: ' + text }); logAudit(d.reg, d.id, 'Kapatıldı — ' + d.title);
    save(); render(); defectDrawer(d.id); toast(`${d.id} kapatıldı`);
  } else if (act === 'task-done') {
    const tk = S.tasks.find(x => x.id === b.dataset.id), a = ac(tk.reg);
    tk.last = { at: new Date(t).toISOString(), fh: a.fh, fc: a.fc };
    logAudit(a.reg, tk.id, 'Tamamlandı — ' + TASK_TEMPLATES.find(x => x.key === tk.key).name);
    save(); render(); toast('Görev tamamlandı olarak işaretlendi');
  }
});

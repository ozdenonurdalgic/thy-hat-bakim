/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Bakım takip demosu: planlı bakım, ömürlü parçalar, kayıt geçmişi ve ürün mimarisi ekranları.

function bar(frac, u) { return `<div class="bar-track"><div class="bar-fill u-bg-${u}" style="width:${Math.max(2, Math.min(100, frac * 100)).toFixed(0)}%"></div></div>`; }
function regFilter() {
  return `<label>Uçak <select id="f-reg">${['', ...S.fleet.map(a => a.reg)].map(r => `<option value="${r}"${r === filters.reg ? ' selected' : ''}>${r ? r + ' · ' + T_TYPES[ac(r).type] : 'Tüm filo'}</option>`).join('')}</select></label>`;
}

// --- Planlı bakım ---
VIEWS.sched = () => {
  const rows = S.tasks.filter(t => !filters.reg || t.reg === filters.reg).map(t => Object.assign({ t }, taskDue(t))).sort((x, y) => x.days - y.days);
  return `
  <div class="toolbar">${regFilter()}<span class="muted small">Sıralama: en yakın bitiş önce. Birden fazla sınırı olan görevde (ör. FH ve gün) önce dolan esas alınır.</span></div>
  <div class="table-wrap"><table class="grid">
    <thead><tr><th>Uçak</th><th>Görev</th><th>Aralık</th><th>Son yapılış</th><th>Kullanım</th><th>Kalan</th><th></th></tr></thead>
    <tbody>${rows.map(x => {
      const u = urgency(x.days * DAY, 3 * DAY), e = x.tpl.every;
      const interval = [e.hours && `${e.hours} sa`, e.days && `${e.days} gün`, e.fh && `${num(e.fh)} FH`, e.fc && `${num(e.fc)} FC`].filter(Boolean).join(' / ');
      return `<tr><td><b>${x.t.reg}</b><br><small>${T_TYPES[ac(x.t.reg).type]}</small></td>
        <td>${esc(x.tpl.name)}<br><small class="muted">ATA ${String(x.tpl.ata).padStart(2, '0')}</small></td>
        <td class="mono small">${interval}</td>
        <td><small>${fmtDate(x.t.last.at)}${x.t.last.fh ? `<br>${num(x.t.last.fh)} FH / ${num(x.t.last.fc)} FC` : ''}</small></td>
        <td style="min-width:120px">${bar(x.frac, u)}<small>%${num(x.frac * 100)}</small></td>
        <td><span class="u-${u}">${x.days < 0 ? 'Gecikti' : num(x.left) + ' ' + x.unit}</span><br><small class="muted">${x.days < 0 ? '' : '~' + (x.days < 1 ? num(x.days * 24) + ' sa' : num(x.days) + ' gün')}</small></td>
        <td><button class="btn small" data-act="task-done" data-id="${x.t.id}">Tamamlandı</button></td></tr>`;
    }).join('')}</tbody>
  </table></div>
  <p class="note">Aralıklar örnektir. Gerçek görevler ve aralıklar, üreticinin MPD'sinden türetilen ve otorite tarafından onaylanan operatör bakım programından (AMP) alınır. FH/FC tahmini, uçağın günlük ortalama kullanımına göre hesaplanır.</p>`;
};

// --- Ömürlü parçalar ---
VIEWS.llp = () => {
  const rows = S.llps.filter(l => !filters.reg || l.reg === filters.reg).map(l => Object.assign({ l }, llpDue(l))).sort((x, y) => x.days - y.days);
  return `
  <div class="toolbar">${regFilter()}<span class="muted small">Süreli (tarih) ve ömürlü (döngü) parçalar; önce dolan sınır esas alınır.</span></div>
  <div class="table-wrap"><table class="grid">
    <thead><tr><th>Uçak</th><th>Parça</th><th>P/N · S/N</th><th>Sınır</th><th>Kalan</th></tr></thead>
    <tbody>${rows.map(x => {
      const u = urgency(x.days * DAY, 60 * DAY);
      return `<tr><td><b>${x.l.reg}</b></td><td>${esc(x.l.name)}<br><small class="muted">ATA ${x.l.ata}</small></td>
        <td class="mono small">${esc(x.l.pn)}<br>${esc(x.l.sn)}</td>
        <td><small>${x.all.map(a => a.text).join('<br>')}</small>${x.frac != null ? bar(x.frac, u) : ''}</td>
        <td><span class="u-${u}">${x.days < 0 ? 'Süresi doldu' : x.left}</span>${x.all.length > 1 ? `<br><small class="muted">${x.all.slice(1).map(a => a.left).join(' · ')}</small>` : ''}</td></tr>`;
    }).join('')}</tbody>
  </table></div>
  <p class="note">P/N ve S/N değerleri örnektir. Gerçek sistemde parça takıldığında/söküldüğünde (install/remove) kayıt tutulur, sertifikası (ör. EASA Form 1) eklenir ve kullanım uçak sayaçlarından otomatik hesaplanır.</p>`;
};

// --- Kayıt geçmişi ---
VIEWS.log = () => `
  <p class="muted">Her işlem kim tarafından, ne zaman yapıldığıyla kaydedilir. Gerçek bir sistemde bu kayıtlar silinemez ve değiştirilemez (denetim izi).</p>
  <ul class="timeline big">${S.audit.slice(0, 200).map(l => `<li><small>${fmtDate(l.at)} · ${esc(l.by)}${l.reg !== '—' ? ' · ' + l.reg : ''}${l.ref !== '—' ? ' · <span class="mono">' + esc(l.ref) + '</span>' : ''}</small><br>${esc(l.text)}</li>`).join('')}</ul>`;

// --- Ürün mimarisi ---
VIEWS.product = () => `
<article class="doc">
  <h2>Bu demodan profesyonel bir ürüne</h2>
  <p>Bu sayfa, hat bakım takibi için bir ürünün nasıl görünebileceğini gösteren bir örnektir. Gerçek kullanıma girecek bir sistemde aşağıdaki konular zorunlu hale gelir.</p>

  <h3>1. Mevzuat ve onay</h3>
  <ul>
    <li><b>Kurallar:</b> Bakım kuruluşları EASA Part-145 / SHGM SHY-145, uçuşa elverişlilik yönetimi Part-CAMO / SHY-M kapsamındadır. Bakım kayıtlarını tutan yazılım, kuruluşun onaylı prosedürlerine (MOE/CAME) dahil edilmeli ve otoriteye kabul ettirilmelidir.</li>
    <li><b>Elektronik imza:</b> Sertifikalı personelin (B1/B2) kimliği, lisansı, tip yetkisi ve yetki süresi her imzada kontrol edilmelidir.</li>
    <li><b>Denetim izi:</b> Kayıtlar silinemez ve değiştirilemez olmalıdır; düzeltme ancak yeni bir kayıtla yapılabilir.</li>
    <li><b>Onaylı veri:</b> AMM, MEL, IPC gibi dokümanların hangi revizyonunun kullanıldığı kayda geçmelidir.</li>
    <li><b>Kişisel veri:</b> Personel bilgileri KVKK kapsamındadır; veri merkezinin konumu ve yedekleme planlanmalıdır.</li>
  </ul>

  <h3>2. Modüller (önerilen sıra)</h3>
  <ol>
    <li><b>Elektronik teknik log (eTechLog):</b> Arıza kaydı, MEL ertelemesi, kapatma ve CRS (uçuşa salım) imzası. Apronda tablette, internetsiz de çalışmalıdır.</li>
    <li><b>Planlama:</b> AMP görevlerinin FH/FC/takvime göre takibi, iş paketleri ve görev kartları.</li>
    <li><b>Komponent ve LLP takibi:</b> Takma/sökme kayıtları, sertifikalar (Form 1), ömür hesapları.</li>
    <li><b>Malzeme ve takım:</b> Depo, parça talebi, kalibrasyonlu takım takibi.</li>
    <li><b>Güvenilirlik:</b> ATA chapter bazında arıza oranları, tekrarlayan arızalar (repetitive defects), raporlar.</li>
  </ol>

  <h3>3. Teknik mimari (örnek)</h3>
  <ul>
    <li><b>İstemci:</b> Tablet ve masaüstünde çalışan web uygulaması (PWA); çevrimdışı kayıt ve bağlantı gelince eşitleme.</li>
    <li><b>Sunucu:</b> İlişkisel veritabanı (PostgreSQL veya Cloudflare D1), dosya deposu (fotoğraf, sertifika), rol tabanlı yetki ve tek oturum açma (SSO).</li>
    <li><b>Entegrasyonlar:</b> Uçuş operasyon sistemi (FH/FC ve uçuş kayıtları), uçak bakım mesajları (ACARS / CMS), üretici dokümanları (ATA iSpec 2200 / S1000D), ERP ve depo.</li>
    <li><b>Görsel katman:</b> Bu projedeki gibi 3D uçak modeli; arızayı, erişim panelini ve parçayı uçak üzerinde gösterir. Pazarda az bulunan, ayırt edici bir özellik olabilir.</li>
  </ul>

  <h3>4. Pazar</h3>
  <p>Büyük havayolları ve MRO'lar genellikle kapsamlı ticari sistemler kullanır (ör. AMOS, TRAX, Ramco Aviation, IFS Maintenix, CAMP). Bu sistemler güçlü ama pahalı ve karmaşıktır. Yeni bir ürün için daha gerçekçi başlangıç noktaları:</p>
  <ul>
    <li>Küçük ve orta ölçekli operatörler: charter, kargo, iş jetleri, helikopter işletmeleri</li>
    <li>Uçuş okulları ve küçük Part-145 kuruluşları</li>
    <li>Büyük sistemin yanında çalışan yardımcı araçlar: apron için mobil arayüz, eğitim, 3D görselleştirme</li>
  </ul>

  <h3>5. İlk adımlar</h3>
  <ol>
    <li>Sahadaki kullanıcılarla (teknisyen, planlamacı, MCC) görüşüp en çok zaman kaybettikleri işi bulun.</li>
    <li>Tek bir modülle başlayın (ör. eTechLog) ve onu bir pilot kullanıcıyla deneyin.</li>
    <li>Kalite ve otorite gereksinimlerini (prosedür, denetim izi, imza) en baştan tasarıma katın; sonradan eklemek çok zordur.</li>
  </ol>
  <p class="note">Bu demo eğitim amaçlıdır; gerçek bakım kaydı olarak kullanılamaz. Veriler hayalidir ve yalnızca bu tarayıcıda saklanır.</p>
</article>`;

render();

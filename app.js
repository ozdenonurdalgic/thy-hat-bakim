/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Sahne, etkileşim ve yan panel

// Renkler sRGB olarak yorumlansın (aksi halde ortam aydınlatmasıyla soluk görünür)
if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;

const viewer = document.getElementById('viewer');
const panel = document.getElementById('panel');
const label = document.getElementById('label');

// --- Sahne ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f1720);
const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 500);
const SC = G.L / 39.5; // dar gövdeye göre sahne ölçeği
const HOME = { pos: new THREE.Vector3(-38, 18, 34).multiplyScalar(SC), target: new THREE.Vector3(0, 0, 0) };
camera.position.copy(HOME.pos);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
viewer.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 1.5;
controls.maxDistance = 120 * SC;

// Yansımalar için ortam ışığı (oda ortamı)
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 0.5));
const sun = new THREE.DirectionalLight(0xffffff, 0.8);
sun.position.set(-20, 40, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.position.multiplyScalar(SC);
Object.assign(sun.shadow.camera, { left: -30 * SC, right: 30 * SC, top: 30 * SC, bottom: -30 * SC, far: 200 * SC });
scene.add(sun);

const aircraft = buildAircraft();
scene.add(aircraft);
aircraft.children.forEach(m => { m.material.transparent = true; m.userData.base = m.material.color.getHex(); });

// --- Bölge renkleri ---
const ZONE_COLORS = { 100: 0x2fa39a, 200: 0x4f86e0, 300: 0x9a6ee0, 400: 0xe58a3a, 500: 0x4cae54, 600: 0xd2b42e, 700: 0xd86aa8, 800: 0x3cc6e0 };
let zoneColors = true;
try { zoneColors = localStorage.getItem('b737-zone-colors') !== 'off'; } catch (e) {}
const legend = document.createElement('div');
legend.className = 'legend';
viewer.appendChild(legend);
function renderLegend() {
  legend.innerHTML = `<button class="legend-toggle" data-toggle="1">${zoneColors ? 'Renkleri kapat' : 'Zone renkleri'}</button>` + (zoneColors
    ? Object.keys(ZONES).map(z => `<button data-lz="${z}" class="${Number(z) === selectedZone ? 'on' : ''}"><i style="background:#${ZONE_COLORS[z].toString(16).padStart(6, '0')}"></i>${z}<span class="ln"> · ${esc(ZONE_EN[z][0])}</span></button>`).join('')
    : '');
}
legend.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.toggle) {
    zoneColors = !zoneColors;
    try { localStorage.setItem('b737-zone-colors', zoneColors ? 'on' : 'off'); } catch (err) {}
    refreshScene();
  } else selectZone(Number(b.dataset.lz) === selectedZone ? null : Number(b.dataset.lz));
});

const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.35 }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = aircraft.userData.ground;
ground.receiveShadow = true;
scene.add(ground);
const grid = new THREE.GridHelper(Math.round(120 * SC), Math.round(60 * SC), 0x2a3a4a, 0x1c2834);
grid.position.y = aircraft.userData.ground + 0.01;
scene.add(grid);

// --- Arızalar (yalnızca bu tarayıcıda saklanır) ---
let faults = {};
const FAULT_KEY = TYPE_ID === 'b737-8' ? 'b737-faults' : 'faults-' + TYPE_ID;
try { faults = JSON.parse(localStorage.getItem(FAULT_KEY) || '{}'); } catch (e) { faults = {}; }
function saveFaults() { try { localStorage.setItem(FAULT_KEY, JSON.stringify(faults)); } catch (e) {} }

// --- 3D parçalar ---
const partsGroup = new THREE.Group();
scene.add(partsGroup);
// Uçak modelinde zaten görünen parçalar (kumanda yüzeyleri, fan, pilon, kaputlar, takımlar, kanat ucu):
// görünmez ama tıklanabilir; seçilince veya arızalıyken vurgulanarak görünür
const OVERLAY_RE = /^(fan|fancowl|cowl|reverser|tr|pylon|nlg|nlg-wheels|nlgWheels|mlg|mlg-wheels|mlgWheels|winglet|tip|rudder|elevator-[lr]|elev|psu)[LR12]?$/;
function isOverlay(c) { return c.overlay || (c.shape && c.shape[0] === 'surface') || OVERLAY_RE.test(c.id); }
const partObjs = COMPONENTS.map(c => {
  const o = flattenPart(buildPart(c.shape || ['box']));
  o.position.set(...c.pos);
  if (c.rot) o.rotation.set(...c.rot);
  if (c.flip) o.scale.z = -1;
  o.traverse(m => { if (m.isMesh) { m.userData.comp = c; m.userData.base = m.material.color.getHex(); m.castShadow = false; m.material.side = THREE.DoubleSide; } });
  partsGroup.add(o);
  return { c, o };
});

// --- Etiketler (seçili parça ve arızalı parçalar) ---
const pins = COMPONENTS.map(c => {
  const el = document.createElement('button');
  el.className = 'pin';
  const nn = partNames(c);
  el.textContent = nn.en + (nn.abbr ? ' (' + nn.abbr + ')' : '');
  el.hidden = true;
  el.addEventListener('click', () => selectComp(c));
  viewer.appendChild(el);
  return { c, el, v: new THREE.Vector3(...c.pos) };
});
const tmp = new THREE.Vector3();
function placePins() {
  const w = viewer.clientWidth, h = viewer.clientHeight;
  pins.forEach(p => {
    const show = p.c === selectedComp || !!faults[p.c.id];
    tmp.copy(p.v).project(camera);
    p.el.hidden = !show || tmp.z > 1;
    if (p.el.hidden) return;
    p.el.style.left = ((tmp.x + 1) / 2 * w) + 'px';
    p.el.style.top = ((1 - tmp.y) / 2 * h - 22) + 'px';
  });
}

// --- Seçim durumu ---
let selectedZone = null;
let selectedComp = null;
let query = '';

// --- Koşullu muayene modu ---
let inspection = null;
const ltgGroup = new THREE.Group();
lightningMarkers().forEach(([z, x, y, zz, r]) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color: LTG_ZONES[z].color, transparent: true, opacity: 0.38, depthWrite: false }));
  m.position.set(x, y, zz); m.userData.ltg = z; ltgGroup.add(m);
});
ltgGroup.visible = false;
scene.add(ltgGroup);
function inspHit(c) { return !!inspection && inspection.match.test(c.id + ' ' + partNames(c).en); }
function checkKey() { return 'insp-' + TYPE_ID + '-' + (inspection && inspection.key); }
function loadChecks() { try { return JSON.parse(localStorage.getItem(checkKey()) || '{}'); } catch (e) { return {}; } }

function refreshScene() {
  const xray = selectedZone !== null;
  ltgGroup.visible = !!inspection && inspection.key === 'lightning';
  aircraft.children.forEach(mesh => {
    if (mesh.userData.interior) { const al = mesh.userData.alpha || 1; mesh.visible = selectedZone === 200; mesh.material.transparent = al < 1; mesh.material.opacity = al; mesh.material.depthWrite = al === 1; return; }
    const z = mesh.userData.zone;
    const zoneFault = COMPONENTS.some(c => c.zone === z && faults[c.id]);
    let e = 0x000000;
    if (z === selectedZone) e = 0x4a3800;
    if (zoneFault) e = z === selectedZone ? 0x7a1518 : 0x3a0a0c;
    mesh.material.emissive.setHex(e);
    mesh.material.color.setHex(zoneColors && mesh.userData.tint ? ZONE_COLORS[z] : mesh.userData.base);
    mesh.material.opacity = xray ? (z === selectedZone ? 0.35 : 0.12) : inspection ? 0.45 : 1;
    mesh.material.depthWrite = !xray && !inspection;
  });
  partObjs.forEach(({ c, o }) => {
    const hit = inspHit(c);
    o.visible = hit || ((!c.inside || c.zone === selectedZone || !!faults[c.id]) && (!c.parent || (selectedComp && rootOf(selectedComp) === rootOf(c)) || !!faults[c.id]));
    const ghost = isOverlay(c) && c !== selectedComp && !faults[c.id] && !hit;
    const e = faults[c.id] ? 0xb01e22 : c === selectedComp ? 0x8a6a00 : hit ? 0x8a4200 : 0x000000;
    // Kapılar (zone 800) gövde parçası olmadığı için bölge rengini parça modelinde gösterir
    const dim = (selectedComp && c !== selectedComp && !faults[c.id]) || (inspection && !hit && !selectedComp);
    o.traverse(m => { if (m.isMesh) { m.material.transparent = true; m.material.visible = !ghost; m.material.opacity = dim ? 0.22 : 1; m.material.depthWrite = !dim && !ghost; m.material.emissive.setHex(e); m.material.color.setHex(zoneColors && c.zone === 800 ? ZONE_COLORS[800] : m.userData.base); } });
  });
  renderLegend();
  pins.forEach(p => {
    p.el.classList.toggle('fault', !!faults[p.c.id]);
    p.el.classList.toggle('active', p.c === selectedComp);
  });
}

// --- Kamera geçişi ---
let fly = null;
function flyTo(target, dist) {
  const dir = camera.position.clone().sub(controls.target).normalize();
  fly = { t: 0, fromPos: camera.position.clone(), fromTarget: controls.target.clone(),
    toTarget: target.clone(), toPos: target.clone().add(dir.multiplyScalar(dist)) };
}
function stepFly() {
  if (!fly) return;
  fly.t = Math.min(fly.t + 0.04, 1);
  const k = 1 - Math.pow(1 - fly.t, 3);
  camera.position.lerpVectors(fly.fromPos, fly.toPos, k);
  controls.target.lerpVectors(fly.fromTarget, fly.toTarget, k);
  if (fly.t === 1) fly = null;
}

// --- Mini görüntüleyici (parça kartında) ---
const mini = { renderer: null, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(35, 4 / 3, 0.01, 100), obj: null };
mini.scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.0));
const miniSun = new THREE.DirectionalLight(0xffffff, 0.7); miniSun.position.set(2, 3, 4); mini.scene.add(miniSun);
function mountMini(c) {
  const host = document.getElementById('mini');
  if (!host) return;
  if (!mini.renderer) { mini.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); mini.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); }
  host.appendChild(mini.renderer.domElement);
  const w = host.clientWidth; mini.renderer.setSize(w, w * 0.75);
  if (mini.obj) mini.scene.remove(mini.obj);
  mini.obj = buildPart(c.shape || ['box']);
  if (c.flip) mini.obj.scale.z = -1;
  const sphere = new THREE.Box3().setFromObject(mini.obj).getBoundingSphere(new THREE.Sphere());
  mini.obj.position.sub(sphere.center);
  const pivot = new THREE.Group(); pivot.add(mini.obj); mini.obj = pivot;
  mini.scene.add(pivot);
  const d = sphere.radius / Math.sin(THREE.MathUtils.degToRad(17.5)) * 1.05;
  mini.camera.position.set(-d * 0.6, d * 0.45, d * 0.65);
  mini.camera.lookAt(0, 0, 0);
}

// --- Panel ---
// Bakım takip demosundaki (takip.html) bu parçaya bağlı kayıtlar — aynı tarayıcı deposundan okunur
function trackerRecords(c) {
  let st = null;
  try { st = JSON.parse(localStorage.getItem('mt-demo-v1') || 'null'); } catch (e) {}
  if (!st || !st.defects) return '';
  const regs = new Set(st.fleet.filter(a => a.type === TYPE_ID).map(a => a.reg));
  const list = st.defects.filter(d => d.comp === c.id && regs.has(d.reg));
  if (!list.length) return '';
  const lbl = { open: 'Açık', deferred: 'MEL', closed: 'Kapatıldı' };
  return `<h3>Bakım takip kayıtları</h3><ul class="list">${list.map(d => `<li><a class="trk st-${d.status}" href="takip.html"><span class="ata">${esc(d.id)}</span><span class="nm">${esc(d.reg)} · ${esc(d.title)}</span><small class="count">${lbl[d.status] || d.status}${d.mel ? ' ' + esc(d.mel.cat) : ''}</small></a></li>`).join('')}</ul>`;
}
function esc(s) { return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]); }
function enAbbr(n) { return esc(n.en) + (n.abbr ? ` <span class="abbr">${esc(n.abbr)}</span>` : ''); }
function compItem(c, extra) {
  const n = partNames(c);
  const kids = c.children ? `<small class="kids">+${c.children.length} alt parça</small>` : '';
  return `<li><button data-comp="${c.id}"><span class="ata">ATA ${esc(c.ata)}</span><span class="nm">${enAbbr(n)}<span class="tr">${esc(n.tr)}</span>${kids}</span>${faults[c.id] || (c.children || []).some(k => faults[k.id]) ? '<span class="dot"></span>' : ''}${extra || ''}</button></li>`;
}

function renderPanel() {
  const faultList = COMPONENTS.filter(c => faults[c.id]);
  let html = '';

  if (selectedComp) {
    const c = selectedComp;
    const f = faults[c.id];
    const credit = (window.IMAGE_CREDITS || {})[c.id];
    const n = partNames(c);
    const par = c.parent && COMP_BY_ID[c.parent];
    html += `<button class="link" data-act="back">← Zone ${c.zone} · ${esc(zoneNames(c.zone).en)}${GROUP_OF[c.id] ? ' › ' + esc(GROUP_OF[c.id].en) : ''}</button>
      ${inspection ? `<button class="link parent-link" data-act="insp-back">↩ ${esc(inspection.tr)} listesine dön</button>` : ''}
      ${par ? `<button class="link parent-link" data-comp="${par.id}">↑ ${esc(partNames(par).en)} <span class="tr-inline">(${esc(par.name)})</span></button>` : ''}
      <h2>${esc(n.en)}</h2>
      <dl class="names">
        ${n.abbr ? `<dt>Kısaltma</dt><dd class="mono">${esc(n.abbr)}</dd>` : ''}
        <dt>Türkçe</dt><dd>${esc(n.tr)}</dd>
        <dt>ATA ${esc(c.ata)}</dt><dd>${esc(ataTitle(c.ata))}</dd>
        ${GROUP_OF[c.id] ? `<dt>Alt grup</dt><dd>${esc(GROUP_OF[c.id].en)}<span class="tr">${esc(GROUP_OF[c.id].tr)}</span></dd>` : ''}
      </dl>
      <div class="chips"><span class="chip">Zone ${c.zone}</span>${c.approx ? '<span class="chip warn">Konum yaklaşıktır</span>' : ''}${f ? '<span class="chip fault">Arızalı</span>' : ''}</div>
      <div id="mini" class="mini" title="Temsili 3D model"></div>
      <p class="caption">Temsili model · kendi kendine döner</p>
      ${credit ? `<figure class="photo"><img src="img/${c.id}.jpg" alt="${esc(c.name)}" onerror="this.parentNode.remove()"><figcaption>${esc(credit)}</figcaption></figure>` : ''}
      <h3>Ne işe yarar?</h3><p>${esc(c.func)}</p>
      <h3>Konum / not</h3><p>${esc(c.note)}</p>
      ${c.children ? `<h3>Alt parçalar (${c.children.length})</h3><ul class="list">${c.children.map(k => compItem(k)).join('')}</ul>` : ''}
      ${trackerRecords(c)}
      <h3>Arıza kaydı</h3>
      <textarea id="fault-note" rows="3" placeholder="Örn. hidrolik sızıntı, MEL ertelemesi...">${esc(f ? f.note : '')}</textarea>
      <div class="row">
        <button class="btn danger" data-act="fault">${f ? 'Notu güncelle' : 'Arızalı olarak işaretle'}</button>
        ${f ? '<button class="btn" data-act="clear">Arızayı kapat</button>' : ''}
      </div>`;
  } else if (inspection) {
    const ins = inspection, checks = loadChecks();
    const hits = COMPONENTS.filter(c => inspHit(c) && !(c.parent && inspHit(COMP_BY_ID[c.parent])));
    const done = ins.checklist.filter((_, i) => checks[i]).length;
    html += `<button class="link" data-act="insp-close">← Muayene modunu kapat</button>
      <h2>${esc(ins.en)}</h2><p class="tr-line">${esc(ins.tr)} · Koşullu muayene (ATA 05-51)</p>
      <p>${esc(ins.intro)}</p>
      ${ins.key === 'lightning' ? `<h3>Yıldırım bölgeleri (SAE ARP5414)</h3><ul class="ltg">${Object.entries(LTG_ZONES).map(([z, d]) => `<li><i style="background:#${d.color.toString(16).padStart(6, '0')}"></i><b>${z}</b> ${esc(d.tr)}<small>${esc(d.desc)}</small></li>`).join('')}</ul>` : ''}
      <h3>Kontrol listesi (${done}/${ins.checklist.length})</h3>
      <ul class="checks">${ins.checklist.map((t, i) => `<li><label><input type="checkbox" data-check="${i}"${checks[i] ? ' checked' : ''}> <span>${esc(t)}</span></label></li>`).join('')}</ul>
      <button class="btn small" data-act="insp-reset">Listeyi sıfırla</button>
      <h3>Kontrol edilecek parçalar (${hits.length})</h3>
      <ul class="list">${hits.map(c => compItem(c, `<small>Zone ${c.zone}</small>`)).join('')}</ul>
      <p class="disclaimer">Genel kontrol listesidir. Gerçek muayenede operatörün AMM 05-51 prosedürü, SRM hasar limitleri ve kalite sistemi esas alınır.</p>`;
  } else if (selectedZone) {
    const z = ZONES[selectedZone];
    const list = COMPONENTS.filter(c => c.zone === selectedZone);
    html += `<button class="link" data-act="all">← Tüm bölgeler</button>
      <h2>Zone ${selectedZone} · ${enAbbr(zoneNames(selectedZone))}</h2><p class="tr-line">${esc(z.name)}</p><p class="muted">${esc(z.desc)}</p>
      <p class="muted small">${list.filter(c => !c.parent).length} parça, ${list.filter(c => c.parent).length} alt parça · gövde yarı saydam, içteki parçalar görünür</p>
      ${(GROUPS[selectedZone] || []).map(g => {
        const items = g.ids.map(id => COMP_BY_ID[id]).filter(c => c && !c.parent);
        const nf = items.filter(c => faults[c.id]).length;
        return `<details class="group" open><summary><span class="g-en">${g.sub ? `<span class="abbr">${esc(g.sub)}</span> ` : ''}${esc(g.en)}</span><span class="g-tr">${esc(g.tr)}</span><span class="g-n">${items.length}${nf ? ` · <b>${nf} arıza</b>` : ''}</span></summary>
          <ul class="list">${items.map(c => compItem(c)).join('')}</ul></details>`;
      }).join('')}`;
  } else {
    const q = query.toLocaleLowerCase('tr');
    const hits = q ? COMPONENTS.filter(c => (c.name + ' ' + partNames(c).en + ' ' + partNames(c).abbr + ' ' + c.ata + ' ' + ataTitle(c.ata) + ' ' + c.func).toLocaleLowerCase('tr').includes(q)) : [];
    html += `<input id="search" type="search" placeholder="Ara: İngilizce, Türkçe, kısaltma ya da ATA (örn. IDG, fren, 32)" value="${esc(query)}">`;
    if (q) {
      html += `<p class="muted small">${hits.length} sonuç</p><ul class="list">${hits.map(c => compItem(c, `<small>Zone ${c.zone} · ${esc(GROUP_OF[c.id] ? GROUP_OF[c.id].en : ZONES[c.zone].name)}</small>`)).join('')}</ul>`;
    } else {
      html += `<h2>Koşullu muayeneler</h2><p class="muted small">Olay sonrası kontrol edilecek bölgeler (ATA 05-51)</p><div class="insp-grid">${INSPECTIONS.map(i => `<button class="btn insp-btn" data-insp="${i.key}"><b>${esc(i.tr)}</b><small>${esc(i.en)}</small></button>`).join('')}</div>`;
      html += `<h2>ATA bölgeleri</h2><p class="muted">Uçakta bir bölüme ya da parçaya tıklayın.</p><ul class="list">` +
        Object.entries(ZONES).map(([k, z]) => `<li><button data-zone="${k}"><span class="ata">${k}</span><span class="nm">${enAbbr(zoneNames(k))}<span class="tr">${esc(z.name)}</span></span><small class="count">${COMPONENTS.filter(c => c.zone == k).length}</small></button></li>`).join('') + '</ul>';
    }
  }

  html += `<h2 class="sep">Açık arızalar (${faultList.length})</h2>` + (faultList.length
    ? '<ul class="list">' + faultList.map(c => compItem(c, `<small>${esc(faults[c.id].note || '')}</small>`)).join('') + '</ul>'
    : '<p class="muted">Kayıtlı arıza yok.</p>');
  html += `<p class="disclaimer">Toplam ${COMPONENTS.length} parça. Modeller temsilidir. Eğitim/tanıtım amaçlıdır; bakım işlerinde geçerli AMM, IPC ve MEL esas alınır. Arıza kayıtları yalnızca bu tarayıcıda saklanır.</p>`;
  panel.innerHTML = html;
  if (selectedComp) mountMini(selectedComp);
  const s = document.getElementById('search');
  if (s && query) { s.focus(); s.setSelectionRange(query.length, query.length); }
}

function selectZone(z) {
  selectedZone = z; selectedComp = null; refreshScene(); renderPanel();
  try { history.replaceState(null, '', '#' + TYPE_ID); } catch (e) {}
  if (z === null) fly = { t: 0, fromPos: camera.position.clone(), fromTarget: controls.target.clone(), toPos: HOME.pos.clone(), toTarget: HOME.target.clone() };
}
function selectComp(c) {
  selectedComp = c; selectedZone = c.zone; refreshScene(); renderPanel();
  flyTo(new THREE.Vector3(...c.pos), (c.inside ? 9 : 7) * Math.max(1, SC * 0.8));
  try { history.replaceState(null, '', '#' + TYPE_ID + ':' + c.id); } catch (e) {}
}

panel.addEventListener('change', e => {
  if (e.target.dataset.check == null) return;
  const c = loadChecks(); c[e.target.dataset.check] = e.target.checked;
  try { localStorage.setItem(checkKey(), JSON.stringify(c)); } catch (err) {}
  renderPanel();
});
panel.addEventListener('input', e => { if (e.target.id === 'search') { query = e.target.value; renderPanel(); } });
panel.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.insp) { inspection = INSPECTIONS.find(i => i.key === b.dataset.insp); selectedComp = null; selectedZone = null; refreshScene(); renderPanel(); fly = { t: 0, fromPos: camera.position.clone(), fromTarget: controls.target.clone(), toPos: HOME.pos.clone(), toTarget: HOME.target.clone() }; return; }
  if (b.dataset.act === 'insp-close') { inspection = null; refreshScene(); renderPanel(); return; }
  if (b.dataset.act === 'insp-back') { selectedComp = null; selectedZone = null; refreshScene(); renderPanel(); return; }
  if (b.dataset.act === 'insp-reset') { try { localStorage.removeItem(checkKey()); } catch (e) {} renderPanel(); return; }
  if (b.dataset.zone) selectZone(Number(b.dataset.zone));
  else if (b.dataset.comp) selectComp(COMPONENTS.find(c => c.id === b.dataset.comp));
  else if (b.dataset.act === 'all') selectZone(null);
  else if (b.dataset.act === 'back') selectZone(selectedComp.zone);
  else if (b.dataset.act === 'fault') {
    faults[selectedComp.id] = { note: document.getElementById('fault-note').value.trim(), date: new Date().toISOString() };
    saveFaults(); refreshScene(); renderPanel();
  } else if (b.dataset.act === 'clear') {
    delete faults[selectedComp.id]; saveFaults(); refreshScene(); renderPanel();
  }
});

// --- Fare ile seçim ---
const ray = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let downAt = null;

function pick(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const ph = ray.intersectObjects(partsGroup.children, true).find(h => {
    let o = h.object; while (o && o !== partsGroup) { if (!o.visible) return false; o = o.parent; } return true;
  });
  const ah = ray.intersectObjects(aircraft.children)[0];
  // Röntgen modunda parçalar gövdenin önünde sayılır
  if (ph && (selectedZone !== null || !ah || ph.distance <= ah.distance + 0.05)) return { comp: ph.object.userData.comp };
  return ah ? { mesh: ah.object } : null;
}

renderer.domElement.addEventListener('pointermove', ev => {
  const p = pick(ev);
  if (p) {
    label.textContent = p.comp ? (n => `${n.en}${n.abbr ? ' (' + n.abbr + ')' : ''} · ${n.tr}`)(partNames(p.comp)) : `${zoneNames(p.mesh.userData.zone).en} · ${p.mesh.userData.name} · Zone ${p.mesh.userData.zone}`;
    const r = viewer.getBoundingClientRect();
    label.style.left = (ev.clientX - r.left) + 'px';
    label.style.top = (ev.clientY - r.top) + 'px';
    label.hidden = false;
    renderer.domElement.style.cursor = 'pointer';
  } else {
    label.hidden = true;
    renderer.domElement.style.cursor = '';
  }
});
renderer.domElement.addEventListener('pointerdown', ev => { downAt = [ev.clientX, ev.clientY]; fly = null; });
renderer.domElement.addEventListener('pointerup', ev => {
  if (!downAt || Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 5) return; // sürükleme değil, tıklama
  const p = pick(ev);
  if (p && p.comp) selectComp(p.comp);
  else if (p) selectZone(p.mesh.userData.zone);
});

// --- Boyut ve döngü ---
function resize() {
  const w = viewer.clientWidth, h = viewer.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

(function loop() {
  stepFly();
  controls.update();
  renderer.render(scene, camera);
  placePins();
  if (selectedComp && mini.renderer && mini.obj) {
    mini.obj.rotation.y += 0.01;
    mini.renderer.render(mini.scene, mini.camera);
  }
  requestAnimationFrame(loop);
})();

// --- Tip seçici ve doğrudan bağlantı ---
const typeSel = document.getElementById('type');
typeSel.innerHTML = Object.entries(TYPES).map(([id, t]) => `<option value="${id}"${id === TYPE_ID ? ' selected' : ''}>${t.maker} ${t.name}</option>`).join('');
typeSel.addEventListener('change', () => { location.hash = typeSel.value; location.reload(); });
document.getElementById('type-facts').textContent = TYPE.facts;
document.title = TYPE.name + ' Hat Bakım';

refreshScene();
renderPanel();
if (HASH[1]) { const c = COMPONENTS.find(x => x.id === HASH[1]); if (c) selectComp(c); }

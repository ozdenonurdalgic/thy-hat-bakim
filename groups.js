/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Zone altındaki alt gruplar (isimli; resmi alt bölge numaraları eklenmedi).
// Gerçek 737 alt bölge numaraları (AMM Chapter 06) öğrenildiğinde `sub` alanına yazılabilir, örn. sub: '711'.
// Her parça tam olarak bir gruba ait olmalıdır.

// 737 ailesi alt grupları (id listeleriyle)
const GROUPS_737 = {
  100: [
    { key: 'nose-lower', en: 'Nose Lower / E/E Bay', tr: 'Burun altı / E/E bölmesi', ids: ['ee-bay', 'ee-hatch', 'battery', 'crew-o2', 'atc-lower'] },
    { key: 'fwd-lower', en: 'Forward Cargo Area', tr: 'Ön kargo bölümü', ids: ['fwd-cargo', 'mix-manifold', 'vhf-lower'] },
    { key: 'pack-bay', en: 'Wing Center Section / Pack Bay', tr: 'Kanat merkez bölümü / pack bay', ids: ['center-tank', 'packs', 'ram-air', 'beacon-lower'] },
    { key: 'mww-100', en: 'Main Wheel Well Area', tr: 'Ana takım bölmesi çevresi', ids: ['hyd-res', 'eng-fire-bottles'] },
    { key: 'aft-lower', en: 'Aft Cargo / Aft Lower Body', tr: 'Arka kargo / arka alt gövde', ids: ['aft-cargo', 'outflow', 'relief', 'radalt'] },
  ],
  200: [
    { key: 'nose-upper', en: 'Radome / Nose Section', tr: 'Radom / burun bölümü', ids: ['radome', 'pitot', 'pitot-r', 'aoa', 'aoa-r', 'tat', 'static'] },
    { key: 'flight-deck', en: 'Flight Deck', tr: 'Kokpit', ids: ['cockpit'] },
    { key: 'fwd-cabin', en: 'Forward Cabin', tr: 'Ön kabin', ids: ['galley-fwd', 'lav-fwd'] },
    { key: 'main-cabin', en: 'Main Cabin', tr: 'Ana kabin', ids: ['psu', 'wing-scan'] },
    { key: 'aft-cabin', en: 'Aft Cabin', tr: 'Arka kabin', ids: ['galley-aft', 'lav-aft'] },
    { key: 'crown', en: 'Upper Fuselage Antennas and Lights', tr: 'Gövde üstü anten ve ışıklar', ids: ['vhf-upper', 'tcas-upper', 'gps', 'beacon-upper', 'elt'] },
  ],
  300: [
    { key: 'tailcone', en: 'Tail Cone / APU Compartment', tr: 'Kuyruk konisi / APU bölmesi', ids: ['apu', 'apu-inlet', 'apu-exhaust', 'apu-oil', 'tail-nav'] },
    { key: 'aft-body', en: 'Aft Body / Stabilizer Compartment', tr: 'Arka gövde / stabilizer bölmesi', ids: ['stab-trim', 'elevator-pcu', 'tail-skid'] },
    { key: 'vstab', en: 'Vertical Stabilizer and Rudder', tr: 'Dikey stabilizer ve dümen', ids: ['rudder', 'rudder-pcu', 'vor-fin', 'tail-wicks'] },
    { key: 'hstab', en: 'Horizontal Stabilizers and Elevators', tr: 'Yatay stabilizerler ve elevatorler', ids: ['elevator-l', 'elevator-r', 'logo-light'] },
  ],
  400: ['L', 'R'].flatMap(k => {
    const n = k === 'L' ? ['Engine No. 1 (Left)', 'Motor #1 (sol)'] : ['Engine No. 2 (Right)', 'Motor #2 (sağ)'];
    return [
      { key: 'inlet' + k, en: n[0] + ' — Inlet / Fan', tr: n[1] + ' — giriş / fan', ids: ['eng', 'fan', 'fancowl'].map(i => i + k) },
      { key: 'acc' + k, en: n[0] + ' — Accessories', tr: n[1] + ' — aksesuarlar', ids: ['idg', 'edp', 'oil', 'eec', 'starter', 'fuelpump', 'ign', 'fire-det'].map(i => i + k) },
      { key: 'exh' + k, en: n[0] + ' — Thrust Reverser / Exhaust', tr: n[1] + ' — reverser / egzoz', ids: ['reverser', 'chevrons'].map(i => i + k) },
      { key: 'strut' + k, en: n[0] + ' — Strut', tr: n[1] + ' — pilon', ids: ['pylon', 'precooler'].map(i => i + k) },
    ];
  }),
  ...Object.fromEntries([[500, 'L'], [600, 'R']].map(([zone, k]) => [zone, [
    { key: 'le' + k, en: 'Leading Edge', tr: 'Hücum kenarı', ids: ['krueger', 'slats', 'landing'].map(i => i + k).concat(k === 'R' ? ['refuel-panel'] : []) },
    { key: 'box' + k, en: 'Wing Box / Fuel Tank', tr: 'Kanat kutusu / yakıt tankı', ids: ['main-tank', 'surge', 'gravity-fill'].map(i => i + k) },
    { key: 'te' + k, en: 'Trailing Edge', tr: 'Firar kenarı', ids: ['flap-in', 'flap-out', 'flap-track', 'spoilers', 'aileron', 'wing-wicks'].map(i => i + k) },
    { key: 'tip' + k, en: 'Wing Tip / Winglet', tr: 'Kanat ucu / winglet', ids: ['winglet', 'nav', 'strobe'].map(i => i + k) },
  ]])),
  700: [
    { key: 'nlg', en: 'Nose Landing Gear', tr: 'Burun iniş takımı', ids: ['nlg', 'nlg-wheels', 'nws', 'taxi-light', 'nlg-doors'] },
    { key: 'mlg-L', en: 'Left Main Landing Gear', tr: 'Sol ana iniş takımı', ids: ['mlgL', 'mlg-wheelsL', 'mlg-actL'] },
    { key: 'mlg-R', en: 'Right Main Landing Gear', tr: 'Sağ ana iniş takımı', ids: ['mlgR', 'mlg-wheelsR', 'mlg-actR'] },
    { key: 'mww', en: 'Main Wheel Well', tr: 'Ana takım bölmesi', ids: ['mlg-well'] },
  ],
  800: [
    { key: 'pax-doors', en: 'Passenger and Service Doors', tr: 'Yolcu ve servis kapıları', ids: ['door-l1', 'door-l2', 'door-r1', 'door-r2', 'slides'] },
    { key: 'emer', en: 'Emergency Exits', tr: 'Acil çıkışlar', ids: ['overwingL', 'overwingR', 'fd-window'] },
    { key: 'cargo', en: 'Cargo Doors', tr: 'Kargo kapıları', ids: ['cargo-fwd-door', 'cargo-aft-door'] },
  ],
};

// --- Alt parçalar: `parent` alanı olan parçalar ebeveynden bölge, grup ve ATA'yı miras alır.
// Konum `local` ile verilmişse ebeveyn konumuna eklenir.
const COMP_BY_ID = Object.fromEntries(COMPONENTS.map(c => [c.id, c]));
COMPONENTS.forEach(c => {
  if (!c.parent) return;
  const p = COMP_BY_ID[c.parent];
  if (!p) return;
  if (c.zone == null) c.zone = p.zone;
  if (c.grp == null && p.grp != null) c.grp = p.grp;
  if (c.ata == null) c.ata = p.ata;
  if (c.inside == null) c.inside = p.inside;
  if (!c.pos && c.local) c.pos = p.pos.map((v, i) => v + c.local[i]);
  (p.children = p.children || []).push(c);
});
function rootOf(c) { while (c.parent && COMP_BY_ID[c.parent]) c = COMP_BY_ID[c.parent]; return c; }

// Seçili tipin grupları: 737 ailesinde yukarıdaki liste, diğer tiplerde parçaların `grp` alanı
const GROUPS = (() => {
  const have = new Set(COMPONENTS.map(c => c.id));
  if (TYPE.family === 'b737') {
    const extra = {}; // grup anahtarı → listede olmayan ama `grp` alanı olan parçalar (kabin, sistemler)
    COMPONENTS.forEach(c => { if (c.grp) (extra[c.grp] = extra[c.grp] || []).push(c.id); });
    const fromDefs = Object.entries(GROUP_DEFS).map(([z, defs]) => [z, defs.map(d => Object.assign({}, d, { ids: extra[d.key] || [] }))]);
    const out = Object.fromEntries(Object.entries(GROUPS_737).map(([z, list]) =>
      [z, list.map(g => Object.assign({}, g, { ids: g.ids.filter(id => have.has(id)).concat((extra[g.key] || []).filter(id => !g.ids.includes(id))) }))]));
    fromDefs.forEach(([z, list]) => { out[z] = (out[z] || []).concat(list.filter(d => !(out[z] || []).some(g => g.key === d.key))); });
    // Alt parçalar ebeveynin grubunda
    Object.values(out).forEach(list => list.forEach(g => { g.ids = g.ids.concat(COMPONENTS.filter(c => c.parent && g.ids.includes(rootOf(c).id) && !g.ids.includes(c.id)).map(c => c.id)); }));
    return Object.fromEntries(Object.entries(out).map(([z, list]) => [z, list.filter(g => g.ids.length)]));
  }
  return Object.fromEntries(Object.entries(GROUP_DEFS).map(([z, defs]) =>
    [z, defs.map(d => Object.assign({}, d, { ids: COMPONENTS.filter(c => c.zone == z && c.grp === d.key).map(c => c.id) })).filter(g => g.ids.length)]));
})();

// Parça id → grup
const GROUP_OF = {};
Object.values(GROUPS).forEach(list => list.forEach(g => g.ids.forEach(id => { GROUP_OF[id] = g; })));

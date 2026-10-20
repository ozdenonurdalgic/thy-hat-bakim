/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Zone 500 (sol kanat) ve 600 (sağ kanat) parçaları
if (TYPE.family === 'b737') COMPONENTS.push(
  ...[[500, 1, 'Sol', 'L'], [600, -1, 'Sağ', 'R']].flatMap(([zone, s, n, k]) => {
    const flat = (yaw) => [-s * DIHEDRAL, s * yaw, 0];
    const list = [
      { id: 'flap-in' + k, zone, ata: '27', name: n + ' iç flap', pos: wing(2.800573, 0.860576, s), shape: ['surface', { w: 1.300199, l: 4.6 }], rot: flat(0),
        func: 'Kalkış ve inişte kanat alanını ve kamburluğunu artırarak kaldırma kuvvetini yükseltir.',
        note: 'İç firar kenarındadır. Hidrolik B sistemi ile çalışır; yedek olarak elektrikle açılabilir.' },
      { id: 'flap-out' + k, zone, ata: '27', name: n + ' dış flap', pos: wing(8.800961, 0.84, s), shape: ['surface', { w: 1.0, l: 5.6 }], rot: flat(SWEEP_TE),
        func: 'İç flap ile birlikte çalışarak kaldırma kuvvetini artırır.', note: 'Motorun dışında, firar kenarındadır.' },
      { id: 'flap-track' + k, zone, ata: '27', name: n + ' flap ray kaportaları (canoe)', pos: wing(8.0, 0.750443, s, true), shape: ['tank', { r: 0.18, l: 1.800675 }], rot: [0, 0, 0],
        func: 'Flap raylarını ve vida mekanizmalarını örten aerodinamik kaportalar.', note: 'Kanat altında, firar kenarı boyunca sıralıdır.' },
      { id: 'aileron' + k, zone, ata: '27', name: n + ' aileron', pos: wing(14.100149, 0.850339, s), shape: ['surface', { w: 0.75, l: 3.200733 }], rot: flat(SWEEP_TE),
        func: 'Yatış (roll) eksenindeki kontrolü sağlar. Hidrolik A ve B sistemleriyle çalışır.', note: 'Kanadın dış firar kenarındadır.' },
      { id: 'spoilers' + k, zone, ata: '27', name: n + ' spoilerlar', pos: wing(7.0, 0.680937, s), shape: ['surface', { w: 0.600756, l: 9.0, color: 'darkMetal' }], rot: flat(0.080624),
        func: 'Uçuş spoilerları roll kontrolüne yardım eder ve havada hız freni olarak çalışır. Yer spoilerları inişte açılarak kaldırmayı bozar.',
        note: 'Kanat üst yüzeyinde, flapların önündedir (her kanatta 4 uçuş + 2 yer spoileri).' },
      { id: 'krueger' + k, zone, ata: '27', name: n + ' Krueger flaplar', pos: wing(2.0, 0.04, s, true), shape: ['surface', { w: 0.450422, l: 2.6 }], rot: flat(SWEEP_LE),
        func: 'İç hücum kenarının altından açılarak düşük hızda kaldırma kuvvetini artırır.', note: 'Motorun içinde, hücum kenarı altındadır.' },
      { id: 'slats' + k, zone, ata: '27', name: n + ' slatlar', pos: wing(10.500128, 0.020848, s), shape: ['surface', { w: 0.5, l: 11.000144 }], rot: flat(SWEEP_LE),
        func: 'Hücum kenarından öne ve aşağı açılarak düşük hızda kaldırma kuvvetini artırır.',
        note: 'Motorun dışında, hücum kenarındadır. Kanat buz önleme (bleed havası, ATA 30) slatları ısıtır.' },
      { id: 'main-tank' + k, zone, ata: '28', name: n + ' ana yakıt tankı (tank ' + (s > 0 ? '1' : '2') + ')', pos: wing(5.5, 0.4, s, false).map((v, i) => i === 1 ? v - 0.15 : v),
        shape: ['box', { w: 2.4, h: 0.200913, d: 10, color: 'blue' }], rot: flat(0.3), inside: true,
        func: 'Kanat yapısının içindeki entegre yakıt tankı. Normalde ' + (s > 0 ? 'motor #1\'i' : 'motor #2\'yi') + ' besler.',
        note: 'Tank içinde iki yakıt pompası bulunur. Tank içi çalışmada yakıt tankı giriş prosedürleri uygulanır.' },
      { id: 'surge' + k, zone, ata: '28', name: n + ' havalandırma (surge) tankı ve NACA girişi', pos: wing(15.600255, 0.45, s, true), shape: ['inlet', { l: 0.4, w: 0.250652 }], rot: flat(0),
        func: 'Yakıt tanklarını dış havaya açarak basınç farkını önler; taşan yakıtı toplar.', note: 'Kanat ucuna yakın, kanat altındadır.' },
      { id: 'gravity-fill' + k, zone, ata: '28', name: n + ' kanat üstü yakıt dolum kapağı', pos: wing(12.5, 0.450895, s), shape: ['cap'], rot: flat(0), approx: true,
        func: 'Tek nokta ikmal kullanılamadığında yerçekimiyle (overwing) yakıt doldurmak için kapak.', note: 'Kanat üst yüzeyindedir.' },
      { id: 'nav' + k, zone, ata: '33', name: n + ' seyrüsefer ışığı (' + (s > 0 ? 'kırmızı' : 'yeşil') + ')', pos: [3.700895, 0.650212, s * 18.6], shape: ['light', { color: s > 0 ? 'red' : 'green' }], rot: [s * Math.PI / 2, 0, 0],
        func: 'Uçağın yönünü belirten pozisyon ışığı: solda kırmızı, sağda yeşil.', note: 'Kanat ucunun ön tarafındadır.' },
      { id: 'strobe' + k, zone, ata: '33', name: n + ' strobe ve arka pozisyon ışığı', pos: [5.000582, 0.650665, s * 18.600624], shape: ['light'], rot: [s * Math.PI / 2, 0, 0],
        func: 'Beyaz yanıp sönen çarpışma önleme (strobe) ışığı ve arkaya bakan beyaz pozisyon ışığı.', note: 'Kanat ucundadır.' },
      { id: 'landing' + k, zone, ata: '33', name: n + ' iniş ve runway turnoff ışıkları', pos: wing(0.6, 0.0, s), shape: ['light'], rot: [0, 0, Math.PI / 2], approx: true,
        func: 'Kalkış/iniş için pisti, taksi çıkışlarında yanları aydınlatır.', note: 'Kanat kökünün hücum kenarındadır.' },
      { id: 'wing-wicks' + k, zone, ata: '23', name: n + ' kanat statik deşarj çubukları', pos: wing(16.5, 1.0, s), shape: ['wick'],
        func: 'Biriken statik elektriği boşaltarak radyo parazitini azaltır.', note: 'Aileron ve kanat ucunun arka kenarındadır.' },
      { id: 'winglet' + k, zone, ata: '57', name: n + (IS_MAX ? ' AT winglet' : ' blended winglet'), pos: IS_MAX ? [5.0, 2.15, s * 18.55] : [4.800639, 1.92, s * 18.6], shape: ['surface', { w: IS_MAX ? 1.400446 : 1.2, l: IS_MAX ? 2.9 : 2.400117, t: 0.08, color: 'white' }], rot: [Math.PI / 2, 0, -0.35],
        func: IS_MAX ? 'Kanat ucu girdaplarını azaltarak yakıt verimini artırır. 737 MAX\'e özgü, yukarı ve aşağı uzanan çift elemanlı "Advanced Technology" winglet.' : 'Kanat ucu girdaplarını azaltarak yakıt verimini artırır. Kanattan yukarı doğru kavisle yükselen blended winglet (bazı uçaklarda split scimitar modifikasyonu bulunur).',
        note: 'Kanat ucundadır. Darbe ve yıldırım hasarı açısından kontrol edilir.' },
    ];
    if (s < 0) list.push(
      { id: 'refuel-panel', zone, ata: '28', name: 'Tek nokta yakıt ikmal paneli', pos: wing(6.500328, 0.100773, s, true), shape: ['panel', { w: 0.5, d: 0.400329 }], rot: flat(0), approx: true,
        func: 'Yakıt ikmal hortumunun bağlandığı ve tank miktarlarının ayarlandığı panel.', note: 'Sağ kanat altında, motorun dışında hücum kenarına yakındır.' });
    return list;
  }),
);

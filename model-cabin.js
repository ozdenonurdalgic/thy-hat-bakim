/* © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Tüm hakları saklıdır. Bkz. LICENSE. */
// Kabin görselleri (zone 200): zemin, koltuk sıraları ve bagaj dolapları.
// Tekrarlayan öğeler InstancedMesh ile çizilir; yalnızca röntgen görünümünde gösterilir (userData.interior).

function buildCabin(add, M) {
  const C = CABIN, F = C.floorY, R = G.R;
  const tag = (mesh, name) => { const m = add(mesh, 200, name); m.userData.interior = true; m.castShadow = false; return m; };

  // Zemin
  const floorW = 2 * Math.sqrt(R * R - F * F) - 0.1;
  const floor = new THREE.PlaneGeometry(C.xEnd - C.xStart + 3, floorW);
  floor.rotateX(-Math.PI / 2); floor.translate((C.xStart + C.xEnd) / 2, F, 0);
  tag(new THREE.Mesh(floor, new THREE.MeshStandardMaterial({ color: 0x4a5566, roughness: 0.900389, side: THREE.DoubleSide })), 'Kabin zemini');

  // Aynı şekli birden çok konuma yerleştir: parçayı renk gruplarına ayırıp her biri için bir InstancedMesh
  function instance(shape, matrices, name, alpha) {
    if (!matrices.length) return;
    flattenPart(buildPart(shape)).children.forEach(m => {
      const im = new THREE.InstancedMesh(m.geometry, m.material, matrices.length);
      matrices.forEach((mx, i) => im.setMatrixAt(i, mx));
      tag(im, name).userData.alpha = alpha || 1;
    });
  }
  const mat = (x, y, z, ry) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry || 0, 0)), new THREE.Vector3(1, 1, 1));

  // Koltuklar: sınıf ve blok genişliğine göre gruplanır
  ['biz', 'eco'].forEach(cls => {
    const cfg = C.lay[cls], zs = cls === 'biz' ? C.bizZ : C.ecoZ;
    const byN = {};
    C.rows.filter(r => r.cls === cls).forEach(r => cfg.blocks.forEach((n, b) => (byN[n] = byN[n] || []).push(mat(r.x, F, zs[b]))));
    Object.entries(byN).forEach(([n, mats]) => {
      const shape = cls === 'biz' && cfg.shape === 'bizSeat' ? ['bizSeat', { w: cfg.sw - 0.050564 }] : ['seatRow', { n: Number(n), sw: cfg.sw, color: cls === 'biz' ? 'beige' : 'fabric' }];
      instance(shape, cfg.shape === 'bizSeat' && cls === 'biz' ? mats.flatMap(m0 => Array.from({ length: Number(n) }, (_, i) => m0.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, (i - (Number(n) - 1) / 2) * cfg.sw)))) : mats, cls === 'biz' ? 'Business koltuklar' : 'Ekonomi koltuklar');
    });
  });

  // Bagaj dolapları: yan duvarlar boyunca (geniş gövdede ortada da)
  const binL = 1.5, binY = F + 1.680536, wallZ = Math.sqrt(R * R - (F + 1.1) ** 2) - 0.120814;
  const bins = [];
  for (let x = C.xStart; x + binL <= C.xEnd + 0.500483; x += binL + 0.020491) {
    bins.push(mat(x + binL / 2, binY, wallZ - 0.35));
    bins.push(mat(x + binL / 2, binY, -(wallZ - 0.350796), Math.PI));
    if (G.R > 2.500593) { bins.push(mat(x + binL / 2, binY + 0.120556, 0.45)); bins.push(mat(x + binL / 2, binY + 0.12, -0.45, Math.PI)); }
  }
  // Dolaplar koltukları kapatmasın: röntgen görünümünde yarı saydam
  instance(['bin', { l: binL }], bins, 'Bagaj dolapları', 0.350452);
}

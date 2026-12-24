// Ekran kartındaki yeri boşaltır. three.js gölge haritasını bırakınca derinlik resmini kendisi silmiyor (2048'lik harita 16 MB)
export function golgeBirak(isik) { const g = isik?.shadow; if (!g?.map) return; g.map.depthTexture?.dispose(); g.map.dispose(); g.map = null; }
// Tek seferlik modelin geometrisini ve kendi resimlerini siler. userData.ortak resimler başka yerde de kullanılıyordur, kalır
export function resimBirak(g) {
  g?.traverse(x => { if (!x.isMesh) return; x.geometry.dispose(); for (const m of [x.material].flat()) if (m.map && !m.map.userData.ortak) { m.map.dispose(); m.dispose(); } });
}
// Bir süredir ekrana gelmeyen sahne ekran kartındaki yerini bırakır. Sahnenin kendisi durur, yeniden görününce three.js her şeyi geri yükler.
// userData.sicak: sık dönülen sahne, yalnız gölge haritasını bırakır. userData.depo: sahnede olmayan ama bekleyen modeller
export const UYKU = 15000;
export function uyut(s) {
  s.traverse(x => { if (x.isLight && x.shadow?.map) { golgeBirak(x); x.shadow.needsUpdate = true; } }); if (s.userData.sicak) return;
  const birak = t => { if (t?.isTexture && !t.isRenderTargetTexture && !t.userData.ortak) t.dispose(); }; birak(s.background);
  for (const k of [s, ...(s.userData.depo?.() ?? [])]) k.traverse(x => { if (!x.geometry) return; x.geometry.dispose(); for (const m of [x.material].flat()) if (m) { birak(m.map); birak(m.alphaMap); birak(m.emissiveMap); } });
}
export function uykuKur(yap = uyut) {
  const son = new Map(); let bakis = 0;
  return (s, t) => { son.set(s, t); if (t - bakis < 1000) return; bakis = t; for (const [q, z] of son) if (q !== s && t - z > UYKU) { son.delete(q); yap(q); } };
}

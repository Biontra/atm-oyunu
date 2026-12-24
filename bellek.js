// Ekran kartındaki yeri boşaltır. three.js gölge haritasını bırakınca derinlik resmini kendisi silmiyor (2048'lik harita 16 MB)
export function golgeBirak(isik) { const g = isik?.shadow; if (!g?.map) return; g.map.depthTexture?.dispose(); g.map.dispose(); g.map = null; }
// Tek seferlik modelin geometrisini ve kendi resimlerini siler. userData.ortak resimler başka yerde de kullanılıyordur, kalır
export function resimBirak(g) {
  g?.traverse(x => { if (!x.isMesh) return; x.geometry.dispose(); for (const m of [x.material].flat()) if (m.map && !m.map.userData.ortak) { m.map.dispose(); m.dispose(); } });
}

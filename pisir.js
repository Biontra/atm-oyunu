// Kalabalık sahneler telefonda da aksın: düz renkli parçaları renkleriyle tek parçada toplar
import * as T from "three";
// Şapka siperi, gözlük çerçevesi gibi ince parçaların köşe aralıkları: [ilk, son, kat]
export const katlari = o => o.userData.katli ? [[0, Infinity, o.userData.katli]] : o.geometry.userData.kat ?? null;
export const kati = (L, i) => { if (L) for (const [a, b, k] of L) if (i >= a && i < b) return k; return 0; };
const boya = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78 }), isik = new T.MeshBasicMaterial({ vertexColors: true });
// kok'un altındaki her şey, kok'un kendi eksenine göre. Resimli ve saydam parçalar olduğu gibi kalır; malzeme resmini renge çevirebiliyorsa (uvRenk) o da pişer
export function pisir(kok, atla = new Set(), ince = 0) {
  const g = new T.Group(), ters = kok.matrixWorld.clone().invert(), top = [boya, isik].map(m => ({ m, p: [], n: [], c: [], k: [], ix: [], say: 0 })), mx = new T.Matrix4();
  const gez = o => {
    if (!o.visible || atla.has(o)) return;
    if (o.isMesh) { const m = o.material; mx.multiplyMatrices(ters, o.matrixWorld);
      const uR = m.userData?.uvRenk; if (Array.isArray(m) || m.map && !uR || m.transparent) { const k = o.clone(false); mx.decompose(k.position, k.quaternion, k.scale); g.add(k); }
      else { const h = top[m.isMeshBasicMaterial ? 1 : 0], ge = o.geometry.clone().applyMatrix4(mx), P = ge.attributes.position, { r, g: ye, b } = m.color, L = katlari(o), V = m.vertexColors && ge.attributes.color, U = uR && ge.attributes.uv; for (let i = 0; i < P.count; i++) { const k = V ? [V.getX(i), V.getY(i), V.getZ(i)] : U ? uR(U.getY(i)) : [1, 1, 1]; h.p.push(P.getX(i), P.getY(i), P.getZ(i)); h.n.push(ge.attributes.normal.getX(i), ge.attributes.normal.getY(i), ge.attributes.normal.getZ(i)); h.c.push(r * k[0], ye * k[1], b * k[2]); const kt = kati(L, i); h.k.push(kt > 1 ? -1 - h.k.length /* tek başına: hiç birleşmez */ : kt ? 2 + Math.round(ge.attributes.normal.getY(i)) : 0); }
        if (ge.index) for (const i of ge.index.array) h.ix.push(i + h.say); else for (let i = 0; i < P.count; i++) h.ix.push(i + h.say); h.say += P.count; ge.dispose(); } }
    o.children.forEach(gez);
  }; gez(kok);
  for (const h of top) if (h.say) { const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(h.p, 3)); ge.setAttribute("normal", new T.Float32BufferAttribute(h.n, 3)); ge.setAttribute("color", new T.Float32BufferAttribute(h.c, 3)); ge.setIndex(h.ix); if (ince && h.m === boya) seyrelt(ge, ince, h.k); const m = new T.Mesh(ge, h.m); m.castShadow = m.receiveShadow = h.m === boya; g.add(m); }
  return g;
}
// Uzaktan görünen modelde birbirine çok yakın köşeleri birleştirir: üçgen sayısı onda bire iner, görüntü aynı kalır
function seyrelt(ge, kare, kat) {
  const P = ge.attributes.position, C = ge.attributes.color, hucre = new Map(), yeni = new Uint32Array(P.count), p = [], c = [], n = []; const q = x => Math.round(x / kare), R = x => Math.round(Math.sqrt(x) * 14); // gözün ayırmadığı renkler bir sayılır
  for (let i = 0; i < P.count; i++) { const k = `${q(P.getX(i))},${q(P.getY(i))},${q(P.getZ(i))},${R(C.getX(i))},${R(C.getY(i))},${R(C.getZ(i))},${kat[i]}`; let j = hucre.get(k); if (j === undefined) { j = n.length; hucre.set(k, j); n.push(0); p.push(0, 0, 0); c.push(C.getX(i), C.getY(i), C.getZ(i)); } n[j]++; p[j * 3] += P.getX(i); p[j * 3 + 1] += P.getY(i); p[j * 3 + 2] += P.getZ(i); yeni[i] = j; }
  for (let j = 0; j < n.length; j++) for (let k = 0; k < 3; k++) p[j * 3 + k] /= n[j]; const ix = [], gor = new Set(), I = ge.index.array;
  for (let i = 0; i < I.length; i += 3) { const a = yeni[I[i]], b = yeni[I[i + 1]], d = yeni[I[i + 2]]; if (a === b || b === d || a === d) continue; const k = [a, b, d].sort((x, y) => x - y).join(); if (gor.has(k)) continue; gor.add(k); ix.push(a, b, d); }
  ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setAttribute("color", new T.Float32BufferAttribute(c, 3)); ge.setIndex(ix); ge.computeVertexNormals();
}
export function pisirHepsi(g, ince) { g.updateMatrixWorld(true); const y = pisir(g, undefined, ince); y.position.copy(g.position); y.rotation.copy(g.rotation); y.scale.copy(g.scale); return y; }
// İnsan beş parçaya iner: gövde, iki bacak, iki kol. Aynı tipten istediğin kadar kopya çıkar
export function hafifInsan(g) {
  const kol = g.kol ?? g.kollar; kol.forEach(k => { if (k.on) k.on.rotation.x = -.4; }); g.updateMatrixWorld(true); const uz = [...g.bacak, ...kol], n = new T.Group(); n.add(pisir(g, new Set(uz), .034));
  for (const u of uz) { const w = new T.Group(); w.position.setFromMatrixPosition(u.matrixWorld); w.add(pisir(u, undefined, .034)); n.add(w); } return n;
}
// faz ilerledikçe yürür; miktar 0 ise durur
export function hafifAdim(n, faz, miktar) { const a = Math.sin(faz) * .62 * miktar, [, b0, b1, k0, k1] = n.children; b0.rotation.x = a; b1.rotation.x = -a; k0.rotation.set(-a * .8, 0, -.1); k1.rotation.set(a * .8, 0, .1); n.children[0].position.y = b0.position.y0 ?? 0; }

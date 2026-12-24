// Eldeki paralar: seçerken yelpaze (her banknotun sayısı görünür), yuvaya giderken bantlı tek deste.
// Yer hesabı burada, çizim sahne.js'te. Ölçüler çalışanın kendi boyuna göre (ölçek 1).
const EN = .833, ILERI = .33, ORTA = 1.64; // banknotun genişliği, gövdenin önüne uzaklık, paranın ortası (şapkanın hemen üstü)
// el: banknot sırası (0 en büyük). Dönen: her banknot için x, y, z, açı. Aynı banknotlar üst üste, farklılar yan yana.
export function eldeYer(el, toplu) {
  const cesit = [...new Set(el)].sort((a, b) => a - b), n = cesit.length, adim = n > 1 ? Math.min(.36, 1.15 / (n - 1)) : 0, kac = {};
  return el.map((i, sira) => {
    const g = cesit.indexOf(i), ust = kac[i] = (kac[i] ?? -1) + 1;
    if (toplu) return { x: ((sira * 7) % 5 - 2) * .006, y: ORTA + (sira % 3) * .006, z: -g * .03 - ust * .012, aci: ((sira * 3) % 5 - 2) * .012 };
    const o = g - (n - 1) / 2; return { x: o * adim + ust * .035, y: ORTA + ust * .045 - o * o * .022, z: -g * .034 - ust * .012, aci: -o * .1 }; // büyük para önde ve solda: arkadakinin sağdaki sayısı açıkta kalır
  });
}
export const ELDE = { EN, ILERI, ORTA, kol: { x: -2.95, z: .2, uzat: 1.62 } };

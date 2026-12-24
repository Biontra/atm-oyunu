// Yavaş telefonda kaliteyi basamak basamak düşürür. Bütün sahneler aynı bekçiden geçer: gişede akıcı olan cihaz haritada zorlanabilir.
// 40 ms sınırı bilerek 30 karenin (33 ms) üstünde: düşük güç kipindeki iPhone boşuna kalite kaybetmez.
export const SINIR = .04, KARE = 90, ISINMA = 30;
export function hizBekcisi(basamaklar) { // basamak: yapacak işi varsa yapıp true döner, kalmadıysa false
  let sahne = null, isin = 0, n = 0, ms = 0;
  return { kare(dt, ad) {
    if (ad !== sahne) { sahne = ad; isin = ISINMA; n = ms = 0; } // sahne açılırken takılan ilk kareler sayılmaz
    if (isin > 0) { isin--; return false; } ms += dt; if (++n < KARE) return false;
    const yavas = ms / n > SINIR; n = ms = 0; if (!yavas) return false; isin = ISINMA; return basamaklar.some(f => f());
  } };
}

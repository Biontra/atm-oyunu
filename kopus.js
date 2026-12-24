// Telefon, sayfa arkadayken çizim gücünü geri alabilir (iPhone'da sık). Oyun durur ve kaydedilir; ekran kendi dönmezse sayfa kayıttan açılır.
export const BEKLE = 4000, EN_COK = 2, ANAHTAR = "atm-kopus";
export function kopusKur({ tuval, kaydet, belge = document, depo = () => globalThis.sessionStorage, yenile = () => location.reload(), sonra = setTimeout }) {
  let kopuk = false, sayac = 0;
  const kac = () => { try { return Number(depo().getItem(ANAHTAR)) || 0; } catch { return EN_COK; } }; // sayılamıyorsa yenileme döngüsüne girmesin
  const bekle = () => { const no = ++sayac; sonra(() => { if (!kopuk || no !== sayac || belge.hidden) return; const n = kac(); if (n >= EN_COK) return; try { depo().setItem(ANAHTAR, n + 1); } catch { return; } yenile(); }, BEKLE); };
  tuval.addEventListener("webglcontextlost", () => { kopuk = true; kaydet(); belge.body.classList.add("kopuk"); bekle(); });
  tuval.addEventListener("webglcontextrestored", () => { kopuk = false; sayac++; belge.body.classList.remove("kopuk"); });
  belge.addEventListener("visibilitychange", () => { if (kopuk && !belge.hidden) bekle(); });
  return { kopuk: () => kopuk };
}

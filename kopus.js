// Telefon, sayfa arkadayken çizim gücünü geri alabilir (iPhone'da sık). Oyun durur ve kaydedilir, sonra sayfa kayıttan açılır:
// ekran kendiliğinden dönse bile bir kez çizilip saklanan resimler (camdaki sokak, ortam ışığı) boş kalır.
export const BEKLE = 4000, SAGLAM = 30000, EN_COK = 2, ANAHTAR = "atm-kopus";
export function kopusKur({ tuval, kaydet, belge = document, depo = () => globalThis.sessionStorage, yenile = () => location.reload(), sonra = setTimeout }) {
  let kopuk = false, dondu = false, sayac = 0; const sinif = belge.body.classList;
  const kac = () => { try { return Number(depo().getItem(ANAHTAR)) || 0; } catch { return EN_COK; } }; // sayılamıyorsa yenileme döngüsüne girmesin
  const yaz = n => { try { depo().setItem(ANAHTAR, n); return true; } catch { return false; } };
  // Üst üste en çok EN_COK kez kendiliğinden yenilenir. Hak bittiyse dönen ekranla oyun sürer, dönmeyende düğme çıkar
  const ac = () => { const n = kac(); if (n < EN_COK && yaz(n + 1)) return yenile(); if (dondu) { kopuk = false; sinif.remove("kopuk"); sinif.remove("kopukSon"); } else sinif.add("kopukSon"); };
  const bekle = () => { const no = ++sayac; sonra(() => { if (kopuk && no === sayac && !belge.hidden) ac(); }, BEKLE); };
  tuval.addEventListener("webglcontextlost", () => { kopuk = true; dondu = false; kaydet(); sinif.add("kopuk"); bekle(); });
  tuval.addEventListener("webglcontextrestored", () => { dondu = true; sayac++; if (!belge.hidden) ac(); });
  belge.addEventListener("visibilitychange", () => { if (kopuk && !belge.hidden) dondu ? ac() : bekle(); });
  sonra(() => { if (!kopuk && kac()) yaz(0); }, SAGLAM); // yarım dakika sorunsuz çizdiyse hak tazelenir
  return { kopuk: () => kopuk, yeniden: () => { yaz(0); yenile(); } };
}

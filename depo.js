// Tarayıcıdaki kayıt. Eski kayıt hiçbir zaman sessizce silinmez: baştan başlanınca ya da okunamayınca yedeğe geçer.
export const KAYIT = "atm-oyunu", YEDEK = "atm-oyunu-yedek", SES = "atm-oyunu-ses";
// ek: deneme kipi kendi kaydını ayrı yerde tutar, asıl kayda dokunmaz
export function depoKur(yer, kapali = false, ek = "") {
  const al = k => { try { return yer.getItem(k + ek); } catch { return null; } }, koy = (k, v) => { try { if (!kapali) yer.setItem(k + ek, v); } catch { /* gizli pencerede kayıt olmayabilir */ } };
  const yedekle = () => { const x = al(KAYIT); if (x) koy(YEDEK, x); };
  return {
    al, koy, yedekle,
    // iki kaydın yerini değiştirir: dönmek de geri alınabilir
    yedegeDon: () => { const y = al(YEDEK), x = al(KAYIT); if (!y) return false; koy(KAYIT, y); if (x) koy(YEDEK, x); return true; },
    // Kaydı açar; açılmıyorsa üstüne yazılmadan önce yedeğe koyar
    ac: oku => { const x = al(KAYIT), y = oku(x); if (x && !y.s) yedekle(); return y; },
  };
}

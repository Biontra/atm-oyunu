// Tarayıcıdaki kayıt. Eski kayıt hiçbir zaman sessizce silinmez: baştan başlanınca ya da okunamayınca yedeğe geçer.
export const KAYIT = "atm-oyunu", YEDEK = "atm-oyunu-yedek", BOZUK = "atm-oyunu-bozuk", SES = "atm-oyunu-ses";
// ek: deneme kipi kendi kaydını ayrı yerde tutar, asıl kayda dokunmaz
export function depoKur(yer, kapali = false, ek = "") {
  let gorulen = null; // bu sekmenin son okuduğu ya da yazdığı asıl kayıt
  const ham = k => { try { return yer.getItem(k + ek); } catch { return null; } }, al = k => { const x = ham(k); if (k === KAYIT) gorulen = x; return x; };
  // Oyun iki sekmede açıkken öbür sekme ilerlemişse doğru: o kaydın üstüne eski hâl yazılmaz
  const degisti = () => { const x = kapali ? null : ham(KAYIT); return x !== null && x !== gorulen; };
  // Yazabildiyse doğru döner (gizli pencerede ya da depo doluyken yazamayabilir)
  const koy = (k, v) => { if (kapali || k === KAYIT && degisti()) return false; try { yer.setItem(k + ek, v); } catch { return false; } if (k === KAYIT) gorulen = v; return true; };
  const yedekle = () => { const x = al(KAYIT); if (x) koy(YEDEK, x); };
  return {
    al, koy, yedekle, degisti,
    // iki kaydın yerini değiştirir: dönmek de geri alınabilir
    yedegeDon: () => { const y = al(YEDEK), x = al(KAYIT); if (!y || !koy(KAYIT, y)) return false; /* yer yoksa yedek yerinde kalır */ if (x) koy(YEDEK, x); return true; },
    // Kaydı açar. Açılmıyorsa sağlam yedeği dener; o da yoksa bozuk kaydı üstüne yazılmadan yedeğe koyar
    ac: oku => { const x = al(KAYIT), y = oku(x); if (!x || y.s) return y; const e = al(YEDEK), z = e ? oku(e) : null; if (z?.s) { koy(KAYIT, e); koy(BOZUK, x); return z; } /* asıl yeri de sağlam olur: hemen baştan başlanırsa yedek bozuk metinle ezilmez */ yedekle(); return y; },
  };
}

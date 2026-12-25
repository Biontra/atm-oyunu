// Deneme linki (?deneme=ekip2 ya da ?deneme=disari): ne kadar oynandı, nerede bırakıldı, ilk yükseltme ne zaman geldi. Normal linkte hiçbir şey sayılmaz, hiçbir yere bağlanılmaz.
// İsim, IP, telefon bilgisi yok; oturum numarası rastgele. Oyuncu "İstemiyorum" derse kapanır.
import { GRUPLAR } from "./olcum/dogrula.js";
export const ADRES = "https://atm-olcum.kaanyunusemre.com", ANAHTAR = "atm-deneme", SURUM = 4; // oyunda denenen şey değişince bir artar: önce ve sonra ayrı okunur
const rastNo = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, "0")).join("");
export const yukseltti = s => Object.keys(s.takili ?? {}).length > 0 || (s.atm ?? []).reduce((a, b) => a + b, 0) > 1;
// soru: URLSearchParams, depo: localStorage gibi. Dönen: grup adı ya da "" (ölçüm yok)
export function grupBul(soru, depo) { let e = ""; try { e = depo.getItem(ANAHTAR) ?? ""; } catch { /* gizli sekme */ } if (e === "kapali") return ""; const g = soru.get("deneme"); if (GRUPLAR.includes(g)) { try { depo.setItem(ANAHTAR, g); } catch { /* gizli sekme */ } return g; } return GRUPLAR.includes(e) ? e : ""; }
export function olcumKur({ grup, dar, gonder, durum, no = rastNo() }) { // durum(): { s, yer, oynuyor }
  let sn = 0, bakti = 0, ilk = null, son = "", bekleyen = 0, acik = !!grup;
  const kayit = () => { const { s, yer } = durum(); return { no, grup, surum: SURUM, sn: Math.round(sn), ilk, gun: s.gun, bolge: s.sube, islem: s.islem, yer, dar: dar ? 1 : 0 }; };
  const yolla = () => { if (!acik || sn < 3 && bakti < 3) return false; /* açılışta çıkan da sayılır: sn 0, yer acilis */ const k = JSON.stringify(kayit()); if (k === son) return false; son = k; bekleyen = 0; gonder("/oturum", k); return true; };
  return {
    // Her karede: yalnız görünen ve oynanan süre sayılır
    kare(dt) { if (!acik) return; const d = durum(); dt = Math.min(1, Math.max(0, dt)); if (!d.oynuyor) { bakti += dt; return; } sn += dt; bekleyen += dt; if (ilk === null && yukseltti(d.s)) { ilk = Math.round(sn); yolla(); } else if (bekleyen >= 60) yolla(); },
    yolla, gorus(x) { if (!acik) return; gonder("/gorus", JSON.stringify({ no, grup, surum: SURUM, ...x })); }, kapat() { acik = false; }, acikMi: () => acik, eskiKayit(s) { if (yukseltti(s)) ilk = -1; } // yükseltmesi önceki oturumda alınmış: süre bilinmez
  };
}
export const postala = (yol, govde) => { try { if (navigator.sendBeacon?.(ADRES + yol, govde)) return; } catch { /* düşerse fetch */ } fetch(ADRES + yol, { method: "POST", body: govde, keepalive: true }).catch(() => {}); };

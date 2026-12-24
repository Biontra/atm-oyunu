// Gelen kaydın denetimi: beklenmeyen alan yazılmaz, sayı aralık dışıysa kayıt alınmaz
export const GRUPLAR = ["ekip2", "disari"], YERLER = ["acilis", "gise", "sabah", "aksam", "yol", "mahalle", "dukkan", "salon", "icerisi", "gece", "banka", "ev"], HAFTA = ["evet", "belki", "hayir"];
const tam = (x, en) => Number.isInteger(x) && x >= 0 && x <= en, no = x => typeof x === "string" && /^[0-9a-f]{16}$/.test(x);
const metin = x => typeof x === "string" ? x.replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 200) : "";
export function oturum(b) {
  if (!b || typeof b !== "object" || !no(b.no) || !GRUPLAR.includes(b.grup) || !YERLER.includes(b.yer) || !tam(b.sn, 86400) || !tam(b.gun, 5000) || !tam(b.bolge, 4) || !tam(b.islem, 1e6) || !tam(b.surum, 99)) return null;
  return { no: b.no, grup: b.grup, surum: b.surum, sn: b.sn, ilk: tam(b.ilk, 86400) ? b.ilk : null, gun: b.gun, bolge: b.bolge, islem: b.islem, yer: b.yer, dar: b.dar ? 1 : 0 };
}
export function gorus(b) {
  if (!b || typeof b !== "object" || !no(b.no) || !GRUPLAR.includes(b.grup) || !HAFTA.includes(b.hafta) || !tam(b.surum, 99)) return null; const eglence = metin(b.eglence), birakma = metin(b.birakma); return eglence || birakma ? { no: b.no, grup: b.grup, surum: b.surum, eglence, birakma, hafta: b.hafta } : null;
}

// Saklanma kuralları: çizim bilmez, yalnız durumu ilerletir. Sokak soldan (0) sağa (boy) uzanır, uzunluklar sahnenin birimi
const rnd = o => { o.tohum = (o.tohum + 0x6d2b79f5) | 0; let t = Math.imul(o.tohum ^ (o.tohum >>> 15), 1 | o.tohum); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sinir = (x, a, b) => Math.max(a, Math.min(b, x)), sayi = (x, yoksa) => (typeof x === "number" || typeof x === "string") && x !== "" && Number.isFinite(+x) ? +x : yoksa;
export const EN_ZOR = 8, BOY = 54, HIZ = 1.7, KAC = 4, COMEL = .22; // yürüyüş, saklanma yerine kaçış, çömelme süresi
export const FENER = .55, DUYAR = 1.5, ISIK = 1.7; // fenerin polisten uzaklığı; köpeğin ve sensörün duyduğu yarı yol; lambanın aydınlattığı yarı yol
export const YERLER = ["cop", "agac", "kulube", "simit", "kapi"], ESYALAR = ["çanta", "defter", "çaydanlık"];
// Soldaki kolay uç, sağdaki zor uç. dolum: fenerin içinde kaç saniyede yakalanılır, erisim: bırakınca ne kadar uzaktaki yere kaçılır
const UC = { hiz: [.95, 1.2], menzil: [2.55, 3.05], isaret: [1.15, .82], dolum: [3.5, 2.3], erisim: [2.05, 1.55], aralik: [3.7, 4.2], dur: [1.0, .65], sogu: [.05, .03] };
export const ayar = seviye => { const u = sinir(sayi(seviye, 0), 0, EN_ZOR) / EN_ZOR; return { ...Object.fromEntries(Object.entries(UC).map(([k, [a, b]]) => [k, a * (b / a) ** u])), erken: u < .2 ? 0 : .22 * u, kulak: u < .2 ? 0 : .35 + .2 * u }; }; // erken: yolun ortasında dönme olasılığı, kulak: arkasındaki adımı duyduğu uzaklık
const DONGU = { kopekler: [3.2, 2], lambalar: [2.6, 2] }; // köpek uyur, uyanır; sensör kapanır, açılır
export const HABER = .6; // açılmadan bu kadar önce belli eder: kulak dikilir, ışık yanıp söner

export function kur(tohum, seviye = 0, veri) {
  const v = veri && typeof veri === "object" ? veri : {}, z = ayar(seviye), o = { tohum: sayi(tohum, 1) | 0, seviye: sinir(sayi(seviye, 0), 0, EN_ZOR), z, boy: sinir(sayi(v.boy, BOY), 36, 90), esya: ESYALAR.includes(v.esya) ? v.esya : ESYALAR[0], varis: typeof v.varis === "string" && v.varis.trim() ? v.varis.trim().slice(0, 16) : "ATM", t: 0, x: .6, basili: false, hareket: false, yer: null, comel: 0, gizli: false, suphe: 0, enSuphe: 0, goren: -1, gorulme: 9, bitti: false, kazandi: false };
  o.yerler = []; for (let x = 3.2, once = -1; x < o.boy - 2.6; x += z.aralik * (.88 + .24 * rnd(o))) { let i = Math.floor(rnd(o) * 5); if (i === once) i = (i + 1 + Math.floor(rnd(o) * 4)) % 5; once = i; o.yerler.push({ x, tur: YERLER[i] }); }
  // Bölge: iki ucunda saklanacak yer, içinde en az bir yer. Polis arasında gider gelir
  o.bolgeler = []; const y = o.yerler; for (let i = 0; i < y.length - 1;) { let j = i + 2; while (j < y.length && y[j].x - y[i].x < 9) j++; if (j >= y.length) { if (o.boy - 2 - y[i].x > 7.5) o.bolgeler.push({ a: y[i].x + .9, b: o.boy - 2 }); else if (o.bolgeler.length) o.bolgeler.at(-1).b = o.boy - 2; break; } o.bolgeler.push({ a: y[i].x + .9, b: y[j].x - 1.3 }); i = j; }
  for (const k of y) if (k.tur === "kapi" && o.bolgeler.some(b => Math.abs(b.b - k.x) < 1.25)) k.tur = "agac"; // köşe başına kapı girişi sığmaz
  o.polisler = Array.from({ length: Math.min(sayi(v.polis, 1) >= 2 ? 2 : 1, o.bolgeler.length) }, (_, i) => { const b = o.bolgeler[i], p = { x: b.b - rnd(o) * 1.5, yon: -1, hal: "yuru", sure: 0, hedef: 0, bolge: i }; hedefSec(o, p); return p; });
  const ara = []; for (let i = 1; i < y.length - 1; i++) if (y[i + 1].x - y[i].x > DUYAR * 2 + .2) ara.push((y[i].x + y[i + 1].x) / 2); const engel = n => Array.from({ length: Math.min(n, ara.length) }, () => ({ x: ara.splice(Math.floor(rnd(o) * ara.length), 1)[0], t: rnd(o) * 4, acik: false, sus: 0, yanik: 0 })), s = o.seviye;
  o.kopekler = engel(s >= 7 ? 2 : s >= 3 ? 1 : 0); o.lambalar = engel(s >= 5 ? 1 : 0); return o;
}
function hedefSec(o, p) { const { a, b } = o.bolgeler[p.bolge], uc = p.yon > 0 ? b : a; p.hedef = rnd(o) < o.z.erken ? p.x + (uc - p.x) * (.4 + .4 * rnd(o)) : uc; }
const isaretVer = (o, p, k, ol) => { p.hal = "isaret"; p.sure = o.z.isaret * k; ol.push({ tur: "isaret", polis: o.polisler.indexOf(p) }); };

export function ilerle(o, dt) {
  dt = Number.isFinite(dt) ? sinir(dt, 0, .1) : 0; if (o.bitti || !dt) return []; o.t += dt; const ol = []; yuru(o, dt, ol); o.polisler.forEach(p => devriye(o, p, dt, ol)); cevre(o, dt, ol); bak(o, dt, ol);
  if (!o.bitti && o.x >= o.boy) bitir(o, true, ol); return ol;
}
function yuru(o, dt, ol) {
  o.hareket = false; if (o.basili) { o.x = Math.min(o.boy, o.x + HIZ * dt); o.hareket = true; return; } if (o.yer === null || o.gizli) return; const d = o.yerler[o.yer].x - o.x;
  if (d) { o.x = Math.abs(d) <= KAC * dt ? o.yerler[o.yer].x : o.x + Math.sign(d) * KAC * dt; o.hareket = true; } else if ((o.comel += dt) >= COMEL) { o.gizli = true; ol.push({ tur: "gizlendi", yer: o.yer }); }
}
function devriye(o, p, dt, ol) {
  const b = o.bolgeler[p.bolge], yeni = p.bolge + o.polisler.length;
  if (o.x > b.b + .9 && o.x - p.x > 3.4 && yeni < o.bolgeler.length) { p.bolge = yeni; p.x = o.bolgeler[yeni].b; p.yon = -1; p.hal = "cik"; p.sure = 1.2; return; } // arka sokaktan dolanıp öndeki köşeden çıkar
  if (p.hal === "yuru") { const d = (p.hedef - p.x) * p.yon, git = o.z.hiz * dt; if (d <= git) { p.x += Math.max(0, d) * p.yon; p.hal = "dur"; p.sure = o.z.dur * (.7 + .6 * rnd(o)); } else p.x += git * p.yon; const arka = (p.x - o.x) * p.yon; if (o.hareket && arka > 0 && arka < o.z.kulak) isaretVer(o, p, 1, ol); return; } // dibindeki ayak sesini duyar
  if ((p.sure -= dt) > 0) return; if (p.hal === "dur") isaretVer(o, p, 1, ol); else { if (p.hal === "isaret") p.yon = -p.yon; p.hal = "yuru"; hedefSec(o, p); }
}
function cevre(o, dt, ol) {
  for (const tur in DONGU) for (const e of o[tur]) { const [kapali, acik] = DONGU[tur]; e.t = (e.t + dt) % (kapali + acik); e.acik = e.t >= kapali; e.haber = !e.acik && e.t > kapali - HABER; e.sus = Math.max(0, e.sus - dt); e.yanik = Math.max(0, e.yanik - dt); }
  if (!o.hareket) return; const yakin = e => e.acik && !e.sus && Math.abs(e.x - o.x) < DUYAR;
  for (const e of o.kopekler) if (yakin(e)) { e.sus = 3.5; o.suphe = Math.min(1, o.suphe + .1); ol.push({ tur: "havla", x: e.x }); const p = o.polisler.filter(p => p.hal !== "cik" && Math.abs(p.x - o.x) < 14).sort((a, b) => Math.abs(a.x - o.x) - Math.abs(b.x - o.x))[0]; if (p && p.hal !== "isaret" && (o.x - p.x) * p.yon < 0) isaretVer(o, p, .8, ol); }
  for (const e of o.lambalar) if (yakin(e)) { e.sus = 3; e.yanik = 3; ol.push({ tur: "lamba", x: e.x }); }
}
// Polis oyuncuyu ne kadar iyi görüyor: 0 görmez, yakında 1.4. Yanan lambanın altındaki uzaktan da seçilir
export function gorur(o, p) { if (o.gizli || p.hal === "cik") return 0; const d = (o.x - p.x) * p.yon - FENER, L = o.z.menzil; if (d > -FENER && d < L) return .55 + .85 * (1 - Math.max(0, d) / L); return d > 0 && d < 6.5 && o.lambalar.some(e => e.yanik && Math.abs(e.x - o.x) < ISIK) ? .7 : 0; }
function bak(o, dt, ol) {
  let en = 0; o.goren = -1; o.polisler.forEach((p, i) => { const g = gorur(o, p); if (g > en) { en = g; o.goren = i; } }); if (en) { if (o.gorulme > .8) ol.push({ tur: "fark", polis: o.goren }); o.gorulme = 0; o.suphe = Math.min(1, o.suphe + en / o.z.dolum * dt); } else o.gorulme += dt;
  o.enSuphe = Math.max(o.enSuphe, o.suphe); if (!en && o.gizli) o.suphe = Math.max(o.enSuphe * .5, o.suphe - o.z.sogu * dt); if (o.suphe >= 1) bitir(o, false, ol); // saklanınca ortalık soğur ama yarısı akılda kalır
}
function bitir(o, kazandi, ol) { o.bitti = true; o.kazandi = kazandi; o.basili = o.hareket = false; ol.push({ tur: "bitti", kazandi, derece: derece(o), puan: yuzde(o) }); }
export const yuzde = o => Math.round(o.suphe * 100), derece = o => !o.kazandi ? 0 : o.suphe <= .15 ? 3 : o.suphe <= .5 ? 2 : 1;

// Parmak indi: kalk ve yürü. Parmak kalktı: en yakın yere saklan, yer uzaksa don kal
export function bas(o) { if (o.bitti || o.basili) return []; const g = o.gizli; o.basili = true; o.gizli = false; o.yer = null; o.comel = 0; return g ? [{ tur: "cikti" }] : []; }
export function birak(o) {
  if (o.bitti || o.gizli) return []; o.basili = false; o.comel = 0; let en = null; o.yerler.forEach((y, i) => { const d = Math.abs(y.x - o.x); if (d <= o.z.erisim && (en === null || d < Math.abs(o.yerler[en].x - o.x))) en = i; }); o.yer = en; return en === null ? [{ tur: "acikta" }] : [];
}

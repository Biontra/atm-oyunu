// Gişede parmağın dili: paraya iki kez dokunmak "ver", bakılan parayı sürükleyip bırakmak "parçala" ya da "kasaya koy" demektir. Çizim bilmez, ölçüler ekran pikselidir
const SURE = 320, YAKIN = 46, AYNI = 14, BASLA = 11, PAY = 14;
// Kısa arayla aynı yere ikinci dokunuşta true. unut(): araya başka iş girdi
export function ciftKur() { let x0 = 0, y0 = 0, t0 = -1e9; const f = (x, y, t) => { const ok = t - t0 < SURE && Math.hypot(x - x0, y - y0) < YAKIN; x0 = x; y0 = y; t0 = ok ? -1e9 : t; return ok; }; f.unut = () => { t0 = -1e9; }; f.ayniYer = (x, y) => Math.hypot(x - x0, y - y0) < AYNI; /* para yelpazede kayarken parmak yerinden oynamadıysa niyet aynıdır */ return f; }
export const CIFT_BEKLE = SURE; // tek dokunuşun işi bu kadar bekletilir ki ikincisi yetişsin
export const basladi = (x0, y0, x, y) => Math.hypot(x - x0, y - y0) > BASLA;
const icinde = ([x, y, w, h], px, py, pay = 0) => px >= x - pay && px <= x + w + pay && py >= y - pay && py <= y + h + pay;
// y: { para, kiyici: [x, y, en, boy], kasetUst, alt: düğmelerin başladığı yer, dugme: { parcala, ver } }. Dönen: "parcala" | "kasa" | null
export function birakilan(y, px, py) {
  for (const [ad, ne] of [["parcala", "parcala"], ["ver", "kasa"]]) if (y.dugme[ad] && icinde(y.dugme[ad], px, py, 5)) return ne;
  if (py >= y.kasetUst) return py < y.alt ? "kasa" : null;
  return py > y.para[1] + y.para[3] + 4 && icinde(y.kiyici, px, py, PAY) ? "parcala" : null;
}
// Büyüteci sürüklerken parmak kâğıdın çok altına inerse artık parayı taşıyor demektir. kay: parmağın aleti ortasından ne kadar aşağıdan tuttuğu
export const kagittanCikti = (y, px, py, kay) => py - Math.max(0, kay) > y.para[1] + y.para[3] + 62;
// u: 0 yerinde, 1 parmakta. olcek: paranın büyüklüğü, yukari: parmağın kaç piksel üstünde durduğu
export const tasima = u => ({ olcek: 1 - .52 * u, yukari: 34 * u });
// Konuşmayı ya da mini oyunu hızlı hızlı dokunarak geçen parmağın altında pencere açılır ya da kapanırsa, o dokunuşlar alttan çıkan düğmeye basmış sayılmaz.
// Parmak durana kadar yutar ama pencere değiştikten enCok sonra bırakır. Klavye ve robot (detail 0) beklemez
export function kapiKur({ ara = 500, enCok = 1600 } = {}) { let ilk = -1e9, son = -1e9; return { degisti(t) { ilk = son = t; }, yut(t, detail) { if (!(detail > 0) || t - son >= ara || t - ilk >= enCok) return false; son = t; return true; } }; }
// Basılı tutulan oyunlarda söz ilk parmağındır: o kalkana kadar öbür parmak ne basar ne bırakır
export function ilkParmak() { const B = new Set(); return (tip, id, birincil) => { if (tip === "in" && birincil) B.clear(); const ilk = B.size ? B.values().next().value : id; if (tip === "in") B.add(id); else if (tip === "kalk") B.delete(id); return ilk === id; }; }

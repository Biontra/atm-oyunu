// Haritada el: tek parmak gezdirir, iki parmak büyütür, kısa dokunuş basar. Farede tekerlek, dokunmatik yüzeyde iki parmak da büyütür. Haritayı bilmez, ne istendiğini söyler.
const ESIK = 9; // bu kadar piksel oynamadan gezdirme sayılmaz
export function haritaEli({ acik, harita, dokun, simdi = () => performance.now() }) {
  const P = new Map(); let bas = null, gezdi = false, an = 0;
  const orta = () => { const L = [...P.values()]; return [(L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2, Math.max(24, Math.hypot(L[0][0] - L[1][0], L[0][1] - L[1][1]))]; };
  const sure = () => { const s = simdi(), d = (s - an) / 1000; an = s; return Math.max(.004, d); };
  return {
    in(id, x, y, ilk) { if (ilk || !acik()) P.clear(); /* ilk parmak yeniden iniyorsa eskisinin kalkışı kaybolmuştur */ if (!acik()) return false; P.set(id, [x, y]); harita().birak(true); an = simdi(); if (P.size === 1) { bas = [x, y]; gezdi = false; } else gezdi = true; return true; },
    kay(id, x, y) {
      const p = P.get(id); if (!p) return; if (!acik()) { P.set(id, [x, y]); gezdi = true; return; } // pencere açıkken gezdirmez ama parmağın yerini bilir, kapanınca harita sıçramaz
      if (P.size > 1) { const [a, b, d] = orta(); P.set(id, [x, y]); const [c, e, f] = orta(), sn = sure(); if (a !== c || b !== e) harita().kaydir(a, b, c, e, sn); if (d !== f) harita().buyut(f / d, c, e, true); return; }
      if (!gezdi && Math.hypot(x - bas[0], y - bas[1]) < ESIK) return;
      gezdi = true; harita().kaydir(p[0], p[1], x, y, sure()); P.set(id, [x, y]);
    },
    kalk(id, iptal) { if (!P.delete(id) || !acik()) return; if (P.size) return; harita().birak(!gezdi || simdi() - an > 90); if (!gezdi && !iptal) dokun(...bas); },
    teker(dy, kistir, x, y) { if (!acik()) return; harita().buyut(Math.exp(-Math.max(-140, Math.min(140, dy)) * (kistir ? .011 : .0017)), x, y); },
  };
}
// Etiketler haritanın üstünde duran düğmelerdir. Oradan başlayan çekiş de haritayı gezdirir, kıpırdamayan dokunuş düğmenin kendisine kalır.
export function etikettenCek(kap, { el, yeri, yakala }) {
  const P = new Map(); let cekti = false;
  kap.addEventListener("pointerdown", e => { cekti = false; if (el.in(e.pointerId, ...yeri(e), e.isPrimary)) P.set(e.pointerId, [e.clientX, e.clientY]); });
  kap.addEventListener("pointermove", e => { const p = P.get(e.pointerId); if (!p) return; el.kay(e.pointerId, ...yeri(e)); if (Math.hypot(e.clientX - p[0], e.clientY - p[1]) < ESIK) return; P.delete(e.pointerId); cekti = true; yakala(e.pointerId); });
  for (const x of ["pointerup", "pointercancel"]) kap.addEventListener(x, e => { if (P.delete(e.pointerId)) el.kalk(e.pointerId, true); });
  kap.addEventListener("click", e => { if (!cekti || !e.detail) return; cekti = false; e.stopImmediatePropagation(); e.preventDefault(); }, true); // çekişin sonunda etikete basılmış sayılmaz
}

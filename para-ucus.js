// Kazanç görünür olsun: madeni paralar kazanıldığı yerden sayaca uçar, sayaç da sayarak artar
export const kacPara = x => x <= 0 ? 0 : Math.min(6, 1 + Math.floor(Math.sqrt(x) / 1.6));
// Ekranda görünen para gerçeğe yumuşakça yaklaşır, geride kalmaz: fark küçülünce tam değer yazılır
export function yaklas(gor, hedef, dt) { if (!Number.isFinite(gor)) return hedef; const f = hedef - gor; return Math.abs(f) < 1 || dt > .6 ? hedef : gor + f * Math.min(1, dt * 7); }
export function paraUcur(kap, nereden, sayac, n) {
  if (!n || !kap.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const K = kap.getBoundingClientRect(), h = sayac.getBoundingClientRect(), X = h.left - K.left + h.width / 2, Y = h.top - K.top + h.height / 2;
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i"), [x, y] = nereden, a = -1.2 + i / Math.max(1, n - 1) * 2.4, sx = x + Math.sin(a) * 46, sy = y - 34 - Math.cos(a) * 26; e.className = "madeni"; kap.append(e);
    const yol = e.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(1.1) rotateY(180deg)`, opacity: 1, offset: .3, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate(${X}px,${Y}px) scale(.7) rotateY(720deg)`, opacity: 1 }], { duration: 620 + i * 55, easing: "cubic-bezier(.2,.8,.4,1)", fill: "both" });
    const bitir = () => { e.remove(); if (i === n - 1) sayac.animate([{ transform: "scale(1)" }, { transform: "scale(1.16)" }, { transform: "scale(1)" }], { duration: 220 }); }; yol.onfinish = bitir; yol.oncancel = () => e.remove(); setTimeout(() => e.isConnected && e.remove(), 1600); // arka sekmede olay gelmezse de kalmasın
  }
}

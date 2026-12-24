// Aynı tohum aynı oyunu getirir (mulberry32). Sayaç oyuncunun kaydında durur
export function rastgele(s) {
  let t = s.tohum = (s.tohum + 0x6D2B79F5) | 0;
  t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
export const sec = (s, dizi) => dizi[Math.floor(rastgele(s) * dizi.length)];

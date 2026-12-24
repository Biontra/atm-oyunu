// Haritadaki etiketin yeri: istediği yükseklik doluysa en yakın boşluğa kayar. Kutu: [sol, üst, sağ, alt], etiket alt ortasından tutulur
export function bosYer(dolu, a, b, w, h, ust, alt, ara = 5) {
  const yan = dolu.filter(k => k[0] < a + w / 2 + ara && a - w / 2 - ara < k[2]), bos = y => yan.every(k => y <= k[1] - ara + .01 || y - h >= k[3] + ara - .01);
  if (bos(b)) return b; const aday = yan.flatMap(k => [k[1] - ara, k[3] + ara + h]).filter(y => y >= ust && y <= alt && bos(y)).sort((x, y) => Math.abs(x - b) - Math.abs(y - b)); return aday[0] ?? b;
}

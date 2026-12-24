// Uçan yazının yeri: ekrandakilere çarpmayan en yakın yükseklik. Yer kalmadıysa istendiği yer
export function bosYer(k, dolu, ust = 90, alt = 780) {
  const bos = y => y >= ust && y <= alt && !dolu.some(q => Math.abs(q.x - k.x) < (q.en + k.en) / 2 && Math.abs(q.y - y) < (q.boy + k.boy) / 2);
  if (!dolu.length || bos(k.y)) return k.y;
  for (let u = 4; u <= 320; u += 4) for (const y of [k.y + u, k.y - u]) if (bos(y)) return y; // önce aşağı: eskiler yukarı süzülüyor
  return k.y;
}

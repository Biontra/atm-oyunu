// Büyüteç (0) ve mor ışık (1): para üstünde nerede durdukları ve ne zaman gösterdikleri. Çizim bilmez. x, y: paranın eni ve boyu 0..1, y yukarı
export const KAP = .42, BUYUTME = [.27, .40]; // camın yarıçapı (paranın boyuna oranla), camın ortasında ve kenarında gösterdiği pay
export const YUZ_SAG = .41, YAZI = { sol: .44, sag: .96, y: .09 }, GIZLI = { x: .7, y: .5 }; // yüzün sağ kenarı, küçük yazı şeridi, gizli yüzün ortası (parca.js çizer)
const SAGDA = YUZ_SAG + KAP * 1.225 / 2, NET = .88; // çerçevesiyle birlikte yüze değmeyen en sol yer; camın net görünen kısmı
export const ILK = [{ x: .92, y: 1.23 }, { x: .31, y: .6 }]; // yeni parada bekledikleri yer: büyüteç sağ üst köşenin üstünde, bütünü ekranda, yüzü, rakamı ve yazıyı kapatmaz; sahteyi bulmak için sen sürüklersin
// Büyütecin net kısmına küçük yazıdan en az bir sözcük giriyor mu, mor ışık gizli yüzün üstünde mi
export function gorur(alet, x, y) { if (alet) return Math.hypot((x - GIZLI.x) * 2, y - GIZLI.y) < .3; const u = Math.min(YAZI.sag, Math.max(YAZI.sol, x)); return Math.hypot((u - x) * 2, YAZI.y - y) <= KAP * (BUYUTME[0] + (BUYUTME[1] - BUYUTME[0]) * NET * NET) * NET; }
// Sıradaki para: baktığın yerde bıraktıysan alet orada kalır (büyüteç yüze değiyorsa sağa kayar), başka yerdeyse kenara döner
export const sonrakiYer = (alet, son) => son && gorur(alet, son.x, son.y) ? { x: alet ? son.x : Math.max(son.x, SAGDA), y: son.y } : { ...ILK[alet] };
// Dokunulan yer (u, v paranın üstünde) neyi tutar: aletin kendisi (tuttuğun noktadan sürüklenir), para (alet oraya gider) ya da hiçbir şey. Paranın dışındaki kutular aleti oynatmaz
export function tutulan(alet, yer, u, v) {
  if (alet >= 0 && Math.hypot((u - yer.x) * 2, v - yer.y) < KAP * 1.3) return { ne: "alet", du: yer.x - u, dv: yer.y - v };
  return u > -.04 && u < 1.04 && v > -.15 && v < 1.1 ? { ne: "para", du: 0, dv: 0 } : null;
}

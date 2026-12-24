// Gün bitince müşterilerin makineye yapıştırdığı notlar: hız, doğruluk, kazanç. Çizim bilmez, aynı gün hep aynı notu verir
import { KAPIDA, KISILER } from "./hikaye-veri.js";
const SOZ = {
  hiz: { iyi: ["Hiç beklemedim, param hemen geldi.", "Sıra çok hızlı ilerledi.", "İki dakikada işimi bitirdim."], orta: ["Biraz bekledim ama paramı aldım.", "Sıra bugün yavaştı."], kotu: ["Çok bekledim, sonunda vazgeçtim.", "Sıra bir türlü ilerlemedi."] },
  dogru: { iyi: ["Param tam çıktı, eksiği yok.", "Saydım, kuruşu kuruşuna doğru.", "Bu makine hiç hata yapmıyor."], orta: ["Bir yanlışlık oldu ama düzeldi.", "Makine bugün bir kere hata yaptı."], kotu: ["Makine bugün sürekli hata yaptı.", "Bu makineye güvenim kalmadı."] },
  kasa: { rekor: ["Şubeler listesinde yükseldin.", "Raporun müdürün masasında.", "Hesaplar kuruşu kuruşuna tutuyor."], iyi: ["Bugün iyi kazandın.", "Kazancın yerinde, böyle devam et."], orta: ["Fena değil, daha iyisi olabilir."], kotu: ["Bugün az kazandın.", "Yarın daha hızlı çalışmalısın."], zarar: ["Bugün zarar ettin."] },
};
// Hata ya da giden müşteri varsa not o gün gerçekten olanı söyler
const HATA = { gercek: "Gerçek paramı sahte sanıp parçaladı!", sahte: "Bu makineden bana sahte para çıktı.", yasak: "Yasak denilen banknottan verdi.", enAz: "Az banknot verdi, hâlbuki kural belli.", haksizRet: "Belgem doğruydu, yine de geri çevirdi.", evrak: "Belgede yanlış vardı, hiç fark etmedi.", cocukAldi: "Çocuğun parasını almış, olacak iş mi?", cocukVerdi: "Oyun oynayan çocuğa para vermiş!", zula: "Paramın bir kısmı ortadan kayboldu.", kart: "Kartları karıştırdı, işim yarım kaldı." };
const GIDEN = { cek: "Para çekecektim, beklemekten vazgeçtim.", yatir: "Paramı yatıramadan gittim.", evrak: "Belgeme bakan olmadı, çıktım gittim.", boz: "Paramı bozduramadan gittim." };
// Akşam hesabı ekrana tam sayı iner: küsurat en büyük satıra eklenir, satırların toplamı Net'i tutar
const tam = x => Math.sign(x) * Math.floor(Math.abs(x) + 1e-6) || 0;
export function tamSatirlar(sat, net) { const L = sat.map(([a, x, ...k]) => [a, tam(x), ...k]), fark = tam(net) - L.reduce((t, x) => t + x[1], 0), b = sat.reduce((m, x, i) => Math.abs(x[1]) > Math.abs(sat[m][1]) ? i : m, 0); if (L[b]) L[b][1] += fark; return L; }
const sinif = p => p > 3 ? "iyi" : p > 2 ? "orta" : "kotu";
// O bölgede kapısı olan tanıdıklar; çaycı zaten altta konuşuyor
const tanidik = S => { const K = KAPIDA[S.kod] ?? {}; return [...new Set([...S.atmler.map(a => K[a.sahip] ?? a.sahip), ...Object.values(K)])].filter(k => KISILER[k] && k !== "cayci"); };
export function gunNotlari(E, s) {
  const h = s.hesap, g = s.gun, K = tanidik(E.subeler[s.sube]), al = L => L[g % L.length], oran = s.rekor > 0 ? h.net / s.rekor : 1;
  const hiz = [5, 4, 3, 2][h.kacan] ?? 1, dogru = [5, 3, 2][h.ihtar] ?? 1, kasa = h.net < 0 ? 1 : h.rekor ? 5 : oran >= .75 ? 4 : oran >= .45 ? 3 : 2;
  const neden = (h.neden ?? []).map(k => HATA[k]).filter(Boolean), giden = (h.giden ?? []).map(k => GIDEN[k]).filter(Boolean);
  // Söz verdiğin esnaf geldiyse ilk not onundur
  if (h.soz) { const iki = K.filter(k => k !== h.soz.kim); return [{ kim: h.soz.kim, puan: h.soz.tuttu ? 5 : hiz, soz: h.soz.tuttu ? "Sözünü tuttu, istediğim gibi verdi." : "Söz vermişti ama olmadı." }, { kim: iki[g % iki.length], puan: neden.length ? dogru : Math.min(dogru, hiz), soz: al(neden.length ? neden : giden.length ? giden : SOZ.dogru[sinif(dogru)]) }, { kim: "banka", puan: kasa, soz: al(SOZ.kasa[h.net < 0 ? "zarar" : h.rekor ? "rekor" : sinif(kasa)]) }]; }
  return [{ kim: K[g * 2 % K.length], puan: hiz, soz: al(giden.length ? giden : SOZ.hiz[sinif(hiz)]) }, { kim: K[(g * 2 + 1) % K.length], puan: dogru, soz: al(neden.length ? neden : SOZ.dogru[sinif(dogru)]) }, { kim: "banka", puan: kasa, soz: al(SOZ.kasa[h.net < 0 ? "zarar" : h.rekor ? "rekor" : sinif(kasa)]) }];
}
export const gunPuani = N => Math.round(N.reduce((t, n) => t + n.puan, 0) / N.length * 10) / 10;

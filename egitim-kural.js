// Gişedeki eğitim: ilk üç müşteride Hasan ne yapılacağını tek tek söyler, yalnız gösterdiği yere dokunulur. Çizim bilmez; ekranı egitim-ekran.js.
// bilgi: ekrana dokununca geçer, oyun o sırada durur. eylem: gösterilen iş yapılınca geçer.
export const BITTI = "atm-oyunu-egitim", SON_NO = 2; // son eğitim müşterisi: para yatıran
export const BILGI = {
  ekran: ["Burası gişen. Müşteri 50 istiyor, ekranda yazıyor.", "ekran"],
  pay: ["Aferin! Her işten pay alırsın, burada birikir.", "para"],
  yatiran: ["Bu müşteri para yatırıyor. İyi bak, arada sahte olabilir!", "not"],
  gun: ["Bu çubuk bitince gün biter. Akşam mahalleye çıkarsın.", "gun"],
  hedef: ["Bu kadar para biriktir, ikinci ATM'yi kur. Gişe artık senin!", "sira"],
};
// d: { no, tur, hazir, el, tutar, sonraki (denk gelen kasetin sırası), lik (kaset adı), bakilan ("gercek" | "sahte" | undefined), islem, gordu }
// Dönen: null (o an söylenecek yok) ya da { tip, ad, soz, hedef }. hedef: yer adı | { kaset } | { surukle }
export function adim(d) {
  const b = ad => d.gordu.includes("eg_" + ad) ? null : { tip: "bilgi", ad, soz: BILGI[ad][0], hedef: BILGI[ad][1] }, e = (ad, soz, hedef) => ({ tip: "eylem", ad, soz, hedef });
  if (d.islem > SON_NO) return b("gun") ?? b("hedef");
  if (!d.hazir || d.no === undefined || d.no > SON_NO) return null;
  if (d.tur === "yatir") return b("yatiran") ?? (d.bakilan === "gercek" ? e("gercek", "Bu para gerçek. Kasaya sürükle.", { surukle: "kasa" }) : d.bakilan === "sahte" ? e("sahte", "Bu sahte, baksana! Parçalayıcıya sürükle.", { surukle: "parcala" }) : null);
  if (d.tur !== "cek") return null; const once = d.no === 0 ? b("ekran") : b("pay"); if (once) return once;
  if (d.el > d.tutar) return e("fazla", "Fazla oldu. Elindeki paraya bir kez dokun, geri koy.", "el");
  if (d.el === d.tutar) return d.no === 0 ? e("ver", "Tamam, 50 oldu. Şimdi VER'e bas.", "ver") : e("cift", `Tam ${d.tutar}. Bu sefer paraya iki kez dokun, o da verir.`, "el");
  return e("al" + d.el, d.no === 0 ? `${d.lik} desteye dokun.` : d.el ? `${d.tutar - d.el} daha lazım. ${d.lik} desteye dokun.` : `Bu müşteri ${d.tutar} istiyor. ${d.lik} desteye dokun.`, { kaset: d.sonraki });
}
// Hepsi görüldüyse eğitim biter
export const bitti = d => d.islem > SON_NO && d.gordu.includes("eg_hedef");
export const TAKILMA_SN = 10; // aynı işte bu kadar oyalanana ekranın kalanı da açılır, kimse eğitimde kilitli kalmaz

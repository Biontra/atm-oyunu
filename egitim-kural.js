// Gişedeki eğitim: ilk üç müşteride Hasan ne yapılacağını tek tek söyler, yalnız gösterdiği yere dokunulur. Çizim bilmez; ekranı egitim-ekran.js.
// bilgi: ekrana dokununca geçer, oyun o sırada durur. eylem: gösterilen iş yapılınca geçer.
export const BITTI = "atm-oyunu-egitim", SON_NO = 2; // son eğitim müşterisi: para yatıran
export const BILGI = {
  ekran: ["Burası gişen. Müşteri 50 istiyor, ekranda yazıyor.", "ekran"],
  pay: ["Aferin! Her işten pay alırsın, burada birikir.", "para"],
  yatiran: ["Bu müşteri para yatırıyor. İyi bak, arada sahte olabilir!", "not"],
  gun: ["Bu çubuk bitince gün biter. Akşam mahalleye çıkarsın.", "gun"],
  hedef: ["Bu çubuğu doldur, ikinci ATM'yi kur. Gişe artık senin!", "sira"],
};
// olmadi: çift dokunuş tutmadı (yavaş basan oyuncu), VER gösterilir. para, yeter: birikmiş para ve ATM'ye yetip yetmediği
// d: { no, tur, hazir, el, tutar, sonraki (alınacak kasetin sırası; bu paralarla tutar çıkmıyorsa -1), lik (kaset adı), bakilan ("gercek" | "sahte" | undefined), islem, gordu }
// Dönen: null (o an söylenecek yok) ya da { tip, ad, soz, hedef }. hedef: yer adı | { kaset } | { surukle }
export function adim(d) {
  const b = (ad, soz) => d.gordu.includes("eg_" + ad) ? null : { tip: "bilgi", ad, soz: soz || BILGI[ad][0], hedef: BILGI[ad][1] }, e = (ad, soz, hedef) => ({ tip: "eylem", ad, soz, hedef });
  if (d.islem > SON_NO) return b("gun") ?? b("hedef", d.yeter && "Paran yetti! Akşam ikinci ATM'yi kurarsın. Gişe artık senin!");
  if (!d.hazir || d.no === undefined || d.no > SON_NO) return null;
  if (d.tur === "yatir") return b("yatiran") ?? (d.bakilan === "gercek" ? e("gercek", "Bu gerçek para. Kasaya at.", { surukle: "kasa" }) : d.bakilan === "sahte" ? e("sahte", "Bu sahte! Parçalayıcıya at.", { surukle: "parcala" }) : null);
  if (d.tur !== "cek") return null; const once = d.no === 0 ? b("ekran") : b("pay", d.para < 1 && "Fazla verince payın gider. Tam verirsen burada birikir."); if (once) return once;
  if (d.el > d.tutar) return e("fazla", "Fazla oldu. Elindeki paraya bir kez dokun, geri koy.", "el");
  if (d.el !== d.tutar && d.sonraki < 0) return e("cikmaz" + d.el, "Bu paralarla olmaz. Elindeki paraya bir kez dokun, geri koy.", "el");
  if (d.el === d.tutar && d.olmadi) return e("ver2", "Olmadı mı? VER'e bas, o da verir.", "ver");
  if (d.el === d.tutar) return d.no === 0 ? e("ver", "Tamam, 50 oldu. Şimdi VER'e bas.", "ver") : e("cift", `Tam ${d.tutar}. Bu sefer elindeki paraya iki kez dokun.`, "el");
  return e("al" + d.el, d.no === 0 ? `${d.lik} desteye dokun.` : d.el ? `${d.tutar - d.el} daha lazım. ${d.lik} desteye dokun.` : `Bu müşteri ${d.tutar} istiyor. ${d.lik} desteye dokun.`, { kaset: d.sonraki });
}
// Eğitimde para ters yere konmaz: ne "kasa" | "parcala". Yanlışsa Hasan'ın sözü, doğruysa null
export const tersi = (bakilan, ne) => bakilan === "sahte" && ne === "kasa" ? "Olmaz, bu sahte! Parçalayıcıya at." : bakilan === "gercek" && ne === "parcala" ? "Dur, bu gerçek para! Kasaya at." : null;
// Hepsi görüldüyse eğitim biter
export const bitti = d => d.islem > SON_NO && d.gordu.includes("eg_hedef");
export const TAKILMA_SN = 10; // aynı işte bu kadar oyalanana ekranın kalanı da açılır, kimse eğitimde kilitli kalmaz

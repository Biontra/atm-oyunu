// İcat fişi: icadın sonucunu arkadaşına göndermek için banka fişi görünüşlü resim. Yalnız oyundaki bilgiyi yazar, kişisel bilgi taşımaz
export const LINK = "biontra.github.io/atm-oyunu", EN = 1080, BOY = 1350;
export function satirla(olc, soz, en) { const L = []; let s = ""; for (const k of String(soz).split(" ").filter(Boolean)) { const y = s ? s + " " + k : k; if (s && olc(y) > en) { L.push(s); s = k; } else s = y; } if (s) L.push(s); return L; }
export const fisYazi = ({ ad, kime, gun, r, juri }) => ({ ust: ["İşlem: İcat", `${gun}. gün`], ad, kime: `${kime} için`, puan: String(r.toplam.toFixed(1)).replace(".", ","), damga: { tuttu: "TUTTU!", idare: "İDARE EDER", olmadi: "TUTMADI" }[r.sonuc], renk: { tuttu: "#2f8650", idare: "#b7791f", olmadi: "#c4473a" }[r.sonuc], juri: juri.map(j => ({ puan: j.puan, soz: j.soz, ad: j.ad })), son: "Makinenin içindeki insan sayısı" });
// Fişin kâğıdı ve başlığı: icat fişi de hızlı tur fişi de bunun üstüne yazılır
function kagitCiz(tuval, ust) {
  tuval.width = EN; tuval.height = BOY; const g = tuval.getContext("2d"), F = (b, k = 800) => g.font = `${k} ${b}px 'Barlow Condensed',Helvetica,Arial`, X = 170, W = EN - 2 * X, SG = X + W;
  // ATM'nin yeşil kapağı ve fişin çıktığı yarık
  const z = g.createLinearGradient(0, 0, 0, BOY); z.addColorStop(0, "#1f6b52"); z.addColorStop(1, "#123d31"); g.fillStyle = z; g.fillRect(0, 0, EN, BOY); g.fillStyle = "#ffffff0a"; for (let i = 0; i < EN; i += 12) g.fillRect(i, 0, 5, BOY);
  g.fillStyle = "#c98f3c"; g.beginPath(); g.roundRect(X - 74, 46, W + 148, 64, 18); g.fill(); g.fillStyle = "#14191b"; g.beginPath(); g.roundRect(X - 44, 66, W + 88, 24, 12); g.fill();
  // Kâğıt: altı tırtıklı
  g.save(); g.shadowColor = "#0008"; g.shadowBlur = 40; g.shadowOffsetY = 18; g.fillStyle = "#fbf8ee"; g.beginPath(); g.moveTo(X, 78); g.lineTo(SG, 78); g.lineTo(SG, BOY - 84); const n = 26; for (let i = 0; i <= n; i++) g.lineTo(SG - W * i / n, BOY - 84 + (i % 2 ? 20 : 0)); g.closePath(); g.fill(); g.restore(); const s = g.createLinearGradient(0, 78, 0, 150); s.addColorStop(0, "#0006"); s.addColorStop(1, "#0000"); g.fillStyle = s; g.fillRect(X, 78, W, 72);
  const ic = 44, L = X + ic, R = SG - ic, cizgi = yy => { g.strokeStyle = "#23262a66"; g.lineWidth = 3; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(L, yy); g.lineTo(R, yy); g.stroke(); g.setLineDash([]); };
  g.fillStyle = "#23262a"; g.textBaseline = "alphabetic"; g.textAlign = "center"; F(62); g.fillText("LOPA BANKASI", EN / 2, 188); F(32, 600); g.fillStyle = "#6b6455"; g.textAlign = "left"; g.fillText(ust[0], L, 236); g.textAlign = "right"; g.fillText(ust[1], R, 236); cizgi(258); return { g, F, L, R, cizgi };
}
// resim: icadın kare resmi (saydam zemin)
export function fisCiz(tuval, y, resim) {
  const { g, F, L, R, cizgi } = kagitCiz(tuval, y.ust);
  if (resim) g.drawImage(resim, L - 26, 268, 372, 372); g.textAlign = "left"; const sol = L + 344, en = R - sol; F(58); g.fillStyle = "#23262a"; let yy = 344; for (const x of satirla(q => g.measureText(q).width, y.ad, en)) { g.fillText(x, sol, yy); yy += 56; } F(36, 600); g.fillStyle = "#6b6455"; g.fillText(y.kime, sol, yy - 4); F(150); g.fillStyle = y.renk; g.fillText(y.puan, sol - 4, yy + 134);
  g.save(); g.translate(R - 92, 612); g.rotate(-.14); F(50); const dw = g.measureText(y.damga).width + 44; g.strokeStyle = g.fillStyle = "#c4473a"; g.globalAlpha = .86; g.lineWidth = 6; g.beginPath(); g.roundRect(-dw / 2, -42, dw, 66, 10); g.stroke(); g.textAlign = "center"; g.fillText(y.damga, 0, 8); g.restore();
  cizgi(664); yy = 676; for (const j of y.juri) { const cy = yy + 52; g.beginPath(); g.arc(L + 38, cy, 36, 0, 7); g.fillStyle = j.puan >= 8 ? "#7fc97a" : j.puan <= 4 ? "#e58a7c" : "#efc353"; g.fill(); g.lineWidth = 4; g.strokeStyle = "#23262a"; g.stroke(); g.fillStyle = "#23262a"; g.textAlign = "center"; F(42); g.fillText(j.puan, L + 38, cy + 15); g.textAlign = "left"; F(35, 600); const P = satirla(q => g.measureText(q).width, j.soz, R - L - 100).slice(0, 2); P.forEach((p, i) => g.fillText(p, L + 96, cy + (P.length > 1 ? -8 : 4) + i * 34)); F(26, 600); g.fillStyle = "#7a6f58"; g.fillText(j.ad, L + 96, cy + (P.length > 1 ? 54 : 34)); yy += 116; }
  cizgi(yy + 6); F(34, 600); g.fillStyle = "#23262a"; g.textAlign = "left"; g.fillText(y.son, L, yy + 52); g.textAlign = "right"; F(40); g.fillText("1", R, yy + 53); g.textAlign = "center"; F(42); g.fillStyle = "#1f6b52"; g.fillText(LINK, EN / 2, yy + 104);
}
// Hızlı turun fişi: kaç kişi, en uzun seri, rekor. r: hizli-tur.js sonuc()
export const turYazi = r => ({ ust: ["İşlem: Hızlı tur", r.yeni ? "Yeni rekor!" : `Rekor ${r.rekor.kisi}`], sayi: String(r.kisi), alt: "kişiye para verdim", seri: String(r.seri), soru: "Sen kaç kişiye verirsin?", metin: `ATM'nin içinde bir hızlı turda ${r.kisi} kişiye para verdim. Sen kaç kişiye verirsin?` });
export function turCiz(tuval, y) {
  const { g, F, L, R, cizgi } = kagitCiz(tuval, y.ust), O = EN / 2; g.textAlign = "center"; F(400); g.fillStyle = "#2f8650"; g.fillText(y.sayi, O, 620); F(68); g.fillStyle = "#23262a"; g.fillText(y.alt, O, 720); cizgi(780);
  F(46, 600); g.fillStyle = "#6b6455"; g.textAlign = "left"; g.fillText("En uzun seri", L, 868); g.textAlign = "right"; F(64); g.fillStyle = "#23262a"; g.fillText(y.seri, R, 872); cizgi(920); g.textAlign = "center"; F(60); g.fillText(y.soru, O, 1040); F(42); g.fillStyle = "#1f6b52"; g.fillText(LINK, O, 1140);
}
// Telefonda paylaşım penceresi açılır, yoksa resim iner. Dönen: gitti | vazgecti | indi
export async function gonder(blob, metin, { ad = "atm-icadim.png", nav = navigator, Dosya = File, indir = ad => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } } = {}) {
  try { const files = [new Dosya([blob], ad, { type: "image/png" })]; if (nav.canShare?.({ files })) { await nav.share({ files, text: `${metin} https://${LINK}/` }); return "gitti"; } } catch (e) { if (e?.name === "AbortError") return "vazgecti"; } indir(ad); return "indi";
}

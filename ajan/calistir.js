// Denge ajanını çalıştırır: Claude Code (abonelik, API anahtarı yok) + yalnız bizim üç aracımız.
// Kullanım: node ajan/calistir.js [--model claude-sonnet-5-6] ["ek görev"]
import { spawnSync } from "node:child_process"; import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
const yer = u => fileURLToPath(new URL(u, import.meta.url)), arg = process.argv.slice(2), mi = arg.indexOf("--model"), model = mi >= 0 ? arg.splice(mi, 2)[1] : "claude-sonnet-5-6", ek = arg.join(" ");
export const GOREV = `Sen "ATM'nin İçindeki Adam" adlı oyunun denge ajanısın. Oyuncu ATM'nin içinde para sayar, kazandığıyla araç ve ATM alır, sonra işi makineye (OTO) ve çalışana bırakabilir.

Tasarım hedefleri:
1. Emek karşılığını bulsun: aynı bölgeye iyi oynayan en erken varsın, sonra makul oynayan, sonra işi OTO'ya bırakan, en son hiç dokunmayan. Aradaki fark hissedilsin.
2. Otomasyon yine de almaya değsin: OTO'ya bırakan, hiç dokunmayandan belirgin hızlı kalsın.
3. Kimse takılıp kalmasın; hiçbir yol 2 dakikada bitmesin. Makul oyuncuda beş bölgenin toplamı 75-110 dakika olsun.
4. Bölgeler birbirine yakın uzunlukta büyüsün, hiçbiri toplamın yarısını yemesin.

İş: ekonomi_oku ile sayıları öğren, denge_olc ile şimdiki hâli ölç, hedeflerden en çok sapan TEK sorunu bul. Nedenini sayılardan açıkla, birkaç çözümü denge_olc ile dene, en az değişiklikle hedefe getireni oneri_yaz ile yaz. Oyunu sen değiştirmiyorsun, kararı insan verecek. Sonunda en çok 8 cümleyle Türkçe özetle: ne buldun, ne denedin, ne önerdin, neyden emin değilsin.${ek ? "\n\nBu seferki ek istek: " + ek : ""}`;
const kayitlar = yer("./kayit/"); if (!existsSync(kayitlar)) mkdirSync(kayitlar); const no = String(1 + Math.max(0, ...readdirSync(kayitlar).map(f => parseInt(f) || 0))).padStart(2, "0"), dosya = join(kayitlar, `${no}-araclar.jsonl`), bos = mkdtempSync(join(tmpdir(), "denge-"));
const ayar = join(bos, "mcp.json"); writeFileSync(ayar, JSON.stringify({ mcpServers: { denge: { command: process.execPath, args: [yer("./sunucu.js")], env: { AJAN_KAYIT: dosya } } } }));
const r = spawnSync("claude", ["-p", "Dengeyi incele ve gerekiyorsa tek bir öneri yaz.", "--model", model, "--system-prompt", GOREV, "--mcp-config", ayar, "--strict-mcp-config", "--tools", "", "--allowedTools", "mcp__denge__ekonomi_oku,mcp__denge__denge_olc,mcp__denge__oneri_yaz", "--setting-sources", "", "--no-session-persistence", "--output-format", "json"], { cwd: bos, encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 });
let c = {}; try { c = JSON.parse(r.stdout); c = Array.isArray(c) ? c.at(-1) : c; } catch { console.error(r.stdout?.slice(-800), r.stderr?.slice(-800)); process.exit(1); }
const adim = existsSync(dosya) ? readFileSync(dosya, "utf8").trim().split("\n").map(x => JSON.parse(x)) : [];
writeFileSync(join(kayitlar, `${no}-ozet.md`), `# Denge ajanı, ${no}. çalışma\n\nModel: ${model} · ${Math.round((c.duration_ms ?? 0) / 1000)} sn · ${adim.length} araç çağrısı (${adim.filter(x => x.hata).length} hatalı)${ek ? `\n\nEk istek: ${ek}` : ""}\n\n## Araç çağrıları\n\n${adim.map((x, i) => `${i + 1}. \`${x.arac}\` ${JSON.stringify(x.girdi)}${x.hata ? " → " + x.cikti : ""}`).join("\n")}\n\n## Ajanın kendi özeti\n\n${c.result ?? "(cevap yok)"}\n`);
console.log(readFileSync(join(kayitlar, `${no}-ozet.md`), "utf8"));

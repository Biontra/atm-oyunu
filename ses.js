// Bütün sesler kodla üretilir, ses dosyası yok.
let c, cikis, acik = true;
export function sesAc() { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); cikis = c.createGain(); cikis.gain.value = acik ? .5 : 0; cikis.connect(c.destination); } if (c.state === "suspended") c.resume(); }
export function sesDurumu(a) { acik = a; if (cikis) cikis.gain.setTargetAtTime(a ? .5 : 0, c.currentTime, .02); }
function ton(f, sure, { tur = "sine", guc = .3, bas = 0, son = f } = {}) { const t = c.currentTime + bas, o = c.createOscillator(), g = c.createGain(); o.type = tur; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, son), t + sure); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + sure); o.connect(g).connect(cikis); o.start(t); o.stop(t + sure + .02); }
let gurultu; function hisirti(sure, f, guc = .3, bas = 0) { gurultu ??= (() => { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })(); const t = c.currentTime + bas, k = c.createBufferSource(), s = c.createBiquadFilter(), g = c.createGain(); k.buffer = gurultu; s.type = "bandpass"; s.frequency.value = f; s.Q.value = 1.1; g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.0001, t + sure); k.connect(s).connect(g).connect(cikis); k.start(t, Math.random() * .5, sure); }
const S = {
  banknot: n => { hisirti(.07, 3600, .5); ton(420 + n * 45, .06, { tur: "triangle", guc: .12 }); }, geri: () => hisirti(.09, 1900, .4), bos: () => ton(150, .13, { tur: "square", guc: .1, son: 110 }),
  gidis: () => { hisirti(.35, 900, .16); ton(180, .3, { guc: .08, son: 320 }); },
  tam: seri => { for (let i = 0; i < 7; i++) hisirti(.045, 3000 + i * 260, .5, i * .042); const k = 1 + Math.min(seri, 10) * .035;[784, 988, 1319].forEach((f, i) => ton(f * k, .3, { tur: "triangle", guc: .2, bas: .27 + i * .075 })); },
  bahsis: () => [1047, 1319, 1568, 2093].forEach((f, i) => ton(f, .35, { tur: "triangle", guc: .2, bas: .5 + i * .08 })),
  fazla: () => [520, 390].forEach((f, i) => ton(f, .16, { tur: "triangle", guc: .2, bas: i * .13 })), eksik: () => [0, .16, .32].forEach(b => { ton(95, .13, { guc: .7, son: 45, bas: b }); hisirti(.08, 300, .5, b); }),
  stajyer: () => ton(1175, .12, { tur: "triangle", guc: .07, son: 1568 }), yukseltme: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, .16, { tur: "square", guc: .06, bas: i * .06 })),
  ikmal: () => { ton(70, .5, { tur: "sawtooth", guc: .16, son: 55 }); hisirti(.5, 500, .25); }, doldu: () => { for (let i = 0; i < 5; i++) hisirti(.06, 1500 + i * 200, .5, i * .06); },
  ayrildi: () => { hisirti(.08, 2400, .5); ton(300, .09, { tur: "square", guc: .07, son: 210 }); }, birakildi: () => hisirti(.08, 2900, .4), sahte: () => [330, 247, 185].forEach((f, i) => ton(f, .2, { tur: "sawtooth", guc: .1, bas: i * .14 })), haksiz: () => S.eksik(),
  maas_basladi: () => [659, 659, 880, 659, 880, 1047].forEach((f, i) => ton(f, .14, { tur: "square", guc: .09, bas: i * .1 })), maas_bitti: () => [880, 659].forEach((f, i) => ton(f, .2, { tur: "triangle", guc: .16, bas: i * .14 })), kur: () => [1319, 1760].forEach((f, i) => ton(f, .22, { guc: .16, bas: i * .1 })),
  hedef: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => ton(f, .32, { tur: "triangle", guc: .25, bas: i * .13 })),
};
export function cal(ad, x) { if (c && acik && c.state === "running") S[ad]?.(x); }

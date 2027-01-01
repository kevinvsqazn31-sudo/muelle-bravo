"use strict";
// Mezcla: música compuesta para el juego (una por mar) y efectos. Los sonidos salen de instrumentos.js. No usa archivos.
MB.sonido = (() => {
  const I = MB.instrumentos; let ac = null, bus = {}, reloj = null, paso = 0, sig = 0, mar = "caribe", listos = new Map(), olas = null, vivas = 0, cola = null, ave = 6;
  const s = { musica: true, efectos: true, rapido: false, sonando: false, peligro: 0 };
  // ---- Un solo ladrillo para todo: suena la muestra n en el momento t
  const saca = (n, v) => { const k = n + v; let b = listos.get(k); if (!b) { const x = I.dame(n, v); b = ac.createBuffer(1, x.length, I.SR); b.getChannelData(0).set(x); listos.set(k, b); } return b; };
  let grabadora = null; // las pruebas la usan para oír sin altavoz
  function pon(n, v, t, g, o = {}) {
    if (o.bus === "musica") g *= FIESTA().g; if (grabadora) { grabadora(n, v, t, g, o); return; } const m = o.bus === "musica"; if (!m && vivas > 28) return;
    const f = ac.createBufferSource(), a = ac.createGain(); f.buffer = saca(n, v); f.playbackRate.value = o.r || 1; a.gain.setValueAtTime(g, t); if (o.dur) { a.gain.setValueAtTime(g, t + o.dur * .82); a.gain.linearRampToValueAtTime(.0001, t + o.dur + .06); }
    f.connect(a); let u = a; if (o.pan && ac.createStereoPanner) { u = ac.createStereoPanner(); u.pan.value = o.pan; a.connect(u); } u.connect(bus[o.bus || "efectos"]); if (o.eco) { const e = ac.createGain(); e.gain.value = o.eco; u.connect(e); e.connect(bus.eco); } if (!m) { vivas++; f.onended = () => { vivas--; }; } const t1 = Math.max(t, ac.currentTime); f.start(t1); if (o.dur) f.stop(t1 + o.dur + .1);
  }
  const toco = (n, m, t, g, o = {}) => { const [a, b, r] = I.nota(n, m); pon(a, b, t, g, { ...o, r: r * (o.r || 1) }); };

  function abrir() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); const G = v => { const g = ac.createGain(); g.gain.value = v; return g; };
        const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.attack.value = .004; c.release.value = .18; const fin = G(.9); c.connect(fin); fin.connect(ac.destination);
        bus = { musica: G(.74), agacha: G(1), efectos: G(.85), ambiente: G(.0001), eco: G(1) }; bus.musica.connect(bus.agacha); [bus.agacha, bus.efectos, bus.ambiente].forEach(b => b.connect(c));
        const L = Math.round(ac.sampleRate * 1.3), ir = ac.createBuffer(2, L, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let q = 0; for (let i = 0; i < L; i++) { q += ((Math.random() * 2 - 1) - q) * (.55 - .4 * i / L); d[i] = q * Math.pow(1 - i / L, 3.2); } } const sala = ac.createConvolver(); sala.buffer = ir; bus.eco.connect(sala); sala.connect(c);
        cola = I.todo(USA(mar)); sigue(); // prepara los sonidos poco a poco, sin parar el juego
      }
      if (ac.state !== "running") ac.resume();
    } catch (e) {}
  }
  const sigue = () => { const q = cola.shift(); if (!q) return; try { saca(...q); } catch (e) {} setTimeout(sigue, 12); };
  const baja = (t, d, q = .35) => { if (grabadora) return; const g = bus.agacha.gain; g.cancelScheduledValues(t); g.setTargetAtTime(q, t, .03); g.setTargetAtTime(1, t + d, .16); };
  const fx = f => (...a) => { if (!s.efectos || !(ac || grabadora)) return; try { f(grabadora ? 0 : ac.currentTime + .005, ...a); } catch (e) {} };
  const va = q => 1 + (Math.random() * 2 - 1) * q, uno = n => Math.floor(Math.random() * n), ESC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; // para que un sonido repetido no suene siempre igual
  // Lo que cambia en los efectos según el mar: qué ave grita y con qué instrumento se celebra
  // g = volumen de la música de ese mar · solo = [instrumento, tres notas de "gracias", seis de "ganar"] · grito = [ave, tono]
  const FIESTAS = { caribe: { g: 1, solo: ["pan", [79, 84, 88], [79, 79, 84, 88, 86, 91]], grito: ["pelicano", 1], usa: ["pan"] }, mediterraneo: { g: 1.6, solo: ["mandolina", [76, 81, 84], [76, 81, 84, 88, 84, 88]], grito: ["gaviota", 1], usa: ["mandolina", "acordeon"] }, rojo: { g: 1.5, solo: ["laud", [69, 74, 78], [62, 66, 69, 74, 70, 74]], grito: ["gaviota", .86], usa: ["laud", "ney"] } };
  const FIESTA = () => FIESTAS[mar] || MARES_M[mar] || FIESTAS.caribe, USA = k => FIESTAS[k] ? FIESTAS[k].usa : MARES_M[k] ? [...MARES_M[k].voces.map(q => q[0]), MARES_M[k].acorde[0], ...(MARES_M[k].grave ? [MARES_M[k].grave[0]] : [])] : [];
  const solista = () => FIESTA().solo[0], toca = {
    lanzar: fx(t => pon("lanzar", 0, t, .5, { r: va(.07) })),
    agua: fx((t, f = 1) => { const v = f > .85 ? 2 : f > .65 ? 1 : 0; pon("agua", v, t, .42 + f * .34, { r: va(.08), eco: .12 }); if (f > .8) pon("tambor", 0, t, .3 * f, { r: .85 }); }),
    gota: fx(t => pon("gota", 0, t, .12, { r: va(.3) })),
    pez: fx((t, i = 0) => { pon("plof", uno(3), t, .34, { r: va(.08) }); toco("marimba", 72 + ESC[Math.min(i, 10)], t + .01, .26, { eco: .1 }); }),
    dorado: fx(t => { [79, 83, 86, 91].forEach((m, i) => toco("pan", m, t + i * .07, .42, { eco: .3 })); pon("brillo", 0, t + .1, .22); }),
    corte: fx(t => pon("cuchillo", uno(3), t, .3, { r: va(.06) })),
    paso: fx((t, b = 0) => pon("paso", b * 2 + uno(2), t, [.17, .17, .16, .15, .16][b], { r: va(.07) })),
    gato: fx((t, bufa) => { baja(t, .5); if (bufa) pon("bufido", 0, t, .5, { r: va(.05) }); else pon("maullido", 0, t, .5, { r: va(.08), eco: .1 }); }),
    recoger: fx((t, i = 0) => { pon("plato", 0, t, .15, { r: (.9 + Math.min(i, 22) * .018) * va(.015) }); }),
    servir: fx((t, i = 0) => { pon("plato", 0, t, .2, { r: .8 }); toco("marimba", 76 + ESC[Math.min(i, 8)], t, .3); }),
    gracias: fx(t => { pon("campanilla", 0, t, .3, { eco: .2 }); FIESTA().solo[1].forEach((m, i) => toco(solista(), m, t + .05 + i * .075, .34, { eco: .2 })); for (let i = 0; i < 3; i++) pon("moneda", uno(4), t + .16 + i * .06, .13, { r: va(.05) }); }),
    dinero: fx(t => { pon("cajon", 0, t, .42); pon("monedas", 0, t + .07, .6, { r: va(.04), eco: .1 }); }),
    tiburon: fx(t => { baja(t, 1); pon("mordisco", 0, t, .85, { eco: .1 }); pon("grunido", 0, t + .06, .55, { r: va(.08) }); }),
    furia: fx(t => { baja(t, 1.5, .25); pon("rugido", 0, t, .62, { r: va(.05), eco: .25 }); [0, .2, .4].forEach((q, i) => { pon("tambor", 0, t + q, .42); toco("cuerdaGrave", 33 - i, t + q, .34); }); }),
    aviso: fx(t => { baja(t, .4); toco("cuerdaGrave", 33, t, .5); toco("cuerdaGrave", 34, t + .19, .55); }),
    pelicano: fx(t => { baja(t, .5); const [a, r] = FIESTA().grito; pon(a, 0, t, a === "gaviota" ? .34 : .5, { r: va(.05) * r, eco: .18 }); }),
    fuera: fx(t => { pon("aleteo", 0, t, .5, { r: va(.06) }); pon(FIESTA().grito[0], 0, t + .12, .22, { r: FIESTA().grito[1] * 1.18 }); }),
    enfado: fx(t => { pon("resopla", 0, t, .55, { r: va(.1) }); toco("bajo", 41, t + .1, .3); toco("bajo", 35, t + .36, .34); }),
    vacia: fx(t => { pon("gota", 0, t, .3, { r: .8 }); pon("gota", 0, t + .11, .3, { r: .6 }); toco("marimba", 62, t + .02, .2); toco("marimba", 57, t + .15, .22); }),
    mejora: fx(t => { baja(t, 1.1); [72, 76, 79, 84, 88].forEach((m, i) => { toco("pan", m, t + i * .085, .44, { eco: .3 }); toco("marimba", m, t + i * .085, .24); }); pon("palma", 0, t + .42, .3); pon("brillo", 0, t + .36, .3); pon("bombo", 0, t + .42, .5); }),
    ganar: fx(t => { const L = FIESTA().solo[2].map((m, i) => [m, [0, .13, .27, .42, .59, .72][i]]); L.forEach(([m, q]) => { toco(solista(), m, t + q, .5, { eco: .3 }); toco("guitarra", m - (m > 76 ? 24 : 12), t + q, .3); }); [0, .26, .42, .72].forEach(q => pon("bombo", 0, t + q, .5)); [.42, .72].forEach(q => pon("palma", 0, t + q, .35)); [.95, 1.3, 1.62].forEach((q, i) => pon("cohete", 0, t + q, .3, { r: 1 + i * .12, eco: .3 })); pon("monedas", 0, t + .8, .3); }),
    perder: fx(t => { [[67, 0], [64, .22], [60, .44], [55, .72]].forEach(([m, q]) => { toco("marimba", m, t + q, .4, { eco: .2 }); toco("guitarra", m - 12, t + q, .32); }); pon("aleteo", 0, t + .9, .12, { r: .7 }); }),
    bocina: fx(t => { baja(t, .8, .4); [[45, 0], [52, .01], [45, .42], [52, .43]].forEach(([m, q]) => toco("cuerdaGrave", m, t + q, .4, { eco: .3 })); toco("bajo", 33, t, .4); toco("bajo", 33, t + .42, .4); }),
    grua: fx(t => { for (let i = 0; i < 6; i++) pon("toc", 0, t + i * .11, .2, { r: .55 + (i % 2) * .08 }); pon("cajon", 0, t + .05, .18, { r: .6 }); }),
    boton: fx(t => pon("toc", 0, t, .26, { r: va(.03) }))
  };

  // ---- Música. Cada compás: [momento, nota, largo]. Caribe en 4/4 (16 pasos), Mediterráneo en 6/8 (6 pasos), Mar Rojo en 4/4 con ritmo de darbuka (8 pasos). Los otros siete, más abajo
  const AC = { C: [36, 60, 64, 67], F: [41, 60, 65, 69], G: [43, 59, 62, 67], Am: [45, 60, 64, 69], Em: [40, 59, 64, 67], Dm: [38, 62, 65, 69], G7: [43, 59, 65, 67], E: [40, 59, 64, 68] };
  const CAR = {
    A: ["C F G C Am F G C", [[0, 79], [3, 76], [6, 79], [8, 81], [10, 79], [12, 76], [14, 72]], [[0, 81], [3, 77], [6, 81], [8, 84], [12, 81], [14, 77]], [[0, 83], [3, 79], [6, 83], [8, 86], [10, 83], [12, 81], [14, 79]], [[0, 84], [3, 79], [6, 76], [8, 79]], [[0, 84], [3, 81], [6, 76], [8, 81], [10, 84], [12, 83], [14, 81]], [[0, 81], [3, 84], [6, 81], [8, 77], [12, 79], [14, 81]], [[0, 83], [2, 81], [4, 79], [6, 77], [8, 74], [10, 77], [12, 79], [14, 83]], [[0, 84], [3, 84], [6, 84], [12, 79], [14, 79]]],
    B: ["F G Em Am Dm G C G7", [[2, 81], [4, 81], [6, 84], [8, 81], [12, 77]], [[2, 83], [4, 83], [6, 86], [8, 83], [12, 79]], [[0, 79], [3, 83], [6, 88], [8, 86], [10, 83], [12, 79]], [[0, 81], [3, 84], [6, 88], [8, 84], [12, 81]], [[0, 77], [3, 81], [6, 86], [8, 84], [10, 81], [12, 77]], [[0, 79], [3, 83], [6, 86], [8, 89], [12, 86]], [[0, 88], [2, 86], [4, 84], [6, 79], [8, 76], [10, 79], [12, 84]], [[0, 86], [3, 83], [6, 79]]],
    orden: [["A", "pan"], ["A", "duo"], ["B", "marimba"], ["A", "duo"], ["B", "duo"], ["A", "marimba"]] };
  const MED = {
    A: ["Am Dm E Am F Dm E Am", [[0, 76, 1], [1, 81, 1], [2, 84, 1], [3, 83, 2], [5, 81, 1]], [[0, 86, 3], [3, 84, 1], [4, 83, 1], [5, 81, 1]], [[0, 80, 2], [2, 83, 1], [3, 86, 2], [5, 84, 1]], [[0, 83, 1], [1, 81, 1], [2, 80, 1], [3, 81, 3]], [[0, 84, 2], [2, 81, 1], [3, 77, 2], [5, 81, 1]], [[0, 86, 1], [1, 84, 1], [2, 83, 1], [3, 81, 1], [4, 77, 1], [5, 74, 1]], [[0, 76, 1], [1, 80, 1], [2, 83, 1], [3, 88, 3]], [[0, 81, 4], [5, 76, 1]]],
    B: ["C G Am E F C E Am", [[0, 79, 2], [2, 76, 1], [3, 79, 2], [5, 84, 1]], [[0, 83, 2], [2, 81, 1], [3, 79, 3]], [[0, 81, 2], [2, 83, 1], [3, 84, 2], [5, 88, 1]], [[0, 86, 1], [1, 84, 1], [2, 83, 1], [3, 83, 3]], [[0, 81, 2], [2, 84, 1], [3, 89, 2], [5, 88, 1]], [[0, 88, 1], [1, 86, 1], [2, 84, 1], [3, 79, 3]], [[0, 80, 1], [1, 83, 1], [2, 86, 1], [3, 84, 1], [4, 83, 1], [5, 80, 1]], [[0, 81, 4]]],
    orden: [["A", "mandolina"], ["A", "duo"], ["B", "acordeon"], ["B", "duo"], ["A", "acordeon"], ["B", "mandolina"], ["A", "duo"]] };
  // Mar Rojo: melodía propia en modo hiyaz de re (re, mi bemol, fa sostenido, sol, la, si bemol, do). Acordes = bajo y notas de acompañamiento
  const ACR = { D: [38, 62, 66, 69], Eb: [39, 63, 67, 70], Gm: [43, 62, 67, 70], Cm: [36, 60, 63, 67] };
  const ROJ = {
    A: ["D D Eb D Gm Cm Eb D", [[0, 62, 2], [2, 63, 1], [3, 66, 2], [5, 67, 1], [6, 69, 2]], [[0, 69, 2], [2, 70, 1], [3, 69, 1], [4, 67, 1], [5, 66, 1], [6, 69, 2]], [[0, 70, 2], [2, 69, 1], [3, 67, 2], [5, 66, 1], [6, 63, 2]], [[0, 66, 1], [1, 63, 1], [2, 62, 4]], [[0, 70, 2], [2, 72, 1], [3, 74, 2], [5, 72, 1], [6, 70, 2]], [[0, 72, 2], [2, 70, 1], [3, 69, 2], [5, 67, 1], [6, 63, 2]], [[0, 67, 1], [1, 66, 1], [2, 63, 2], [4, 66, 1], [5, 67, 1], [6, 70, 2]], [[0, 66, 1], [1, 63, 1], [2, 62, 5]]],
    B: ["Gm D Cm D Gm Eb Cm D", [[0, 74, 3], [3, 72, 1], [4, 70, 2], [6, 72, 2]], [[0, 69, 4], [4, 66, 2], [6, 69, 2]], [[0, 72, 3], [3, 70, 1], [4, 69, 2], [6, 67, 2]], [[0, 66, 2], [2, 67, 1], [3, 69, 4]], [[0, 74, 2], [2, 75, 1], [3, 74, 1], [4, 72, 2], [6, 70, 2]], [[0, 70, 2], [2, 72, 1], [3, 70, 1], [4, 67, 2], [6, 63, 2]], [[0, 67, 1], [1, 69, 1], [2, 70, 2], [4, 69, 1], [5, 67, 1], [6, 63, 2]], [[0, 66, 1], [1, 63, 1], [2, 62, 5]]],
    orden: [["A", "laud"], ["A", "duo"], ["B", "ney"], ["A", "laud"], ["B", "duo"], ["A", "duo"]] };
  const M = { bus: "musica" }, hu = q => 1 + (Math.random() * 2 - 1) * q;
  function compasCar(t, d, i, c, S, voz, n) {
    const ch = AC[S[0].split(" ")[c]], pe = s.peligro;
    if (i === 0 || i === 12) toco("bajo", ch[0], t, .5 * hu(.06), { ...M, dur: d * 4 }); if (i === 6) toco("bajo", ch[0] + (ch[0] > 41 ? -5 : 7), t, .42, { ...M, dur: d * 4 }); if (i === 10 && c % 2) toco("bajo", ch[0] + 12, t, .26, { ...M, dur: d * 2 });
    if (i % 8 === 4 || i % 8 === 7) ch.slice(1).forEach((m, k) => toco("guitarra", m, t + k * .011, (i % 8 === 4 ? .2 : .14) * hu(.12), { ...M, dur: d * (i % 8 === 4 ? 1.7 : 1), pan: -.32, eco: .06 }));
    if (i % 2 === 0) toco("guitarra", ch[1 + [0, 2, 1, 2, 0, 1, 2, 1][i / 2]] - 12, t, .13 * hu(.15), { ...M, pan: .3 });
    pon("maraca", 0, t, (i % 4 === 2 ? .17 : i % 2 ? .055 : .1) * hu(.15), { ...M, pan: .22, r: hu(.03) }); if ([0, 6, 12, 20, 24].includes(i + (c % 2) * 16) && n > 0) pon("clave", 0, t, .1, { ...M, pan: -.4 });
    if (i === 4) pon("palma", 0, t, .13, M); if (i === 12 || i === 14) pon("conga", 0, t, .26 * hu(.1), { ...M, pan: .18, r: i === 14 ? 1.12 : 1 }); if (i === 7 && c % 4 === 3) [0, 1, 2].forEach(k => pon("conga", 0, t + k * d * .66, .22, { ...M, r: 1.3 - k * .16 })); if (i % 8 === 0) pon("bombo", 0, t, .34, M);
    for (const [q, m] of S[c + 1]) if (q === i) { const g = (pe === 2 ? .24 : .36) * hu(.08); if (voz !== "marimba") toco("pan", m, t, g, { ...M, pan: .08, eco: .22 }); if (voz !== "pan") { toco("marimba", voz === "duo" ? m - ([0, 5, 7].includes(m % 12) ? 8 : 9) : m, t, voz === "duo" ? .2 : .4, { ...M, pan: -.12, eco: .12 }); if (voz === "marimba") toco("marimba", m - 12, t, .2, M); } }
    if (pe && i % 4 === 0) { toco("cuerdaGrave", i % 8 ? 34 : 33, t, pe === 2 ? .4 : .24, M); pon("tambor", 0, t, pe === 2 ? .46 : .26, M); } if (pe === 2 && i % 4 === 3) pon("tambor", 0, t, .26, { ...M, r: 1.3 });
  }
  function compasMed(t, d, i, c, S, voz, n) {
    const ch = AC[S[0].split(" ")[c]], pe = s.peligro;
    if (i === 0) toco("bajo", ch[0], t, .34, { ...M, dur: d * 2.6 }); if (i === 3) toco("bajo", ch[0] + (ch[0] > 41 ? -5 : 7), t, .28, { ...M, dur: d * 2.4 });
    if (i === 2 || i === 5 || i === 1 && c % 2) ch.slice(1).forEach((m, k) => toco("guitarra", m, t + k * .013, (i === 1 ? .11 : .19) * hu(.1), { ...M, dur: d * 1.3, pan: -.3, eco: .08 })); if (i === 0 || i === 3) toco("guitarra", ch[1] - 12, t, .16, { ...M, pan: -.3 });
    pon("pandereta", 0, t, (i % 3 === 0 ? .13 : i % 3 === 2 ? .085 : .05) * hu(.15), { ...M, pan: .3, r: hu(.03) }); if (n > 1 && i === 3) pon("palma", 0, t, .14, { ...M, pan: .15 }); if (i === 0) pon("bombo", 0, t, .2, M); if (n > 3 && i === 5) pon("conga", 0, t, .15, { ...M, r: .9 });
    for (const [q, m, l] of S[c + 1]) if (q === i) { const g = (pe === 2 ? .23 : .34) * hu(.07);
      if (voz !== "acordeon") { if (l >= 2) for (let k = 0, N = Math.round(l * 3); k < N; k++) toco("mandolina", m, t + k * l * d / N, g * (k ? .62 : 1) * hu(.12), { ...M, pan: .14, eco: .2 }); else toco("mandolina", m, t, g, { ...M, pan: .14, eco: .2 }); }
      if (voz !== "mandolina") toco("acordeon", voz === "duo" ? m - 12 : m, t, voz === "duo" ? .12 : .2, { ...M, dur: l * d * .92, pan: -.1, eco: .16 }); }
    if (voz === "mandolina" && i === 0) ch.slice(1).forEach(m => toco("acordeon", m, t, .035, { ...M, dur: d * 5.6, pan: -.15 }));
    if (pe && i % 3 === 0) { toco("cuerdaGrave", i ? 34 : 33, t, pe === 2 ? .4 : .24, M); pon("tambor", 0, t, pe === 2 ? .46 : .26, M); } if (pe === 2 && i % 3 === 2) pon("tambor", 0, t, .26, { ...M, r: 1.3 });
  }
  function compasRojo(t, d, i, c, S, voz, n) {
    const ch = ACR[S[0].split(" ")[c]], pe = s.peligro, g0 = 1 + Math.min(1, n * .4);
    // Darbuka: dum - tek - tek | dum - tek - , con adornos suaves entre golpe y golpe
    if (i === 0 || i === 4) pon("dum", 0, t, (i ? .36 : .42) * hu(.06), { ...M }); if (i === 1 || i === 3 || i === 6) pon("tek", 0, t, (i === 6 ? .26 : .2) * hu(.12), { ...M, pan: .16 });
    if (i === 2 || i === 5 || i === 7) pon("tek", 0, t, .06 * g0 * hu(.2), { ...M, pan: .22, r: 1.12 }); if (n && c % 4 === 3 && i === 7) pon("tek", 0, t + d * .5, .16, { ...M, pan: .22, r: 1.06 });
    pon("pandereta", 0, t, (i % 2 ? .04 : .075) * hu(.15), { ...M, pan: .3 }); if (n > 1 && (i === 2 || i === 6)) pon("palma", 0, t, .1, { ...M, pan: -.2 });
    if (i === 0) toco("bajo", ch[0], t, .36, { ...M, dur: d * 3 }); if (i === 4) toco("bajo", ch[0], t, .26, { ...M, dur: d * 2 }); if (i === 6) toco("bajo", ch[0] + 7, t, .22, { ...M, dur: d * 1.6 });
    if (i === 3 || i === 6) ch.slice(1).forEach((m, k) => toco("guitarra", m, t + k * .014, .11 * hu(.1), { ...M, dur: d * 1.2, pan: -.3, eco: .08 }));
    for (const [q, m, l] of S[c + 1]) if (q === i) { const g = (pe === 2 ? .3 : .42) * hu(.07);
      if (voz !== "ney") { if (l >= 2) { toco("laud", m, t, g, { ...M, pan: .1, eco: .2 }); toco("laud", m, t + d, g * .5, { ...M, pan: .1, eco: .2 }); if (l > 3) toco("laud", m - 12, t + d * 2, g * .4, { ...M, pan: .1, eco: .2 }); } else toco("laud", m, t, g * .86, { ...M, pan: .1, eco: .2 }); }
      if (voz !== "laud") toco("ney", m + 12, t, voz === "duo" ? .13 : .22, { ...M, dur: Math.min(1.35, l * d * .95), pan: -.12, eco: .34 }); }
    if (pe && i % 2 === 0) { toco("cuerdaGrave", i % 4 ? 34 : 33, t, pe === 2 ? .4 : .24, M); pon("tambor", 0, t, pe === 2 ? .46 : .26, M); }
  }
  // ---- Los siete mares nuevos comparten un motor: cada uno pone sus acordes, su ritmo, sus instrumentos y sus dos melodías
  // Una melodía se escribe por compases separados con |: nota/largo, y "-" es silencio
  const mel = (ac, txt) => [ac, ...txt.split("|").map(c => { let q = 0; return c.trim().split(/\s+/).flatMap(x => { const [n, l = 1] = x.split("/"), a = q; q += +l; return n === "-" ? [] : [[a, +n, +l]]; }); })];
  const AX = { ...AC, D: [38, 62, 66, 69], Bm: [35, 59, 62, 66], A: [45, 61, 64, 69], B: [35, 59, 63, 66], Re: [38, 62, 67, 69], Sol: [43, 62, 67, 70], Mi: [39, 63, 67, 70], La: [45, 62, 69, 70] };
  const ORD = (a, b) => [["A", a], ["A", "duo"], ["B", b], ["A", a], ["B", "duo"], ["A", "duo"]];
  // golpes: { sonido: { paso: volumen } } · bajo: [[paso, semitonos, volumen, largo]] · acorde: [instrumento, { paso: volumen }, largo, subida] · voces: [[instrumento, subida, volumen]×2]
  const MARES_M = {
    arabigo: { pasos: 8, dura: .216, g: 1.5, golpes: { dum: { 0: .42, 4: .3, 5: .16 }, tek: { 2: .2, 3: .12, 6: .24, 7: .1 }, conga: { 1: .1, 3: .12 } }, bajo: [[0, 0, .34, 3], [4, 7, .22, 2], [6, 0, .2, 2]], acorde: ["guitarra", { 2: .08, 6: .09 }, 1.2, 0], voces: [["sitar", 0, .42], ["ney", 12, .2]], solo: ["sitar", [69, 72, 74], [62, 65, 69, 74, 72, 74]], grito: ["gaviota", 1.22],
      A: mel("Dm Dm C Dm G Dm C Dm", "62/2 65 67 69/3 67 | 69 72 69 67 65/2 67/2 | 64/2 67 64 60/3 62 | 62/2 64 65 62/4 | 67/2 71 69 67/2 65/2 | 69/2 72 74 72/2 69/2 | 67 69 67 64 60/2 64/2 | 62/6 -/2"), B: mel("F C Dm Am G Dm C Dm", "77/3 76 74/2 72/2 | 76/2 74 72 67/4 | 74/3 72 69/2 72/2 | 72 69 67 64 69/4 | 71/2 74 71 67/2 69/2 | 74/2 72 69 65/2 69/2 | 67/2 64 67 72/2 67/2 | 69 67 65 64 62/4") },
    coral: { pasos: 8, dura: .2, g: 1.17, golpes: { bombo: { 0: .3, 4: .22 }, conga: { 2: .2, 3: .1, 6: .24, 7: .14 }, clave: { 0: .07, 3: .07, 6: .07 }, maraca: { 1: .07, 2: .1, 3: .07, 5: .07, 6: .1, 7: .07 } }, bajo: [[0, 0, .32, 3], [3, 7, .2, 2], [6, 12, .16, 1.4]], grave: ["didge", 36, .1], acorde: ["guitarra", { 2: .13, 3: .07, 6: .14, 7: .08 }, 1, 0], voces: [["marimba", 0, .42], ["pan", 0, .2]], solo: ["marimba", [79, 84, 88], [72, 76, 79, 84, 81, 84]], grito: ["pelicano", 1.25],
      A: mel("C C F C F C G C", "72/2 76 79 76/2 79/2 | 81 79 76 72 74/4 | 77/2 81 84 81/2 77/2 | 79/3 76 72/4 | 81/2 84 81 77/2 79 81 | 79/2 76 79 84/4 | 83 81 79 74 77/2 74/2 | 72/6 -/2"), B: mel("F G Em Am F G C C", "84/3 81 84/2 86/2 | 86/3 83 79/4 | 83/2 79 76 79/2 83/2 | 84 81 76 81/5 | 81/2 77 81 84/2 81/2 | 83/2 79 83 86/2 83/2 | 88 86 84 79 84/2 79/2 | 84/6 -/2") },
    japon: { pasos: 8, dura: .25, g: 1.51, golpes: { tambor: { 0: .34, 5: .16 }, clave: { 4: .08 }, bombo: { 0: .2 }, tek: { 6: .08, 7: .06 } }, bajo: [[0, 0, .3, 4], [4, 7, .2, 3]], acorde: ["koto", { 0: .1, 4: .1, 6: .07 }, 2.4, 0], voces: [["koto", 0, .42], ["ney", 0, .24]], solo: ["koto", [74, 79, 81], [62, 67, 69, 74, 75, 74]], grito: ["gaviota", 1.1],
      A: mel("Re Re Sol Re Mi Sol La Re", "74/3 75 74/2 70/2 | 69/4 67/2 69/2 | 70/2 74 70 67/4 | 69/2 67 63 62/4 | 67/2 70 74 75/2 74/2 | 74 70 69 67 70/4 | 69/2 70 69 63/2 67/2 | 62/6 -/2"), B: mel("Sol Mi Re Sol Mi Re La Re", "79/3 81 79/2 75/2 | 75/2 79 82 79/4 | 81/3 79 74/4 | 82 81 79 75 74/4 | 75/3 74 70/2 67/2 | 69 70 74 75 74/4 | 70/2 69 67 63/2 67/2 | 69/2 63 62/5") },
    bering: { pasos: 6, dura: .196, g: 1.82, golpes: { bombo: { 0: .26 }, pandereta: { 0: .08, 2: .1, 4: .1 }, tambor: { 0: .12 } }, bajo: [[0, 0, .34, 2.4], [3, 7, .16, 2]], acorde: ["guitarra", { 2: .15, 4: .14 }, 1.3, 0], voces: [["mandolina", 0, .34, 1], ["violin", 0, .15]], solo: ["mandolina", [76, 83, 88], [76, 79, 83, 88, 87, 88]], grito: ["pelicano", .78],
      A: mel("Em Em Am Em Am Em B Em", "76/2 79 83/2 79 | 78 76 75 76/3 | 81/2 84 83/2 81 | 79/2 78 76/3 | 84 83 81 76/2 81 | 83/2 79 76/2 79 | 78 75 71 75 78 81 | 76/5 -"), B: mel("G D Em B C G B Em", "83/3 86/2 83 | 81/2 78 74/3 | 79/2 83 88/2 86 | 87 83 78 83/3 | 84/2 88 86/2 84 | 83/2 79 74/3 | 75 78 81 83/2 81 | 79 78 76/4") },
    barents: { pasos: 6, dura: .168, g: 1.29, golpes: { bombo: { 0: .28, 4: .14 }, palma: { 3: .08 }, pandereta: { 0: .06, 2: .08, 3: .06, 5: .08 } }, bajo: [[0, 0, .32, 2.6], [3, 7, .2, 2]], grave: ["coro", 62, .05], acorde: ["guitarra", { 0: .1, 2: .08, 3: .1, 5: .08 }, 1, 0], voces: [["violin", 0, .24], ["celesta", 12, .2]], solo: ["violin", [78, 81, 86], [74, 78, 81, 86, 85, 86]], grito: ["gaviota", .74],
      A: mel("D D G A D G A D", "74 78 81 86/2 81 | 80 81 78 74/3 | 79 83 86 83/2 79 | 81 76 73 76/3 | 78 81 86 85 86 81 | 83/2 79 74/2 79 | 76 78 80 81/2 76 | 74/5 -"), B: mel("Bm E A D G D A D", "86/2 83 78/2 83 | 88/2 86 80/3 | 85 81 76 81/2 85 | 86/3 81/3 | 83 86 83 79/2 83 | 81 78 74 78/3 | 76 81 80 81 78 76 | 74/5 -") },
    norte: { pasos: 6, dura: .158, g: 1.09, golpes: { tambor: { 0: .2, 3: .14 }, bombo: { 0: .2 }, maraca: { 0: .08, 1: .04, 2: .07, 3: .08, 4: .04, 5: .07 } }, bajo: [[0, 0, .32, 2.4], [3, 7, .24, 2.2]], acorde: ["guitarra", { 0: .1, 2: .12, 3: .1, 5: .12 }, 1.1, 0], voces: [["flautin", 0, .24], ["acordeon", 0, .15]], solo: ["flautin", [79, 83, 86], [79, 83, 86, 91, 90, 91]], grito: ["gaviota", 1],
      A: mel("G G C D G C D G", "79 83 86 86 83 86 | 88 86 83 79/2 81 | 84 83 84 88 84 79 | 81 78 74 81/2 83 | 79 83 86 91/2 86 | 88 84 88 86 84 83 | 81 84 81 78 81 78 | 79/3 79/2 -"), B: mel("Em D C G Am G D G", "88/2 91 88 86 83 | 86/2 90 86 81 78 | 84 86 88 91/2 88 | 86 83 79 83/3 | 84 81 84 88 84 81 | 83 79 83 86/2 83 | 81 83 84 86 84 81 | 79/5 -") },
    antartida: { pasos: 8, dura: .262, g: 1.27, golpes: { bombo: { 0: .3, 6: .14 }, tambor: { 0: .2, 7: .12 }, pandereta: { 2: .05, 4: .06, 6: .05 } }, bajo: [[0, 0, .34, 5], [6, 0, .18, 2]], acorde: ["coro", { 0: .085 }, 8, 0], voces: [["celesta", 0, .36], ["violin", 0, .17]], solo: ["celesta", [84, 88, 93], [76, 81, 84, 88, 86, 88]], grito: ["gaviota", .64],
      A: mel("Am F C G Am F G Am", "76/3 81 84/2 83/2 | 81/2 77 81 84/4 | 88/3 86 84/2 79/2 | 83/2 86 83 79/4 | 84/2 83 81 76/2 81/2 | 84 86 88 86 84/2 81/2 | 83/3 84 86/2 83/2 | 81/6 -/2"), B: mel("F G Am Em F C Dm E", "88/4 84/2 88/2 | 91/3 88 86/4 | 88/2 84 81 84/4 | 83/3 79 76/4 | 81/2 84 88 89/2 88/2 | 88 84 79 84 88/4 | 86/2 84 81 77/2 81/2 | 80/2 83 86 88/4") }
  };
  const SIGUE = ["ney", "violin", "flautin", "acordeon", "coro", "didge"]; // los que aguantan la nota
  const compasDe = E => (t, d, i, c, S, voz, n) => {
    const ch = AX[S[0].split(" ")[c]], pe = s.peligro, mitad = E.pasos / 2;
    for (const k in E.golpes) { const g = E.golpes[k][i]; if (g) pon(k, 0, t, g * hu(.12), { ...M, pan: { pandereta: .3, maraca: .24, tek: .18, conga: -.2, clave: -.35 }[k] || 0, r: hu(.02) }); }
    if (n > 0 && c % 4 === 3 && i === E.pasos - 1) [0, .5].forEach((q, j) => pon(E.golpes.conga ? "conga" : "tambor", 0, t + d * q, .14, { ...M, r: 1.25 - j * .15 })); if (n > 1 && i === mitad) pon("palma", 0, t, .09, { ...M, pan: .15 });
    for (const [q, sube, g, l] of E.bajo) if (q === i) toco("bajo", ch[0] + (ch[0] > 41 && sube === 7 ? -5 : sube), t, g * hu(.05), { ...M, dur: d * l });
    if (E.grave && i === 0 && c % 2 === 0) toco(E.grave[0], E.grave[1], t, E.grave[2], { ...M, dur: d * E.pasos * 1.9, pan: -.1, eco: .2 });
    const [ia, pa, la] = E.acorde; if (pa[i]) ch.slice(1).forEach((m, k) => toco(ia, m, t + (ia === "coro" ? 0 : k * .013), pa[i] * hu(.1), { ...M, dur: d * la, pan: -.3 + k * .06, eco: ia === "coro" ? .3 : .08 }));
    for (const [q, m, l] of S[c + 1]) if (q === i) E.voces.forEach(([ins, sube, vol, trem], j) => { const solo = voz === ins, duo = voz === "duo"; if (!solo && !duo) return; const g = vol * (pe === 2 ? .7 : 1) * (duo && j ? .62 : 1) * hu(.07), op = { ...M, pan: j ? -.12 : .1, eco: .22 };
      if (SIGUE.includes(ins)) toco(ins, m + sube, t, g, { ...op, dur: Math.min(1.3, l * d * .94) }); else if (trem && l >= 2) for (let k = 0, N = Math.round(l * 3); k < N; k++) toco(ins, m + sube, t + k * l * d / N, g * (k ? .62 : 1) * hu(.12), op); else { toco(ins, m + sube, t, g * (l < 2 ? .88 : 1), op); if (l > 3 && ins !== "celesta") toco(ins, m + sube - 12, t + d * 2, g * .32, op); } });
    if (pe && i % (E.pasos === 6 ? 3 : 2) === 0) { toco("cuerdaGrave", i % 4 ? 34 : 33, t, pe === 2 ? .4 : .24, M); pon("tambor", 0, t, pe === 2 ? .46 : .26, M); }
  };
  // Cada mar: sus melodías, cuántos pasos tiene el compás, cuánto dura un paso y quién lo toca
  const MUSICA = { caribe: [CAR, 16, .134, compasCar], mediterraneo: [MED, 6, .196, compasMed], rojo: [ROJ, 8, .236, compasRojo] };
  for (const k in MARES_M) { const E = MARES_M[k]; MUSICA[k] = [{ A: E.A, B: E.B, orden: ORD(E.voces[0][0], E.voces[1][0]) }, E.pasos, E.dura, compasDe(E)]; }
  function unPaso(t) { // pone un paso de música en t y devuelve cuánto dura
    const [Q, P, D, toca1] = MUSICA[mar] || MUSICA.caribe, d = D / (s.rapido ? 1.16 : s.peligro === 2 ? 1.07 : 1), n = Math.floor(paso / P / 8) % Q.orden.length, [q, voz] = Q.orden[n]; toca1(t, d, paso % P, Math.floor(paso / P) % 8, Q[q], voz, n + (paso >= P * 8 * Q.orden.length ? 2 : 0)); paso++; return d;
  }
  function programar() {
    if (!ac) return; const on = s.sonando && s.efectos && !document.hidden; if (on && !olas) { olas = ac.createBufferSource(); olas.buffer = saca("olas", 0); olas.loop = true; olas.connect(bus.ambiente); olas.start(); } if (olas) bus.ambiente.gain.setTargetAtTime(on ? .085 : .0001, ac.currentTime, .4);
    if (on && (ave -= .09) < 0) { ave = 14 + Math.random() * 16; pon("gaviota", 0, ac.currentTime + .05, .045, { r: va(.12), pan: va(1) - 1, eco: .1 }); } // una gaviota lejana de vez en cuando
    if (!s.sonando || !s.musica || document.hidden) { sig = 0; return; } if (!sig || sig < ac.currentTime) sig = ac.currentTime + .06; while (sig < ac.currentTime + .26) sig += unPaso(sig);
  }
  // Para las pruebas: escribe la música y los efectos en una lista, sin altavoz
  const prueba = (cual, seg, f) => { grabadora = f; const antes = { ...s }, m0 = mar; mar = cual; paso = 0; let t = 0; while (t < seg) t += unPaso(t); grabadora = null; Object.assign(s, antes); mar = m0; paso = 0; };
  const pruebaFx = (n, a, cual, f) => { const m0 = mar; mar = cual; grabadora = f; toca[n](...a); grabadora = null; mar = m0; };
  return { ajustes: s, abrir, toca, prueba, pruebaFx, arrancar(k) { const m = k || (MB.p && MB.p.mar) || "caribe"; if (m !== mar) { mar = m; paso = 0; sig = 0; if (ac) { const libre = !cola.length; cola.unshift(...I.deMar(USA(m))); if (libre) sigue(); } } s.sonando = true; if (!reloj && ac) reloj = setInterval(programar, 90); }, parar() { s.sonando = false; s.peligro = 0; } };
})();

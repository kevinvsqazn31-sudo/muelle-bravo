"use strict";
// Mezcla: música compuesta para el juego (una por mar) y efectos. Los sonidos salen de instrumentos.js. No usa archivos.
MB.sonido = (() => {
  const I = MB.instrumentos; let ac = null, bus = {}, reloj = null, paso = 0, sig = 0, mar = "caribe", listos = new Map(), olas = null, vivas = 0, cola = null, ave = 6;
  const s = { musica: true, efectos: true, rapido: false, sonando: false, peligro: 0 };
  // ---- Un solo ladrillo para todo: suena la muestra n en el momento t
  const saca = (n, v) => { const k = n + v; let b = listos.get(k); if (!b) { const x = I.dame(n, v); b = ac.createBuffer(1, x.length, I.SR); b.getChannelData(0).set(x); listos.set(k, b); } return b; };
  let grabadora = null; // las pruebas la usan para oír sin altavoz
  function pon(n, v, t, g, o = {}) {
    if (o.bus === "musica" && med()) g *= 1.6; if (grabadora) { grabadora(n, v, t, g, o); return; } const m = o.bus === "musica"; if (!m && vivas > 28) return;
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
        cola = I.todo(); const sigue = () => { const q = cola.shift(); if (!q) return; try { saca(...q); } catch (e) {} setTimeout(sigue, 12); }; sigue(); // prepara los sonidos poco a poco, sin parar el juego
      }
      if (ac.state !== "running") ac.resume();
    } catch (e) {}
  }
  const baja = (t, d, q = .35) => { if (grabadora) return; const g = bus.agacha.gain; g.cancelScheduledValues(t); g.setTargetAtTime(q, t, .03); g.setTargetAtTime(1, t + d, .16); };
  const fx = f => (...a) => { if (!s.efectos || !(ac || grabadora)) return; try { f(grabadora ? 0 : ac.currentTime + .005, ...a); } catch (e) {} };
  const va = q => 1 + (Math.random() * 2 - 1) * q, uno = n => Math.floor(Math.random() * n), ESC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; // para que un sonido repetido no suene siempre igual
  const med = () => mar === "mediterraneo", toca = {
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
    gracias: fx(t => { pon("campanilla", 0, t, .3, { eco: .2 }); (med() ? [76, 81, 84] : [79, 84, 88]).forEach((m, i) => toco(med() ? "mandolina" : "pan", m, t + .05 + i * .075, .34, { eco: .2 })); for (let i = 0; i < 3; i++) pon("moneda", uno(4), t + .16 + i * .06, .13, { r: va(.05) }); }),
    dinero: fx(t => { pon("cajon", 0, t, .42); pon("monedas", 0, t + .07, .6, { r: va(.04), eco: .1 }); }),
    tiburon: fx(t => { baja(t, 1); pon("mordisco", 0, t, .85, { eco: .1 }); pon("grunido", 0, t + .06, .55, { r: va(.08) }); }),
    furia: fx(t => { baja(t, 1.5, .25); pon("rugido", 0, t, .62, { r: va(.05), eco: .25 }); [0, .2, .4].forEach((q, i) => { pon("tambor", 0, t + q, .42); toco("cuerdaGrave", 33 - i, t + q, .34); }); }),
    aviso: fx(t => { baja(t, .4); toco("cuerdaGrave", 33, t, .5); toco("cuerdaGrave", 34, t + .19, .55); }),
    pelicano: fx(t => { baja(t, .5); pon(med() ? "gaviota" : "pelicano", 0, t, med() ? .34 : .5, { r: va(.05), eco: .18 }); }),
    fuera: fx(t => { pon("aleteo", 0, t, .5, { r: va(.06) }); pon(med() ? "gaviota" : "pelicano", 0, t + .12, .22, { r: 1.18 }); }),
    enfado: fx(t => { pon("resopla", 0, t, .55, { r: va(.1) }); toco("bajo", 41, t + .1, .3); toco("bajo", 35, t + .36, .34); }),
    vacia: fx(t => { pon("gota", 0, t, .3, { r: .8 }); pon("gota", 0, t + .11, .3, { r: .6 }); toco("marimba", 62, t + .02, .2); toco("marimba", 57, t + .15, .22); }),
    mejora: fx(t => { baja(t, 1.1); [72, 76, 79, 84, 88].forEach((m, i) => { toco("pan", m, t + i * .085, .44, { eco: .3 }); toco("marimba", m, t + i * .085, .24); }); pon("palma", 0, t + .42, .3); pon("brillo", 0, t + .36, .3); pon("bombo", 0, t + .42, .5); }),
    ganar: fx(t => { const L = med() ? [[76, 0], [81, .14], [84, .28], [88, .42], [84, .6], [88, .72]] : [[79, 0], [79, .13], [84, .26], [88, .42], [86, .58], [91, .72]]; L.forEach(([m, q]) => { toco(med() ? "mandolina" : "pan", m, t + q, .5, { eco: .3 }); toco("guitarra", m - 24, t + q, .3); }); [0, .26, .42, .72].forEach(q => pon("bombo", 0, t + q, .5)); [.42, .72].forEach(q => pon("palma", 0, t + q, .35)); [.95, 1.3, 1.62].forEach((q, i) => pon("cohete", 0, t + q, .3, { r: 1 + i * .12, eco: .3 })); pon("monedas", 0, t + .8, .3); }),
    perder: fx(t => { [[67, 0], [64, .22], [60, .44], [55, .72]].forEach(([m, q]) => { toco("marimba", m, t + q, .4, { eco: .2 }); toco("guitarra", m - 12, t + q, .32); }); pon("aleteo", 0, t + .9, .12, { r: .7 }); }),
    bocina: fx(t => { baja(t, .8, .4); [[45, 0], [52, .01], [45, .42], [52, .43]].forEach(([m, q]) => toco("cuerdaGrave", m, t + q, .4, { eco: .3 })); toco("bajo", 33, t, .4); toco("bajo", 33, t + .42, .4); }),
    grua: fx(t => { for (let i = 0; i < 6; i++) pon("toc", 0, t + i * .11, .2, { r: .55 + (i % 2) * .08 }); pon("cajon", 0, t + .05, .18, { r: .6 }); }),
    boton: fx(t => pon("toc", 0, t, .26, { r: va(.03) }))
  };

  // ---- Música. Cada compás: [momento, nota, largo]. Caribe en 4/4 (16 pasos), Mediterráneo en 6/8 (6 pasos)
  const AC = { C: [36, 60, 64, 67], F: [41, 60, 65, 69], G: [43, 59, 62, 67], Am: [45, 60, 64, 69], Em: [40, 59, 64, 67], Dm: [38, 62, 65, 69], G7: [43, 59, 65, 67], E: [40, 59, 64, 68] };
  const CAR = {
    A: ["C F G C Am F G C", [[0, 79], [3, 76], [6, 79], [8, 81], [10, 79], [12, 76], [14, 72]], [[0, 81], [3, 77], [6, 81], [8, 84], [12, 81], [14, 77]], [[0, 83], [3, 79], [6, 83], [8, 86], [10, 83], [12, 81], [14, 79]], [[0, 84], [3, 79], [6, 76], [8, 79]], [[0, 84], [3, 81], [6, 76], [8, 81], [10, 84], [12, 83], [14, 81]], [[0, 81], [3, 84], [6, 81], [8, 77], [12, 79], [14, 81]], [[0, 83], [2, 81], [4, 79], [6, 77], [8, 74], [10, 77], [12, 79], [14, 83]], [[0, 84], [3, 84], [6, 84], [12, 79], [14, 79]]],
    B: ["F G Em Am Dm G C G7", [[2, 81], [4, 81], [6, 84], [8, 81], [12, 77]], [[2, 83], [4, 83], [6, 86], [8, 83], [12, 79]], [[0, 79], [3, 83], [6, 88], [8, 86], [10, 83], [12, 79]], [[0, 81], [3, 84], [6, 88], [8, 84], [12, 81]], [[0, 77], [3, 81], [6, 86], [8, 84], [10, 81], [12, 77]], [[0, 79], [3, 83], [6, 86], [8, 89], [12, 86]], [[0, 88], [2, 86], [4, 84], [6, 79], [8, 76], [10, 79], [12, 84]], [[0, 86], [3, 83], [6, 79]]],
    orden: [["A", "pan"], ["A", "duo"], ["B", "marimba"], ["A", "duo"], ["B", "duo"], ["A", "marimba"]] };
  const MED = {
    A: ["Am Dm E Am F Dm E Am", [[0, 76, 1], [1, 81, 1], [2, 84, 1], [3, 83, 2], [5, 81, 1]], [[0, 86, 3], [3, 84, 1], [4, 83, 1], [5, 81, 1]], [[0, 80, 2], [2, 83, 1], [3, 86, 2], [5, 84, 1]], [[0, 83, 1], [1, 81, 1], [2, 80, 1], [3, 81, 3]], [[0, 84, 2], [2, 81, 1], [3, 77, 2], [5, 81, 1]], [[0, 86, 1], [1, 84, 1], [2, 83, 1], [3, 81, 1], [4, 77, 1], [5, 74, 1]], [[0, 76, 1], [1, 80, 1], [2, 83, 1], [3, 88, 3]], [[0, 81, 4], [5, 76, 1]]],
    B: ["C G Am E F C E Am", [[0, 79, 2], [2, 76, 1], [3, 79, 2], [5, 84, 1]], [[0, 83, 2], [2, 81, 1], [3, 79, 3]], [[0, 81, 2], [2, 83, 1], [3, 84, 2], [5, 88, 1]], [[0, 86, 1], [1, 84, 1], [2, 83, 1], [3, 83, 3]], [[0, 81, 2], [2, 84, 1], [3, 89, 2], [5, 88, 1]], [[0, 88, 1], [1, 86, 1], [2, 84, 1], [3, 79, 3]], [[0, 80, 1], [1, 83, 1], [2, 86, 1], [3, 84, 1], [4, 83, 1], [5, 80, 1]], [[0, 81, 4]]],
    orden: [["A", "mandolina"], ["A", "duo"], ["B", "acordeon"], ["B", "duo"], ["A", "acordeon"], ["B", "mandolina"], ["A", "duo"]] };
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
  function unPaso(t) { // pone un paso de música en t y devuelve cuánto dura
    const Q = med() ? MED : CAR, P = med() ? 6 : 16, d = (med() ? .196 : .134) / (s.rapido ? 1.16 : s.peligro === 2 ? 1.07 : 1), n = Math.floor(paso / P / 8) % Q.orden.length, [q, voz] = Q.orden[n]; (med() ? compasMed : compasCar)(t, d, paso % P, Math.floor(paso / P) % 8, Q[q], voz, n + (paso >= P * 8 * Q.orden.length ? 2 : 0)); paso++; return d;
  }
  function programar() {
    if (!ac) return; const on = s.sonando && s.efectos && !document.hidden; if (on && !olas) { olas = ac.createBufferSource(); olas.buffer = saca("olas", 0); olas.loop = true; olas.connect(bus.ambiente); olas.start(); } if (olas) bus.ambiente.gain.setTargetAtTime(on ? .085 : .0001, ac.currentTime, .4);
    if (on && (ave -= .09) < 0) { ave = 14 + Math.random() * 16; pon("gaviota", 0, ac.currentTime + .05, .045, { r: va(.12), pan: va(1) - 1, eco: .1 }); } // una gaviota lejana de vez en cuando
    if (!s.sonando || !s.musica || document.hidden) { sig = 0; return; } if (!sig || sig < ac.currentTime) sig = ac.currentTime + .06; while (sig < ac.currentTime + .26) sig += unPaso(sig);
  }
  // Para las pruebas: escribe la música y los efectos en una lista, sin altavoz
  const prueba = (cual, seg, f) => { grabadora = f; const antes = { ...s }, m0 = mar; mar = cual; paso = 0; let t = 0; while (t < seg) t += unPaso(t); grabadora = null; Object.assign(s, antes); mar = m0; paso = 0; };
  const pruebaFx = (n, a, cual, f) => { const m0 = mar; mar = cual; grabadora = f; toca[n](...a); grabadora = null; mar = m0; };
  return { ajustes: s, abrir, toca, prueba, pruebaFx, arrancar(k) { const m = k || (MB.p && MB.p.mar) || "caribe"; if (m !== mar) { mar = m; paso = 0; sig = 0; } s.sonando = true; if (!reloj && ac) reloj = setInterval(programar, 90); }, parar() { s.sonando = false; s.peligro = 0; } };
})();

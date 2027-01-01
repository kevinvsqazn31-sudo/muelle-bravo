"use strict";
// Mezcla: la canción marinera del juego (un estribillo común y una estrofa por mar) y los efectos. Los sonidos salen de instrumentos.js. No usa archivos.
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
  // Salen de MARES_M, más abajo: solo = [instrumento, tres notas de "gracias", seis de "ganar"] · grito = [ave, tono]
  const FIESTA = () => MARES_M[mar] || MARES_M.caribe, USA = k => { const E = MARES_M[k] || MARES_M.caribe; return [E.toca, ...(E.fondo ? [E.fondo[0]] : [])]; };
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

  // ---- Música: la canción marinera de Muelle Bravo. La banda del puerto (silbido, acordeón, ukelele, tuba, palmas, botas y coro) toca en todos los mares.
  // El estribillo es siempre el mismo, para que se pegue. Cada mar lo cambia de escala y añade su estrofa, su instrumento y su ritmo.
  // Las notas se escriben por grados de la escala: 1 a 7, con ' una octava arriba y con , una abajo. Detrás de / va el largo, en corcheas. Ocho corcheas por compás
  const ESCALAS = { mayor: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], armonica: [0, 2, 3, 5, 7, 8, 11], hiyaz: [0, 1, 4, 5, 7, 8, 10], dorica: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10] };
  const ESTRIBILLO = ["1 4 1 5 1 4 5 1", "1/2 1 2 3/2 5/2 | 6/2 5 4 6/4 | 1'/2 6 5 3/2 1/2 | 2/2 3 2 5,/4 | 1/2 1 2 3/2 5/2 | 6 1' 6 5 6/4 | 5/2 3 2 5,/2 7,/2 | 1/2 5, 5, 1/4"];
  // tono: nota del 1 · toca: instrumento del mar, su volumen y su octava · golpes: { sonido: { corchea: volumen } } · fondo: [instrumento, nota, volumen]
  const MARES_M = {
    caribe: { tono: 72, modo: "mayor", dura: .258, toca: "pan", v: .34, golpes: { maraca: { 0: .07, 1: .05, 2: .12, 3: .05, 4: .07, 5: .05, 6: .12, 7: .05 }, conga: { 3: .16, 6: .12, 7: .2 } }, solo: ["pan", [79, 84, 88], [79, 79, 84, 88, 86, 91]], grito: ["pelicano", 1],
      estrofa: ["4 1 5 1 4 1 5 1", "6/2 4 6 1'/2 6/2 | 5 3 5 1' 5/4 | 7/2 5 7 2'/2 7/2 | 1'/3 5 3/4 | 6/2 6 1' 6/2 4/2 | 5/2 1' 5 3/4 | 4/2 3 2 7,/2 2/2 | 1/2 3 5 1'/4"] },
    mediterraneo: { tono: 69, modo: "armonica", dura: .25, toca: "mandolina", v: .72, tiembla: 1, golpes: { pandereta: { 0: .05, 2: .13, 4: .05, 5: .06, 6: .13, 7: .05 } }, solo: ["mandolina", [76, 81, 84], [76, 81, 84, 88, 84, 88]], grito: ["gaviota", 1],
      estrofa: ["1 4 5 1 4 1 5 1", "1'/3 7 1'/2 5/2 | 6/2 5 4 6/4 | 5/2 7 2' 7/2 5/2 | 1'/2 5 3 1/4 | 4/2 6 1' 6/2 4/2 | 5/3 4 3/4 | 2/2 4 3 2/2 7,/2 | 1/6 -/2"] },
    rojo: { tono: 62, modo: "hiyaz", dura: .262, toca: "laud", v: .9, eleva: 1, acordes: "1 4 1 5 1 4 5 1", golpes: { dum: { 0: .3, 5: .2 }, tek: { 2: .16, 3: .1, 6: .2, 7: .08 } }, solo: ["laud", [69, 74, 78], [62, 66, 69, 74, 70, 74]], grito: ["gaviota", .86],
      estrofa: ["1 1 2 1 4 1 2 1", "5/3 6 5/2 3/2 | 3 4 5 4 3/4 | 4/2 3 2 4/2 2/2 | 3 2 1 2 1/4 | 1'/3 7 6/2 4/2 | 5/2 6 5 3/4 | 4 3 2 3 4/2 2/2 | 1/6 -/2"] },
    arabigo: { tono: 62, modo: "mixo", dura: .254, toca: "sitar", v: .84, eleva: 1, acordes: "1 4 1 5 1 4 7 1", golpes: { dum: { 0: .26, 3: .14, 5: .16 }, tek: { 2: .12, 4: .1, 6: .16, 7: .1 } }, solo: ["sitar", [69, 72, 74], [62, 65, 69, 74, 72, 74]], grito: ["gaviota", 1.22],
      estrofa: ["1 7 4 1 1 7 4 1", "5 5 6 5 3/2 1/2 | 2/2 4 2 7,/4 | 1/2 4 6 4/2 6/2 | 5/3 3 1/4 | 1' 7 6 5 3/2 5/2 | 4/2 2 4 7/4 | 6 5 4 3 4/2 2/2 | 1/6 -/2"] },
    coral: { tono: 65, modo: "mayor", dura: .244, toca: "marimba", v: .42, eleva: 1, fondo: ["didge", 29, .1], golpes: { conga: { 1: .1, 3: .16, 6: .2, 7: .12 }, clave: { 0: .05, 3: .05, 6: .05 } }, solo: ["marimba", [79, 84, 88], [72, 76, 79, 84, 81, 84]], grito: ["pelicano", 1.25],
      estrofa: ["1 5 4 1 6 4 5 1", "3 3 5 3 1'/2 5/2 | 2 2 5 2 7/2 5/2 | 6/2 1' 6 4/2 6/2 | 5/3 3 5/4 | 1'/2 6 1' 3'/2 1'/2 | 6 4 6 1' 6/4 | 7/2 6 5 4/2 2/2 | 1/2 5 3 1/4"] },
    japon: { tono: 62, modo: "dorica", dura: .272, toca: "koto", v: .98, eleva: 1, acordes: "1 4 1 5 1 4 5 1", golpes: { tambor: { 0: .2, 5: .1 }, clave: { 4: .07 } }, solo: ["koto", [74, 79, 81], [62, 67, 69, 74, 75, 74]], grito: ["gaviota", 1.1],
      estrofa: ["1 5 4 1 4 1 5 1", "5/3 4 5/2 1'/2 | 2'/3 1' 5/4 | 4/2 5 1' 5/2 4/2 | 1/3 2 1/4 | 1'/2 2' 1' 5/2 4/2 | 5/2 4 2 1/4 | 2 4 5 1' 5/2 2/2 | 1/6 -/2"] },
    bering: { tono: 64, modo: "menor", dura: .25, toca: "violin", v: .22, eleva: 1, acordes: "1 4 1 5 1 4 7 1", golpes: { pandereta: { 2: .08, 6: .08 }, tambor: { 0: .16, 4: .1 } }, solo: ["mandolina", [76, 83, 88], [76, 79, 83, 88, 87, 88]], grito: ["pelicano", .78],
      estrofa: ["1 7 1 7 3 7 4 1", "5 5 5 5 5/2 1/2 | 4 4 4 4 7,/2 2/2 | 5 5 5 6 7/2 1'/2 | 7 5 4 2 7,/4 | 3'/2 2' 1' 7/2 5/2 | 4/2 5 7 2'/4 | 1' 7 6 5 4/2 6/2 | 5/2 1 1 1/4"] },
    barents: { tono: 62, modo: "mayor", dura: .24, toca: "violin", v: .22, eleva: 1, golpes: { palma: { 3: .05, 7: .06 }, pandereta: { 0: .05, 2: .08, 4: .05, 6: .08 } }, solo: ["violin", [78, 81, 86], [74, 78, 81, 86, 85, 86]], grito: ["gaviota", .74],
      estrofa: ["1 4 1 5 6 4 5 1", "5 3 5 1' 7 1' 5/2 | 6 4 6 1' 6/4 | 5 3 1 3 5/2 3/2 | 2 3 4 2 5/4 | 1' 7 1' 3' 1'/2 6/2 | 6 5 4 6 1'/4 | 7 6 5 4 3 2 7,/2 | 1/2 1 1 1/4"] },
    norte: { tono: 67, modo: "mixo", dura: .236, toca: "flautin", v: .19, eleva: 1, acordes: "1 4 1 5 1 4 7 1", golpes: { maraca: { 0: .06, 1: .04, 2: .07, 3: .04, 4: .06, 5: .04, 6: .07, 7: .04 }, tambor: { 0: .14, 4: .1 } }, solo: ["flautin", [79, 83, 86], [79, 83, 86, 91, 90, 91]], grito: ["gaviota", 1],
      estrofa: ["1 7 1 7 4 1 7 1", "1' 5 3 5 1'/2 5/2 | 7 4 2 4 7/4 | 1' 2' 1' 5 3/2 5/2 | 4 3 2 4 7,/4 | 6/2 1' 6 4/2 6/2 | 5 3 5 1' 5/4 | 4 2 4 7 4/2 2/2 | 1/2 1 1 1/4"] },
    antartida: { tono: 69, modo: "menor", dura: .28, toca: "celesta", v: .34, eleva: 1, acordes: "1 6 3 5 1 6 7 1", fondo: ["coro", 69, .05], golpes: { pandereta: { 2: .05, 6: .05 }, tambor: { 0: .14, 7: .07 } }, solo: ["celesta", [84, 88, 93], [76, 81, 84, 88, 86, 88]], grito: ["gaviota", .64],
      estrofa: ["6 7 1 1 6 3 7 1", "1'/3 6 1'/2 3'/2 | 2'/3 7 4/4 | 5/2 1' 5 3/2 5/2 | 1/6 -/2 | 6/2 1' 3' 1'/2 6/2 | 5/2 7 5 3/4 | 4/2 7 2' 7/2 4/2 | 1'/6 -/2"] }
  };
  const M = { bus: "musica" }, hu = q => 1 + (Math.random() * 2 - 1) * q;
  // De grados a notas. Cada nota: [corchea, nota, largo, nota una tercera más abajo]
  const lee = (E, [ac, txt]) => { const esc = ESCALAS[E.modo], alt = g => esc[(g % 7 + 7) % 7] + 12 * Math.floor(g / 7);
    return { ac: ac.split(" ").map(g => { const k = +g - 1; return { bajo: alt(k), tres: [0, 2, 4].map(q => alt(k + q)) }; }), voz: txt.split("|").map(c => { let q = 0; return c.trim().split(/\s+/).flatMap(x => { const [n, l = 1] = x.split("/"), a = q; q += +l; if (n === "-") return []; const g = +n[0] - 1 + 7 * ((n.match(/'/g) || []).length - (n.match(/,/g) || []).length); return [[a, E.tono + alt(g), +l, E.tono + alt(g - 2)]]; }); }) }; };
  const mete = (n, a, b) => { while (n < a) n += 12; while (n > b) n -= 12; return n; }; // misma nota, en la octava que toca
  const compasDe = E => (t0, d, i, c, S, voz, n) => {
    const t = t0 + (i % 2 ? d * .27 : 0), A = S.ac[c], pe = s.peligro, estr = S === E.A, fin = c === 7, lleno = n > 0;
    // Bota, palmas y cucharas: el paso de la canción. Las corcheas van con balanceo, como al remar
    if (i === 0 || i === 4) pon("pisoton", 0, t, (i ? .42 : .54) * hu(.06), M); if (lleno && (i === 2 || i === 6)) pon("palma", 0, t, (voz === "todos" ? .3 : .18) * hu(.1), { ...M, pan: .12 }); if (i % 2) pon("cucharas", 0, t, .1 * hu(.25), { ...M, pan: .3 });
    if (i === 0 && c === 0) pon("campana", 0, t, .1, { ...M, pan: -.35, eco: .2 });
    for (const k in E.golpes) { const g = E.golpes[k][i]; if (g) pon(k, 0, t, g * hu(.12), { ...M, pan: { pandereta: .28, maraca: .24, tek: .18, conga: -.2, clave: -.35 }[k] || 0, r: hu(.02) }); }
    if (fin && i === 7) [0, .36].forEach((q, j) => pon("pisoton", 0, t + d * q, .2, { ...M, r: 1.3 - j * .15 }));
    // Tuba: nota del acorde y su quinta. Al final de cada frase sube andando
    const b = mete(E.tono + A.bajo, 31, 42); if (i === 0) toco("tuba", b, t, .36 * hu(.05), { ...M, dur: d * 1.5 }); if (i === 4) toco("tuba", b + (b > 38 ? -5 : 7), t, .29 * hu(.05), { ...M, dur: d * 1.4 }); if (i === 6 && c % 4 === 3) toco("tuba", mete(E.tono + S.ac[(c + 1) % 8].bajo, 31, 42) - 2, t, .22, { ...M, dur: d * 1.2 });
    // Ukelele: rasgueo a contratiempo
    const u = { 2: .46, 3: .2, 6: .46, 7: .27 }[i]; if (u) A.tres.map(q => mete(E.tono + q, 60, 74)).sort((x, y) => i % 2 ? y - x : x - y).forEach((m, k) => toco("ukelele", m, t + k * .012, u * hu(.14), { ...M, dur: d * (i % 2 ? .8 : 1.1), pan: -.28, eco: .05 }));
    if (E.fondo && i === 0 && c % 2 === 0) toco(E.fondo[0], E.fondo[1], t, E.fondo[2], { ...M, dur: Math.min(2.2, d * 15), pan: -.1, eco: .25 });
    // El coro contesta "oh, oh" en el estribillo
    if (voz === "todos" && c % 2 && (i === 4 || i === 6)) A.tres.slice(0, 2).forEach((q, k) => toco("marineros", mete(E.tono + q, 50, 62), t, .27 * hu(.06), { ...M, dur: d * (i === 4 ? 1.5 : 1.7), pan: k ? .25 : -.25, eco: .18 }));
    const baja = pe === 2 ? .7 : 1; for (const [q, m, l, m3] of S.voz[c]) if (q === i) {
      const largo = Math.min(1.35, l * d * .9), silba = (g = 1) => toco("silbido", m + (E.tono < 70 ? 12 : 0), t, .2 * g * baja * hu(.06), { ...M, dur: largo, pan: .1, eco: .26 }), fuelle = (nota, g) => toco("acordeon", nota, t, .44 * g * baja * hu(.06), { ...M, dur: largo, pan: -.14, eco: .12 });
      const local = (g = 1) => { const N = m + (E.eleva ? 12 : 0), v = E.v * g * baja * hu(.07), op = { ...M, pan: .12, eco: .2 }; if (E.toca === "violin" || E.toca === "flautin") toco(E.toca, N, t, v, { ...op, dur: Math.min(1.1, largo) }); else if (E.tiembla && l >= 3) for (let k = 0, H = Math.round(l * 2.5); k < H; k++) toco(E.toca, N, t + k * l * d / H, v * (k ? .6 : 1), op); else toco(E.toca, N, t, v, op); };
      if (estr) { if (voz === "silbido") silba(); else if (voz === "acordeon") { fuelle(m, 1); fuelle(m3, .5); } else { silba(.8); fuelle(m, .8); local(.45); } } else { local(); if (voz === "duo") fuelle(m3 - (m3 > 74 ? 12 : 0), .62); }
    }
    if (pe && i % 2 === 0) { toco("cuerdaGrave", i % 4 ? 34 : 33, t, pe === 2 ? .4 : .24, M); pon("tambor", 0, t, pe === 2 ? .46 : .26, M); }
  };
  const ORDEN = [["A", "silbido"], ["A", "todos"], ["B", "local"], ["B", "duo"], ["A", "acordeon"], ["B", "local"], ["A", "todos"]];
  // Cada mar: sus melodías, cuántos pasos tiene el compás, cuánto dura un paso y quién lo toca
  const MUSICA = {}; for (const k in MARES_M) { const E = MARES_M[k]; E.g = E.g || 1; E.A = lee(E, [E.acordes || ESTRIBILLO[0], ESTRIBILLO[1]]); E.B = lee(E, E.estrofa); MUSICA[k] = [{ A: E.A, B: E.B, orden: ORDEN }, 8, E.dura, compasDe(E)]; }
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

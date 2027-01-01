"use strict";
// Dibuja los tiburones con vida propia sobre la pieza pintada: el cuerpo ondula de la cabeza a la cola, las aletas
// aletean, las branquias respiran, la mandíbula se abre poco a poco y el ojo sigue la red. Solo dibujo: las reglas, en partida.js.
(() => {
  const p = MB.p, B = MB.pincel, A = MB.arte, { el, shape, vg, rg, limb, softShadow, INK, TAU } = B, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = q => q * q * (3 - 2 * q); let c = null; B.alCambiar.push(x => { c = x; });
  // Dónde está cada cosa en cada dibujo, en sus propios puntos: ojo, branquias (de x a x, de y a y), aleta (raíz x, punta x, altura donde nace) y boca (desde x, altura)
  const M = {
    tiburon: { ojo: [283, 75, 7], bra: [195, 222, 66, 110], ale: [212, 125, 106] }, tiburon_boca: { ojo: [265, 50, 7], bra: [182, 208, 52, 98], ale: [198, 112, 100], boca: [232, 78] },
    tiburon_fiero: { ojo: [287, 88, 8], bra: [200, 234, 88, 134], ale: [215, 118, 124] }, tiburon_fiero_boca: { ojo: [287, 70, 8], bra: [196, 230, 84, 130], ale: [212, 116, 124], boca: [246, 100] },
    tiburonm: { ojo: [293, 65, 7], bra: [222, 248, 63, 98], ale: [226, 122, 90] }, tiburonm_boca: { ojo: [285, 58, 7], bra: [212, 238, 60, 98], ale: [218, 116, 90], boca: [248, 82] },
    jefe_tiburon: { ojo: [325, 105, 9], bra: [236, 284, 96, 150], ale: [245, 150, 168] }, jefe_tiburon_boca: { ojo: [318, 88, 9], bra: [232, 278, 94, 150], ale: [240, 148, 168], boca: [268, 122] },
    tiburon_rojo: { ojo: [225, 115, 8], bra: [179, 205, 94, 127], ale: [194, 111, 131] }, tiburon_rojo_boca: { ojo: [230, 113, 8], bra: [182, 208, 94, 125], ale: [197, 111, 131], boca: [245, 128] },
    tiburon_arabigo: { ojo: [271, 94, 7], bra: [181, 211, 82, 124], ale: [193, 112, 126] }, tiburon_arabigo_boca: { ojo: [264, 74, 7], bra: [183, 214, 82, 124], ale: [194, 112, 126], boca: [240, 108] },
    tiburon_coral: { ojo: [301, 78, 7], bra: [221, 250, 78, 115], ale: [226, 143, 119] }, tiburon_coral_boca: { ojo: [301, 66, 7], bra: [221, 250, 78, 115], ale: [226, 143, 119], boca: [266, 102] },
    tiburon_japon: { ojo: [293, 68, 8], bra: [223, 250, 62, 92], ale: [221, 134, 92] }, tiburon_japon_boca: { ojo: [291, 60, 8], bra: [221, 248, 62, 92], ale: [220, 134, 92], boca: [260, 86] },
    tiburon_bering: { ojo: [242, 86, 7], bra: [162, 190, 80, 120], ale: [180, 109, 128] }, tiburon_bering_boca: { ojo: [237, 74, 7], bra: [162, 190, 80, 120], ale: [178, 103, 128], boca: [208, 108] },
    tiburon_barents: { ojo: [356, 71, 7], bra: [265, 300, 65, 102], ale: [263, 203, 102] }, tiburon_barents_boca: { ojo: [353, 54, 7], bra: [266, 300, 65, 102], ale: [262, 204, 102], boca: [324, 86] },
    tiburon_norte: { ojo: [342, 65, 7], bra: [276, 302, 60, 87], ale: [273, 204, 90] }, tiburon_norte_boca: { ojo: [333, 55, 7], bra: [275, 298, 60, 87], ale: [272, 202, 90], boca: [308, 80] },
    tiburon_antartida: { ojo: [332, 120, 6], ale: [270, 193, 152] }, tiburon_antartida_boca: { ojo: [326, 114, 6], ale: [267, 194, 152], boca: [308, 139] } // la orca no tiene branquias: respira aire
  };
  const BORDE = 44, N = 22, taller = document.createElement("canvas"); taller.width = 520; taller.height = 340; const g = taller.getContext("2d"), X = new Float32Array(N + 1), Y = new Float32Array(N + 1); let largo = 1;
  const punto = (x, y) => { const q = lim(x / largo * N, 0, N - .001), k = Math.floor(q), r = q - k; return [BORDE + X[k] + (X[k + 1] - X[k]) * r, BORDE + y + Y[k] + (Y[k + 1] - Y[k]) * r]; };

  // Las tiras se recortan una vez: en Safari, recortar e inclinar a la vez en cada imagen es muy lento
  const cortes = {};
  function tiras(n) {
    if (cortes[n]) return cortes[n]; const i = A.hoja(n), w = i.width, h = i.height, m = M[n], L = []; const saca = (sx, sy, sw, sh) => { const q = document.createElement("canvas"); q.width = Math.ceil(sw); q.height = Math.ceil(sh); q.getContext("2d").drawImage(i, sx, sy, sw, sh, 0, 0, q.width, q.height); return q; };
    for (let k = 0; k < N; k++) { const sx = w * k / N, me = sx + w / N / 2, sw = Math.min(w - sx, w / N + 1), aleta = me < m.ale[0] && me > m.ale[1] - 34, corte = aleta ? m.ale[2] : m.boca && me > m.boca[0] ? m.boca[1] : h; L.push({ me, corte, aleta, arriba: saca(sx, 0, sw, corte), abajo: corte < h ? saca(sx, corte - .5, sw, h - corte + .5) : null }); }
    return cortes[n] = L;
  }
  // El cuerpo se corta en 22 tiras. La onda nace en la cabeza y crece hacia la cola, que además se acorta al girar hacia el fondo
  function cuerpo(n, v, fuerza) {
    const i = A.hoja(n), w = i.width, h = i.height, m = M[n], ab = v.boca; largo = w; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, taller.width, taller.height); X[N] = w; Y[N] = 0;
    for (let k = N - 1; k >= 0; k--) { const u = k / N, q = 1 - u; X[k] = X[k + 1] - w / N * (1 - .3 * q * q * (.5 + .5 * Math.sin(v.fase + u * 3.4 + 1.6)) * Math.min(1, fuerza * 12)); Y[k] = (Math.sin(v.fase + u * 3.4) * Math.pow(q, 1.6) + Math.sin(v.fase + 3.6) * .07 * u) * fuerza * h; }
    Y[N] = Math.sin(v.fase + 3.6) * .07 * fuerza * h; const aletea = Math.sin(v.fase * .5 + .8) * .2 + v.giroK * .2;
    const T = tiras(n); for (let k = 0; k < N; k++) {
      const an = X[k + 1] - X[k], pend = (Y[k + 1] - Y[k]) / an, { me, corte, aleta, arriba, abajo } = T[k]; let f = 1;
      if (aleta) { f = 1 + aletea * suave(lim((m.ale[0] - me) / (m.ale[0] - m.ale[1]), 0, 1)) * suave(lim((me - m.ale[1] + 34) / 30, 0, 1)); } else if (abajo) { f = 1 - (1 - ab) * .42 * suave(lim((me - m.boca[0]) / 46, 0, 1)); }
      g.setTransform(1, pend, 0, 1, BORDE + X[k], BORDE + Y[k]); g.drawImage(arriba, 0, 0, an + .9, corte); if (abajo) g.drawImage(abajo, 0, corte - .5, an + .9, (h - corte + .5) * f);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); return m;
  }
  function detalles(m, t, v, rabia, s) { // todo se pinta solo encima del cuerpo
    const w = largo, h = m.ale[2] * 1.5; g.globalCompositeOperation = "source-atop"; B.con(g, () => {
      // luz del agua que baila en el lomo
      c.lineCap = "round"; c.strokeStyle = "#d9fbff"; for (let i = 0; i < 6; i++) { const x0 = ((i * 71 + t * 16) % (w + 90)) - 45; c.globalAlpha = .2 + .09 * Math.sin(t * 2.2 + i * 1.9); c.lineWidth = 5 + i % 3 * 2.4; c.beginPath(); for (let q = 0; q <= 4; q++) { const [x, y] = punto(lim(x0 + q * 17, 0, w), h * (.1 + .11 * q) + Math.sin(t * 1.7 + i * 2 + q * 1.4) * 9); if (q) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
      // la barriga y la cola se pierden un poco en el agua
      c.globalAlpha = .5; c.fillStyle = vg(BORDE + h * .62, BORDE + h * 1.2, "#0f6f8c00", "#0f6f8c"); c.fillRect(0, 0, taller.width, taller.height); c.globalAlpha = .34; c.fillStyle = B.hg(BORDE, BORDE + w * .34, "#0f6f8c", "#0f6f8c00"); c.fillRect(0, 0, BORDE + w * .34, taller.height);
      if (rabia > 0) { c.globalAlpha = rabia * .34; c.fillStyle = vg(BORDE + h * .3, BORDE + h, "#ff3b1f00", "#ff3b1f"); c.fillRect(0, 0, taller.width, taller.height); }
      // branquias: se abren y se cierran al respirar
      const [a, b, ya, yb] = m.bra || [0, 0, 0, 0], abre = .5 + .5 * Math.sin(v.aire); for (let i = 0; i < (m.bra ? 4 : 0); i++) { const x = a + (b - a) * i / 3, am = 2.2 + abre * 4.2 - i * .3, [x1, y1] = punto(x + 3, ya + i * 2), [x2, y2] = punto(x, yb - i * 3); c.globalAlpha = .62; shape(`M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(x1 - 7 - am).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} Q${(x1 - 6).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} Z`, "#4a1116", 0); c.globalAlpha = .4; shape(`M${(x1 + 1.6).toFixed(1)} ${y1.toFixed(1)} Q${(x1 - 4.4).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${(x2 + 1.6).toFixed(1)} ${y2.toFixed(1)}`, null, 1.3, "#e9f6fb"); }
      // ojo: mira la red (o al pescador) y se cierra al morder, como los de verdad
      const [ox, oy, r] = m.ojo, [x, y] = punto(ox, oy), px = Math.cos(v.mira) * r * .3, py = Math.sin(v.mira) * r * .26, k = rabia > .3 || s.jefe; c.globalAlpha = 1; el(x, y, r + 1.6, r + .6, "#14191f", 0, 0); el(x, y, r, r - .8, rg(x + px, y + py, r * 1.3, k ? "#ffe25a" : "#f4f1dc", k ? "#ff8a1e" : "#c9c39a", k ? "#b3220e" : "#6f6a4c"), 0, 0); el(x + px, y + py, r * .3, r * .66, "#07090c", 0, 0); el(x + px * .5 + r * .3, y - r * .38, r * .22, r * .2, "#ffffff", 0, 0);
      if (v.parpado > .02) { c.save(); c.beginPath(); c.ellipse(x, y, r + 1, r, 0, 0, TAU); c.clip(); c.fillStyle = "#8b98a3"; c.fillRect(x - r - 2, y + r - (r * 2 + 1) * v.parpado, r * 2 + 4, r * 2 + 4); limb([x - r, y + r - (r * 2 + 1) * v.parpado, x + r, y + r - (r * 2 + 1) * v.parpado], 1.5, "#3a444d"); c.restore(); }
      c.globalAlpha = 1;
      if (m.boca && v.boca > .6) { const q = (t * .9 + s.i * .4) % 1; if (q < .3) { const [bx, by] = punto(m.boca[0] + 44, m.boca[1] + 3), z = Math.sin(q / .3 * Math.PI) * 9; shape(`M${bx} ${(by - z).toFixed(1)} Q${bx} ${by} ${(bx + z).toFixed(1)} ${by} Q${bx} ${by} ${bx} ${(by + z).toFixed(1)} Q${bx} ${by} ${(bx - z).toFixed(1)} ${by} Q${bx} ${by} ${bx} ${(by - z).toFixed(1)} Z`, "#ffffff", 0); } } // brillo en un diente
    }); g.globalCompositeOperation = "source-over";
  }

  // Lo que recuerda cada tiburón de un cuadro a otro
  function vida(s, t) {
    const v = s.vivo || (s.vivo = { t, fase: s.i * 2, dir: s.dir, giroK: 0, boca: 0, aire: 0, mira: 0, parpado: 0, incl: 0, vel: 40, salto: 9, avisa: 9, mordia: false }), dt = lim(t - v.t, 0, .05); v.t = t; if (!dt) return v;
    const va = Math.hypot(s.vx || 0, s.vy || 0), ir = (q, k) => 1 - Math.exp(-dt * k) * 1; v.vel += (va - v.vel) * ir(0, 5); const ataca = s.aviso > 0, muerde = s.muerde > 0;
    v.fase -= dt * lim(v.vel / 11, 3, muerde ? 22 : 15); v.aire += dt * (3 + v.vel * .03); // más rápido, más coletazos y más aire
    v.dir += (s.dir - v.dir) * ir(0, 11); v.giroK = 1 - Math.abs(v.dir); v.incl += (lim((s.vy || 0) * .0034, -.3, .3) - v.incl) * ir(0, 6);
    if (ataca && v.avisa > 1e3) v.avisa = 0; else if (!ataca) v.avisa = 1e4; else v.avisa += dt; if (muerde && !v.mordia) v.salto = 0; v.mordia = muerde; v.salto += dt;
    const abre = muerde ? .45 + .55 * Math.abs(Math.sin(t * 15)) : v.avisa > .12 && v.avisa < 1e3 ? 1 : 0; v.boca += (abre - v.boca) * ir(0, abre > v.boca ? 13 : 9);
    const r = p.red, meta = ataca && r && r.tx !== undefined ? [r.tx, r.ty] : [p.jug.x, p.jug.y], a = Math.atan2(meta[1] - s.y, (meta[0] - s.x) * (s.dir || 1)); v.mira += (lim(a, -1.6, 1.6) - v.mira) * ir(0, 9); const guiña = (t + s.i * 1.7) % 4.3; v.parpado += ((muerde ? .8 : guiña < .14 ? 1 : 0) - v.parpado) * ir(0, 26); return v;
  }

  MB.tiburonVivo = (t, s) => {
    const v = vida(s, t), quieto = p.suave, rabia = s.loco > 0 ? 1 : lim((s.furia - .45) / .55, 0, 1), jefe = s.jefe && A.hay("jefe_tiburon"), med = !!MB.mar().sufijo, fiero = MB.mar().banco ? false : med ? s.i === 1 || (s.loco > 0 && !s.i) : rabia > .3 || p.dia >= 8;
    const base = jefe ? "jefe_tiburon" : fiero ? "tiburon_fiero" : A.mar("tiburon"), n = v.boca > .3 ? base + "_boca" : base, an = jefe ? 166 : base === "tiburonm" ? 134 : MB.mar().largo ? MB.mar().largo : n === base ? 124 : 121, tam = (1 + Math.min(.24, (p.dia - 1) * .024) + (s.loco > 0 ? .13 : 0)) * (s.i ? .86 : 1);
    const q = v.salto / .8, salta = q < 1 && !quieto, alto = salta ? Math.sin(q * Math.PI) * 24 : 0, prep = v.avisa < .16 ? Math.sin(v.avisa / .16 * Math.PI) : 0, lanza = v.avisa < 1e3 ? lim((v.avisa - .12) * 5, 0, 1) : 0, corre = lim((v.vel - 70) / 90, 0, 1), k = v.dir < 0 ? Math.min(-.3, v.dir) : Math.max(.3, v.dir), golpe = jefe && p.jefe && p.jefe.golpe > 0 && !quieto ? Math.sin(t * 60) * 4 * p.jefe.golpe : 0;
    c.save(); c.translate(s.x, s.y); // ---- agua: sombra, furia y estela
    c.save(); c.scale(tam, tam); const L = an / 124; if (rabia > 0) { c.globalAlpha = .3 + rabia * (.4 + .1 * Math.sin(t * 7)); c.save(); c.scale(1, .5); el(0, 4, 88 * L, 88 * L, rg(0, 4, 88 * L, "#ff3b1f", "#ff4a2477", "#ff4a2400"), 0, 0); c.restore(); c.globalAlpha = 1; }
    softShadow(-6 * k, 30 * L, (54 - alto * .7) * L * Math.max(.6, Math.abs(k)), 10 * L, .3); softShadow(-44 * k * L, 27 * L, 24 * L, 6 * L, .16); c.scale(k < 0 ? -L : L, L); c.lineCap = "round"; c.strokeStyle = "#f2fdff";
    for (const z of [-1, 1]) for (let i = 0; i < 3; i++) { const u = ((t * (.7 + corre) + i / 3) % 1), x = 26 - u * 104; c.globalAlpha = (1 - u) * (.22 + corre * .45); c.lineWidth = 2.6 - u * 1.4; c.beginPath(); c.moveTo(x, z * (6 + u * 20) + 6); c.quadraticCurveTo(x - 12, z * (9 + u * 24) + 6 + Math.sin(t * 6 + i) * 2, x - 26, z * (9 + u * 27) + 6); c.stroke(); } // estela en V
    const co = Math.abs(Math.sin(v.fase)); for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i / 4) % 1; c.globalAlpha = (1 - u) * (.16 + corre * .5) * (.5 + co * .5); el(-70 - u * 26, 4 + Math.sin(i * 2.1 + t * 3) * 9, 3 + u * 8, 2 + u * 4, "#f2fdff", 0, 0); } c.globalAlpha = 1; c.restore();
    // ---- cuerpo
    const m = cuerpo(n, v, (quieto ? .045 : .07) + corre * .035 + (v.giroK > .3 ? .03 : 0)); detalles(m, t, v, rabia, s); const e = an / largo, fx = largo * .58, fy = A.hoja(n).height / 2, rot = v.incl - prep * .1 - (v.boca > .3 && !salta ? .05 : 0) + (salta ? -Math.cos(q * Math.PI) * .42 : 0);
    c.save(); c.translate(golpe, -2 - alto); c.scale(k * tam, tam); c.rotate(rot); c.scale(1 - prep * .09 + lanza * .05, 1 + prep * .08 - lanza * .035); c.drawImage(taller, (-BORDE - fx) * e, (-BORDE - fy) * e, taller.width * e, taller.height * e);
    if (rabia > .2 || jefe) { const [x, y] = punto(m.ojo[0], m.ojo[1]), a = (x - BORDE - fx) * e, b = (y - BORDE - fy) * e, f = jefe ? 1 : rabia; c.globalCompositeOperation = "lighter"; if (corre > .1) { c.globalAlpha = corre * f * .6; shape(`M${a.toFixed(1)} ${(b - 1.8).toFixed(1)} L${(a - 34).toFixed(1)} ${(b - 4).toFixed(1)} L${a.toFixed(1)} ${(b + 1.8).toFixed(1)} Z`, "#ff5a1e", 0); } c.globalAlpha = f * (.6 + .2 * Math.sin(t * 9)); el(a, b, 11, 10, rg(a, b, 11, "#ffb02e", "#ff4a1e66", "#ff4a1e00"), 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; } // brasa en el ojo
    c.restore();
    // ---- por encima: espuma en el lomo, burbujas de las branquias, rayas de velocidad y salpicón del mordisco
    c.save(); c.scale((k < 0 ? -1 : 1) * tam * L, tam * L); for (let i = 0; i < 6; i++) { const u = (t * .75 + i / 6 + s.i * .2) % 1; c.globalAlpha = (1 - u) * .7; el(18 - i * 3 - u * 16 * (1 + corre), 4 - u * 34 + Math.sin(t * 4 + i * 2) * 2, 1.2 + i % 3 * .8 + u, 1.2 + i % 3 * .8 + u, "#e9fbff88", 0, .9); }
    c.strokeStyle = "#ffffff"; c.lineCap = "round"; if (corre > .25 && !quieto) for (let i = 0; i < 5; i++) { const u = (t * 2.6 + i * .37) % 1, y = [-34, -24, 18, 26, 34][i]; c.globalAlpha = Math.sin(u * Math.PI) * corre * .5; c.lineWidth = 1.7; c.beginPath(); c.moveTo(40 - u * 110, y); c.lineTo(18 - u * 110, y); c.stroke(); }
    if (salta) for (let i = 0; i < 16; i++) { const a = -Math.PI * (.08 + .84 * i / 15), r = 20 + q * (60 + i % 4 * 12); c.globalAlpha = 1 - q; el(Math.cos(a) * r * 1.25, 20 + Math.sin(a) * r * .9 + q * q * 60, 5 - q * 3, 6.4 - q * 4, i % 2 ? "#ffffff" : "#bdf0fb", a, 0); } if (salta) { c.globalAlpha = (1 - q) * .8; c.lineWidth = 5 * (1 - q) + 1; c.beginPath(); c.ellipse(0, 24, 30 + q * 70, 9 + q * 20, 0, 0, TAU); c.stroke(); }
    c.globalAlpha = 1; c.restore(); c.restore(); if (s.loco > 0) MB.personajes.furioso(s, t, tam * (jefe ? 1.3 : 1));
  };
})();

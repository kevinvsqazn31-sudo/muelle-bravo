"use strict";
// Animales del equipo, aves, jefes y Nico: cómo se dibujan y se mueven. Las reglas están en equipo.js.
(() => {
  const p = MB.p, O = MB.objetos, { el, shape, vg, hg, rg, limb, caja, softShadow, letra, INK, TAU } = MB.pincel, A = MB.arte; let c = null; MB.pincel.alCambiar.push(x => { c = x; });
  // ---- Gorros: uno nuevo cada 10 niveles. Miden 20 de ancho y se apoyan en y = 0
  const GORROS = [null,
    () => { shape("M-10 2 Q-11 -10 0 -10 Q11 -10 10 2 Z", vg(-10, 2, "#6fb6ff", "#2766b8", "#1a4684"), 1.6); shape("M0 -10 V1 M-6 -8.6 Q-8 -4 -7 1 M6 -8.6 Q8 -4 7 1", null, .7, "#14366a88"); shape("M4 0 Q15 -1.6 18 3 Q12 5 3 3.4 Z", vg(-1, 5, "#3f86dc", "#173f7a"), 1.4); el(0, -10, 1.6, 1.3, "#ffd34d", 0, .9); },
    () => { el(0, -7, 12.5, 6.4, vg(-13, -1, "#ffffff", "#d3dde8"), 0, 1.6); caja(-10, -4, 20, 7, 2.4, vg(-4, 3, "#ffffff", "#dbe4ee"), 1.5); limb([-9.4, .4, 9.4, .4], 1.7, "#2766b8"); el(0, -13.4, 2.6, 2.4, "#e5432d", 0, 1.1); },
    () => { el(0, 1, 18, 4.6, vg(-3, 6, "#ffe7a4", "#c8943c"), 0, 1.6); shape("M-9.6 1 Q-10 -12 0 -12 Q10 -12 9.6 1 Q0 4 -9.6 1Z", vg(-12, 2, "#ffeeb8", "#d8a84e"), 1.5); shape("M-9.8 -1.4 Q0 2 9.8 -1.4", null, 3, "#d8362a"); for (let i = -2; i < 3; i++) shape(`M${i * 3.6} -11 q${i * .8} 4 ${i * .7} 8`, null, .5, "#9b6b2388"); },
    () => { shape("M-9 0 q-8 -1 -11 5 q5 0 6 2 q2 -4 6 -3 z", "#b3201f", 1.3); shape("M-10.6 3 Q-12 -9.6 0 -10 Q12 -9.6 10.6 3 Q0 -1.6 -10.6 3Z", vg(-10, 3, "#ff6a56", "#cf2a22", "#8f1512"), 1.6); [[-5, -4], [1, -7], [6, -3], [0, -2]].forEach(([x, y]) => el(x, y, 1.3, 1.1, "#fff", 0, 0)); },
    () => { shape("M-17 2 Q-14 -8 -8 -8 Q0 -16 8 -8 Q14 -8 17 2 Q9 -1 0 3 Q-9 -1 -17 2Z", vg(-14, 3, "#4a4f63", "#1d2030"), 1.6); shape("M-16 1.4 Q-9 -1.6 0 2.4 Q9 -1.6 16 1.4", null, 1.6, "#ffcf4a"); shape("M0 -9 v7 M-2.6 -7 h5.2 M-3.4 -4.4 q.6 2.6 3.4 2.6 q2.8 0 3.4 -2.6", null, 1.3, "#ffffff"); },
    () => { shape("M-2 -10 Q-1 -18 -12 -17 Q-7 -12 -8 -7Z", vg(-18, -7, "#ff6a56", "#a11a18"), 1.3); shape("M-10.6 3 Q-12 -11 0 -11.4 Q12 -11 10.6 3 Q0 0 -10.6 3Z", hg(-11, 11, "#8a5220", "#f6c27a", "#fff0cf", "#c17c33", "#7a4518"), 1.6); shape("M-10.8 -1 Q0 -4 10.8 -1", null, 2, "#7a4518"); [-7, 0, 7].forEach(x => el(x, -2.2 - (x ? 0 : .6), 1.1, 1.1, "#ffe9b8", 0, .5)); },
    () => { el(0, -7.4, 13, 6, vg(-13, -2, "#ffffff", "#ccd7e4"), 0, 1.6); caja(-10, -4.6, 20, 6, 1.6, "#1d2f55", 1.4); shape("M-8 1 Q4 5 14 2.6 Q12 -1 -8 -.4Z", "#0f1830", 1.2); limb([-9, -2.6, 9, -2.6], 1.1, "#ffcf4a"); el(1, -8, 2.6, 2.6, "#ffcf4a", 0, 1); },
    () => corona(["#ffffff", "#c9d6e4", "#75879c"], "#2f8fe8"), () => corona(["#fff6bd", "#f8c12f", "#a86a0a"], "#e2263f")];
  function corona(m, joya) { shape("M-11 3 L-12.6 -10 L-6 -4 L0 -14 L6 -4 L12.6 -10 L11 3 Q0 6.4 -11 3Z", vg(-14, 4, ...m), 1.6); shape("M-10.6 .4 Q0 3.6 10.6 .4", null, 1, "#ffffff99"); [[-12.6, -10], [0, -14], [12.6, -10]].forEach(([x, y]) => el(x, y, 1.9, 1.9, "#ffffff", 0, .9)); [-6, 0, 6].forEach(x => el(x, -.6 + (x ? 0 : .6), 1.7, 1.7, joya, 0, .7)); }
  O.gorro = n => { if (GORROS[n]) GORROS[n](); };

  // ---- Animales. Para cada postura: centro de la cabeza (dentro del dibujo) e inclinación del gorro
  const CAB = {
    gato: { an: 62, p1: [.79, .27], p2: [.77, .26], p3: [.78, .27], p4: [.78, .24], quieto: [.68, .15], salta: [.75, .15, -.12] },
    perro: { an: 66, p1: [.76, .06], p2: [.78, .06], p3: [.76, .06], p4: [.79, .06], quieto: [.71, .05], salta: [.77, .08, -.15] },
    mapache: { an: 66, p1: [.78, .16], p2: [.77, .15], p3: [.78, .16], p4: [.78, .15], quieto: [.63, .13], salta: [.68, .15, -.3] },
    mono: { an: 60, p1: [.75, .19], p2: [.79, .14], p3: [.75, .19], p4: [.79, .13], quieto: [.68, .07], salta: [.73, .1, -.1] },
    aguila: { an: 54, p1: [.84, .5], p2: [.8, .06], p3: [.82, .05], anda: [.83, .04], quieto: [.79, .05], salta: [.8, .37] }
  };
  const PIEZAS = MB.PIEZAS || {};
  // Un animal con los pies en (x, y). s = tamaño, dir = hacia dónde mira
  O.animal = (k, look, pose, x, y, s, t, dir = 1, bote = 0) => {
    const n = `${k}_${pose}`; if (!A.hay(n)) { if (k === "gato") O.gato(x, y - 14, t); else { el(x, y - 14, 14, 12, "#c98b4e", 0, 2); el(x + 12 * dir, y - 24, 8, 8, "#c98b4e", 0, 2); } return; }
    const w = PIEZAS[n][2] * s, h = A.alto(n, w), C = CAB[k], [fx, fy, g = 0] = C[pose], res = p.suave || pose !== "quieto" ? 0 : Math.sin(t * 2.4) * .014;
    c.save(); c.translate(x, y - bote); c.scale(dir * (1 - res), 1 + res);
    if (look >= 6) { c.save(); c.globalAlpha *= .2 + look * .03; c.globalCompositeOperation = "lighter"; el(0, -h * .5, w * .7, w * .7, rg(0, -h * .5, w * .7, ["#ffc98a", "#bfe0ff", "#dfe9ff", "#ffe07a"][look - 6], "#ffd98a00"), 0, 0); c.restore(); }
    A.pon(n, 0, 0, w, .5, 1); if (GORROS[look]) { const q = C.an * s / 20 * 1.12; c.translate((fx - .5) * w, (fy - 1) * h); c.rotate(g); c.scale(q, q); GORROS[look](); } c.restore();
  };
  const talla = look => .245 + look * .0065;
  function animal(a, t) {
    const look = MB.look(p.mejoras[a.k]), s = talla(look), vuela = a.k === "aguila", mueve = a.est === "anda" || a.est === "corre"; let pose = "quieto", bote = a.alto;
    softShadow(a.x, a.y, 22 * (1 - Math.min(.5, a.alto / 90)), 5.4, .36 * (1 - Math.min(.6, a.alto / 110)));
    if (a.salto > 0) pose = "salta"; else if (vuela && a.alto > 4) pose = ["p1", "p2", "p3", "p2"][Math.floor(t * (a.est === "corre" ? 14 : 9)) % 4]; else if (mueve && a.v > 6) { const paso = a.fase / (vuela ? 14 : a.est === "corre" ? 17 : 12); pose = vuela ? "anda" : "p" + (Math.floor(paso) % 4 + 1); bote += p.suave ? 0 : Math.abs(Math.sin(paso * Math.PI * .5)) * (a.est === "corre" ? 4 : 1.8); }
    O.animal(a.k, look, pose, a.x, a.y, s, t, a.dir, bote);
    const vivas = p.aves.some(b => b.est !== "fuera" && b.t >= 0); if (vivas && p.modo === "juega") { const n = a.cargas, y = a.y - bote - 230 * s - 6; caja(a.x - 15, y - 12, 30, 17, 8, n ? "#1f9d59" : "#8b97a8", 1.6); letra(n ? `×${n}` : "zz", a.x, y + 1.6, 13, "#fff", 0); } // cuántas aves puede espantar todavía
  }

  // ---- Aves de una bandada y la reina
  function ave(b, t) {
    if (b.t < 0 && b.est === "vueltas") return; const dive = b.est === "pica", flap = Math.sin(t * (b.est === "fuera" ? 15 : 7 + (b.i % 3)) + b.i * 1.7), esc = b.reina ? 1 : (p.ola.tam > 1 && b.i ? .84 : 1.06);
    softShadow(b.x, Math.min(b.y + 55, MB.C.tumbado ? 290 : 590), 26 * esc, 8 * esc, .2);
    if (b.reina && A.hay("jefe_ave_arriba")) {
      const herida = p.jefe && p.jefe.golpe > 0 ? p.jefe.golpe : 0; c.save(); c.translate(b.x + (p.suave ? 0 : Math.sin(t * 60) * 4 * herida), b.y); c.scale(b.dir, 1); if (dive) c.rotate(.3); c.globalAlpha = .55; el(0, 0, 74, 56, rg(0, 0, 74, "#b16bff", "#7a2ad066", "#7a2ad000"), 0, 0); c.globalAlpha = 1;
      const up = !dive && flap > 0; if (up) A.pon("jefe_ave_arriba", 0, 8 - flap * 5, 124, .55, .6); else A.pon("jefe_ave_abajo", 0, -8 - flap * 5, 150, .6, .35); c.restore(); return;
    }
    MB.personajes.pelicano(t, b, flap, esc);
    if (p.modo === "juega" && b.est !== "fuera" && p.aves.length > 1 && !p.animales.some(a => a.cargas > 0)) { const q = 1 + Math.sin(t * 8 + b.i) * .08; c.lineWidth = 3; c.strokeStyle = "#ffe07a"; c.setLineDash([7, 5]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(b.x, b.y, 34 * q, 0, TAU); c.stroke(); c.setLineDash([]); } // estas te tocan a ti
  }
  // Barra de vida del jefe
  function jefe(t) {
    const j = p.jefe; if (!j || j.fin || p.modo === "inicio") return; j.golpe = Math.max(0, (j.golpe || 0) - .03); const w = 212, x = MB.C.tumbado ? MB.vista.izq + 4 : 14 + (MB.vista.cam || 0), y = Math.max(MB.C.tumbado ? 72 : 78, MB.vista.y0 + (MB.vista.hud || 104) / MB.vista.esc + 24), k = j.vida / j.max; caja(x - 4, y - 16, w + 8, 34, 11, "#1b2a41e6", 2); letra(j.tipo === "reina" ? "REINA DE LAS AVES" : "TIBURÓN GIGANTE", x + w / 2, y - 2.6, 13.5, "#ffe58a", 0); caja(x + 2, y + 2, w - 4, 11, 5.5, "#4a1520", 1.2);
    if (k > 0) caja(x + 3.4, y + 3.4, Math.max(8, (w - 6.8) * k), 8.2, 4.1, vg(y + 3, y + 12, j.golpe > .5 ? "#ffffff" : "#ff8a7a", "#d8232d"), 0); c.fillStyle = "#1b2a41aa"; for (let i = 1; i < j.max; i++) c.fillRect(x + 2 + (w - 4) * i / j.max - .5, y + 3, 1, 9);
  }

  // ---- Nico anda por el muelle y hace sus trabajos
  function nico(t) {
    const a = p.nico, n = p.mejoras.ayudante, look = MB.look(n), m = MB.modoAyudante(), x = a.x, y = a.y, q = a.carga.reduce((u, v) => u + v, 0), tira = a.tarea === "pesca" && p.red.est === "recoge" && p.red.ayuda && !a.anda ? Math.sin(t * 14) : 0, corta = a.tarea === "corta" && !a.anda ? Math.sin(t * 20) : 0;
    c.save(); c.globalAlpha = m === "apagado" ? .5 : 1; softShadow(x, y + 24, 16, 6, .3); if (!A.hay("nico0")) { c.restore(); return; }
    const paso = a.fase / 13, w = 38 + look * .55; c.translate(x, y + 25 - (a.anda && !p.suave ? Math.abs(Math.sin(paso)) * 4 : 0)); c.rotate(a.anda && !p.suave ? Math.sin(paso) * .075 + a.dir * .04 : tira * .06 + corta * .03); const res = p.suave || a.anda ? 0 : Math.sin(t * 2.3) * .01;
    if (look >= 8) { c.globalCompositeOperation = "lighter"; el(0, -36, 34, 46, rg(0, -36, 42, "#ffe07a77", "#ffe07a00"), 0, 0); c.globalCompositeOperation = "source-over"; }
    c.scale(1 - res, 1 + res); A.pon("nico" + look, tira * 1.5, 0, w, .5, 1); if (q) { c.save(); c.translate(a.dir * 9, -29); c.scale(.58, .58); O.bandeja(0, 0, Math.min(3, look), q, 5, a.carga); c.restore(); } c.restore();
    if (q) letra(q, x + a.dir * 9, y - 28, 13, "#fff", 3.6);
    MB.globoNico = null; const dice = () => { c.font = `900 11.5px ${MB.LETRA}`; const an = c.measureText(a.texto).width + 16, tu = MB.C.tumbado, izq = x > (tu ? 620 : 200), bx = MB.clamp(izq ? x - 20 - an : x + 20, tu ? MB.vista.x0 + 4 : 4, (tu ? MB.vista.x1 - 4 : 396) - an); c.globalAlpha = Math.min(1, a.t * 4); shape(izq ? `M${x - 22} ${y - 6} l9 4 l-9 5 z` : `M${x + 22} ${y - 6} l-9 4 l9 5 z`, "#fff8e6", 1.6); caja(bx, y - 15, an, 22, 9, "#fff8e6", 1.7); letra(a.texto, bx + an / 2, y, 11.5, INK, 0); c.globalAlpha = 1; }; if (a.t > 0) { if (MB.C.tumbado) MB.globoNico = dice; else dice(); } // tumbado, la mesa queda al lado: el globo va por delante
  }
  Object.assign(MB.personajes, { animal, ave, jefe, ayudante: nico });
})();

"use strict";
// Objetos que mejoran: botas, red, bandeja, ayudante, gato. Y el pescador.
(() => {
  const p = MB.p, { el, shape, vg, hg, rg, limb, caja, softShadow, pila, mezcla, hoja, grano, punteada, azar, INK, TAU, letra } = MB.pincel;
  let c = null; MB.pincel.alCambiar.push(x => { c = x; }); const A = MB.arte;
  const O = MB.objetos = {};

  // ---- Botas: cinco materiales distintos (cuero viejo, goma, goma marinera, tela deportiva y oro).
  // Se dibujan cuatro veces más grandes y se guardan en una hoja. El origen es el tobillo.
  const BOTAS = [
    { alto: -46, luz: "#b98352", base: "#7d5030", sombra: "#3a2212", forro: "#5b4130" }, { alto: -62, luz: "#86cf90", base: "#357f45", sombra: "#143d24", forro: "#d9cfa8" },
    { alto: -60, luz: "#fff0a0", base: "#fbc62c", sombra: "#b5760c", forro: "#27507f" }, { alto: -40, luz: "#ff8263", base: "#cd3423", sombra: "#6d120f", forro: "#2b2f3a" }, { alto: -62, luz: "#fff6bd", base: "#f0b326", sombra: "#8a5408", forro: "#7a1f2b" }];
  const brillo = (d, w, a) => [[w, .16], [w * .6, .26], [w * .26, .7]].forEach(([q, o]) => shape(d, null, q, "#ffffff" + Math.round(o * a * 255).toString(16).padStart(2, "0")));
  function pintaBota(n, vacia) {
    const B = BOTAS[n], T = B.alto, r = azar(91 + n), sil = `M-25 ${T} C-27 -20 -29 0 -28 16 C-30 26 -29 34 -26 40 L60 40 C70 38 69 27 61 19 C52 10 40 8 31 1 C25 -6 23 -18 24 ${T} Z`; c.save(); c.scale(.25, .25);
    // suela: capas, tacón y dibujo
    const goma = [["#4a3020", "#1f130b"], ["#2a5a38", "#0f2a19"], ["#fbfaf3", "#b9bcbd"], ["#ffffff", "#b8c0ca"], ["#fff3cf", "#b98c3c"]][n];
    if (n === 3) { shape("M-31 34 Q-34 50 -26 52 L56 52 Q74 50 70 34 Q58 40 30 38 Q0 34 -31 34Z", vg(33, 53, ...goma), 1.8); shape("M-26 45 Q0 40 24 45 T66 42", null, 3, "#cd3423"); [-18, -8, 2].forEach(x => el(x, 47, 3.4, 2.4, "#7f8b99", 0, 0)); }
    else { shape("M-30 36 L-30 51 L-6 51 L-3 46 L18 46 L22 50 L58 50 Q71 48 68 36 Z", vg(35, 52, ...goma), 1.8); for (let x = -27; x < 66; x += 5.4) if (x < -6 || x > 20) shape(`M${x} 46 v4.4`, null, 1.5, mezcla(goma[1], "#000000", .3)); shape("M-29 41 Q20 43 67 40", null, 1.4, n > 1 ? "#ffffff" : "#ffffff44"); if (n === 2) shape("M-29 44.4 Q20 46 66 43.6", null, 2.2, "#27507f"); }
    if (vacia) { el(-.5, T, 24.6, 6.4, B.sombra, 0, 1.6); el(-.5, T + 1.4, 20.6, 4.4, mezcla(B.forro, "#000000", .35), 0, 0); }
    const g = c.createLinearGradient(-30, 0, 70, 0); (n === 4 ? [[0, "#a86a0a"], [.09, "#f0b326"], [.2, "#fffbdc"], [.31, "#ffd042"], [.42, "#dc9c1c"], [.52, "#b87812"], [.62, "#f7bf2e"], [.76, "#fff8c8"], [.88, "#f0b326"], [1, "#a86a0a"]] : [[0, B.sombra], [.1, B.base], [.25, B.luz], [.38, B.base], [.53, mezcla(B.base, B.sombra, .75)], [.64, B.base], [.79, mezcla(B.base, B.luz, .7)], [.9, B.base], [1, B.sombra]]).forEach(q => g.addColorStop(...q)); g.tono = B.sombra; shape(sil, g, 0);
    c.save(); c.clip(new Path2D(sil)); c.fillStyle = vg(T, 42, "#ffffff22", "#ffffff00", "#00000010", "#10081866"); c.fillRect(-40, T, 120, 110);
    // arrugas del tobillo: sombra y, justo debajo, luz
    if (n !== 4) ["M-29 0 Q-6 13 24 -4", "M-30 11 Q0 22 34 4", `M-27 -15 Q-8 -5 23 -17`, "M-30 21 Q-14 27 -2 22"].forEach((d, i) => { shape(d, null, 3.4 - i * .4, n === 2 ? "#6a3a0038" : "#12060a38"); c.save(); c.translate(0, 2.6); shape(d, null, 1.4, "#ffffff3a"); c.restore(); });
    if (n === 0) { grano(900, -30, T, 100, 100, r, "#ffe3bd20", "#1a0a0526", 1.7); for (let i = 0; i < 16; i++) { const x = -24 + r() * 84, y = 8 + r() * 28; shape(`M${x | 0} ${y | 0} l${(3 + r() * 9) | 0} ${(-2 + r() * 4) | 0}`, null, .9, "#e2b98a77"); } }
    if (n === 1 || n === 2) { brillo(`M-13 ${T + 16} Q-18 -14 -15 16`, 11, .85); brillo("M38 12 Q52 15 59 25", 9, .8); shape(`M20 ${T + 14} Q19 -12 24 4`, null, 1.6, "#ffffff30"); }
    if (n === 3) { c.globalAlpha = .3; for (let x = -34; x < 74; x += 4) { shape(`M${x} ${T} l22 84`, null, .8, "#40060a"); shape(`M${x} ${T} l-22 84`, null, .8, "#ffc4ad"); } c.globalAlpha = 1; shape("M36 40 Q38 22 62 19 L74 40Z", vg(18, 40, "#8f1d17", "#5a0d0c"), 0); shape("M-30 40 Q-28 12 -10 14 Q-2 26 0 40Z", vg(12, 40, "#8f1d17", "#5a0d0c"), 0); brillo("M46 23 Q58 24 62 31", 6, .55); shape("M-22 8 Q-10 -6 2 6 T26 2 L31 12 Q18 22 6 14 T-20 18Z", vg(-2, 20, "#ffffff", "#d5dce4"), 1); } // ola blanca
    if (n === 4) { shape(`M-16 ${T + 30} q8 -10 16 0 q8 10 16 0 M-12 ${T + 42} q8 8 16 0 q6 -8 12 -2 M34 30 q8 -8 16 0 q5 5 10 0 M-20 24 q8 -8 14 0 q6 8 14 0`, null, 2.2, "#7a4b08bb"); c.save(); c.translate(.8, 1.4); shape(`M-16 ${T + 30} q8 -10 16 0 q8 10 16 0 M-12 ${T + 42} q8 8 16 0 q6 -8 12 -2 M34 30 q8 -8 16 0 q5 5 10 0 M-20 24 q8 -8 14 0 q6 8 14 0`, null, 1.1, "#fff9d4"); c.restore(); brillo(`M-11 ${T + 14} Q-15 -14 -13 20`, 7, .9); }
    c.restore();
    // caña: borde de arriba
    const banda = `M-26 ${T} Q0 ${T + 11} 24 ${T} L24 ${T + 11} Q0 ${T + 22} -26.6 ${T + 11} Z`, col = [["#c89565", "#84552f"], ["#5fb36c", "#1e5a30"], ["#ffffff", "#cdd6de"], ["#3a3f4c", "#1c1f28"], ["#ffffff", "#e6d9b4"]][n]; shape(banda, hg(-26, 24, col[1], col[0], col[0], col[1]), 1.5); if (n === 4) for (let i = 0; i < 190; i++) { const x = -25 + r() * 48; shape(`M${x.toFixed(1)} ${(T + 3 + r() * 11 + (1 - (x * x) / 700) * 6).toFixed(1)} q1.4 1.6 0 3.2`, null, .8, r() < .6 ? "#ffffff" : "#d8cba6"); }
    if (n === 0) {
      shape(`M5 ${T + 13} Q22 ${T + 12} 25 ${T + 9} Q24 -8 33 3 L22 8 Q10 -4 5 ${T + 13}Z`, vg(T, 6, "#96643c", "#55331b"), 1.2); for (let i = 0; i < 5; i++) { const y = T + 18 + i * 8; shape(`M6 ${y} Q16 ${y + 5} 27 ${y - 1 + i}`, null, 3.6, "#2a180c"); shape(`M6 ${y} Q16 ${y + 5} 27 ${y - 1 + i}`, null, 2, "#d9bd8f"); el(6, y, 2.4, 2.4, "#caa24a", 0, 1); } shape(`M20 ${T + 14} q9 -7 12 1 q-2 6 -10 1 M21 ${T + 15} l9 13`, null, 2, "#d9bd8f");
      punteada("M33 5 Q31 22 35 38", "#e6c79a", 1.5); punteada(`M-3 ${T + 15} Q-6 -10 -2 14 Q-10 28 -12 38`, "#e6c79a", 1.5);
      shape("M-24 -4 L-8 -8 L-5 7 L-22 11 Z", vg(-8, 11, "#a87f58", "#7f5936"), 1.2); punteada("M-22 -2 L-10 -5.4 L-7.4 5.4 L-20 8.6 Z", "#f0ddb8", 1.3, [3, 3]);
      shape("M44 17 Q50 12 58 19 Q61 27 53 28 Q44 28 44 17Z", "#170c07", 1.2); el(51.6, 22, 5.6, 4.4, rg(50, 20, 7, "#eab38c", "#a9683f"), .3, .8); el(54.6, 20.6, 1.8, 1.4, "#f5d6c1", .3, .5);
      [[-20, 37, 7], [6, 39, 9], [30, 37, 6], [58, 38, 7]].forEach(([x, y, w]) => el(x, y, w, 2.6, "#8f7350", 0, 0)); shape("M58 49 q8 5 12 -1", null, 1.6, "#1f130b");
    }
    if (n === 1) { shape("M-29 27 Q10 33 65 27", null, 2, "#0f351e88"); shape("M-29 29 Q10 35 66 29", null, 1.2, "#a6e0ad88"); shape(`M-26 ${T + 17} L12 ${T + 21} l0 7 L-26.4 ${T + 24}Z`, vg(T + 16, T + 28, "#2c6e3c", "#174826"), 1.2); caja(4, T + 17, 12, 13, 2, null, 2.6, "#c9d2d8"); shape(`M10 ${T + 18} v11`, null, 1.8, "#eef3f5"); [[30, 24], [43, 20], [-8, 4], [12, -20], [4, 30]].forEach(([x, y], i) => { el(x, y, 2.4 - i * .2, 3 - i * .2, "#d8fbff88", 0, .7); el(x - .6, y - 1, .7, .7, "#ffffff", 0, 0); }); }
    if (n === 2) { shape(`M-26 ${T + 15} Q0 ${T + 26} 24 ${T + 15}`, null, 3.4, "#27507f"); el(-2, -14, 11, 11, "#fdfdf8", 0, 1.4); shape("M-2 -21.5 v14 M-6.4 -17.6 h8.8 M-9 -12 q1 6.4 7 6.4 q6 0 7 -6.4", null, 2.3, "#27507f"); el(-2, -22.4, 1.9, 1.9, null || "#27507f", 0, 0); shape("M-29 28 Q10 34 66 28", null, 1.8, "#8a560688"); shape("M40 27 Q44 13 54 14", null, 1.4, "#8a560677"); }
    if (n === 3) { shape(`M9 ${T + 12} Q21 ${T + 12} 25 ${T + 8} Q26 -6 37 4 L30 12 Q12 2 9 ${T + 12}Z`, vg(T, 12, "#474d5c", "#23262f"), 1.2); for (let i = 0; i < 5; i++) { const y = T + 17 + i * 7.4, d = `M${9 + i * 1.8} ${y + i} Q19 ${y + 5} ${27 + i * 2} ${y - 1 + i}`; shape(d, null, 3.6, "#1b1d25"); shape(d, null, 2.1, "#ffffff"); } shape(`M-25 ${T + 6} q-9 -3 -7 8 q2 7 7 6`, null, 3.4, "#ffffff"); punteada("M-14 38 Q-12 20 0 26", "#ffd9cf", 1.2); punteada("M39 38 Q41 25 60 22", "#ffd9cf", 1.2); }
    if (n === 4) { el(-1, T + 27, 6.6, 7.4, hg(-8, 6, "#7a4b08", "#fff3b0", "#a86d0f"), 0, 1.4); el(-1, T + 27, 4.4, 5.2, rg(-2, T + 25, 7, "#ff9aa4", "#d21f38", "#6d0a1a"), 0, .8); el(-2.4, T + 25, 1.4, 1.6, "#ffffffdd", 0, 0); [[33, 21, "#3b82d6"], [45, 24, "#2fae74"], [56, 29, "#3b82d6"]].forEach(([x, y, k]) => { el(x, y, 2.9, 2.5, k, 0, 1); el(x - .8, y - .8, .9, .8, "#ffffff", 0, 0); }); }
    shape(sil, null, 1.7, mezcla(B.sombra, "#0d0709", .45)); if (n > 0) shape(`M-27.4 ${T + 14} C-28.6 -10 -29.6 4 -28 18`, null, 1.3, "#ffffff66"); c.restore();
  }
  const PZ = n => MB.ORDEN[Math.max(0, Math.min(9, n))], VIEJO = n => Math.min(4, PZ(n)); // aspecto 0-9 -> dibujo; el código de reserva solo tiene cinco
  O.pieza = PZ;
  O.bota = (x, y, n, oscuro, vacia = false) => {
    if (A.hay("bota0")) { const q = "bota" + PZ(n); c.save(); c.translate(x, y + 13); if (!vacia) { c.beginPath(); c.moveTo(-12, -28.6); c.quadraticCurveTo(0, -26.8, 12, -28.6); c.lineTo(24, 2); c.lineTo(-12, 2); c.clip(); } A.escala(q, 0, 0, .0965, ...MB.ROPA_ANCLA[q], oscuro); c.restore(); return; } n = PZ(n) % 2 ? 1 : 2; // sin imágenes, también son siempre de goma
    c.save(); c.translate(x, y);
    if (n === 4) { const w = Math.sin(p.reloj * 16) * (p.jug.anda ? .3 : .06); c.save(); c.translate(-5, -5); c.rotate(-w); hoja("ala", 24, 18, 28, 24, 8, () => { [[14, .95], [16.5, .62], [17, .3], [14.5, 0], [11, -.3]].forEach(([l, a], i) => { c.save(); c.rotate(a); shape(`M1 -2 Q${-l * .5} -5 ${-l} -1.4 Q${-l * .6} 2.6 1 2 Z`, hg(-l, 1, "#ffffff", "#f4efe0", "#cfc3a2"), .9); shape(`M0 0 Q${-l * .5} -1.4 ${-l * .86} -1`, null, .5, "#b9ab86"); c.restore(); }); el(0, 0, 2.2, 2.2, "#ffd34d", 0, .8); }); c.restore(); }
    hoja("bota" + n + (oscuro ? "o" : "") + (vacia ? "v" : ""), 11, 19, 32, 34, 9, () => { pintaBota(n, vacia); if (oscuro) { c.globalCompositeOperation = "source-atop"; c.fillStyle = "#0d153052"; c.fillRect(-11, -19, 32, 34); c.globalCompositeOperation = "source-over"; } });
    c.restore();
  };

  // ---- Bandeja con raciones. n = nivel, q = cuántas lleva
  O.bandeja = (x, y, n, q, max = 9, porEspecie = null, vuelco = 0) => {
    const lista = porEspecie ? porEspecie.flatMap((k, i) => Array(k).fill(i)) : null;
    c.save(); c.translate(x, y); if (A.hay("bandeja0")) A.pon("bandeja" + PZ(n), 0, 1, 43 + n * 3, .5, .42); else { n = VIEJO(n);
    hoja("bandeja" + n, 36, 10, 72, 28, 7, () => {
      const r = azar(17 + n), dentro = (d, f) => { c.save(); c.clip(new Path2D(d)); f(); c.restore(); };
      if (n === 0) { const d = "M-19 0 L17 -1 L18 5 L-18 6 Z"; shape(d, vg(-1, 6, "#c08a52", "#a06a38", "#6f431d"), 1.3); dentro(d, () => { for (let i = 0; i < 11; i++) shape(`M-20 ${(i * .62 - .6).toFixed(2)} q9 ${(r() * 1.2 - .6).toFixed(2)} 19 0 t20 -.3`, null, .35, i % 3 ? "#4f2c0f77" : "#f3cd9a77"); el(-8, 2.6, 2.2, 1.1, "#5a3315", 0, .5); el(-8, 2.6, 1, .5, "#2f1808", 0, 0); shape("M18 1.6 l-7 .5 l-3 -.5", null, .7, "#33190a"); }); shape("M-19 .3 L17 -.7", null, .7, "#ffe2b8aa"); [-15, 14].forEach(x => { el(x, 3, .9, .9, "#8b8f94", 0, .5); }); }
      if (n === 1) { shape("M-20 -2 q-7 -6 -3 6 M20 -2 q7 -6 3 6", null, 3.2, "#5d3a14"); shape("M-20 -2 q-7 -6 -3 6 M20 -2 q7 -6 3 6", null, 1.7, "#c18d49"); const d = "M-20 -2 Q0 4 20 -2 L17 7 Q0 12 -17 7 Z"; shape(d, vg(-2, 11, "#c9954e", "#86551f"), 1.3); dentro(d, () => { for (let f = 0; f < 5; f++) for (let x = -21; x < 22; x += 3.2) { const X = x + (f % 2) * 1.6, y = -1.4 + f * 2.5 + (1 - X * X / 420) * 2.8; el(X, y + .5, 1.75, 1.25, "#4e2d0c", 0, 0); el(X, y, 1.6, .95, f % 2 ? "#d9a55c" : "#c08a42", 0, 0); el(X - .3, y - .35, .9, .3, "#ffe6b3aa", 0, 0); } c.fillStyle = vg(2, 11, "#00000000", "#1c0c0077"); c.fillRect(-22, 2, 44, 10); }); shape("M-20.6 -2 Q0 4.4 20.6 -2", null, 2.4, "#6d4417"); shape("M-20.4 -2.4 Q0 3.8 20.4 -2.4", null, 1.2, "#e2b571"); }
      if (n === 2) { const d = "M-22 -1 Q0 4 22 -1 L20 5 Q0 10 -20 5 Z"; shape(d, hg(-22, 22, "#a9bccb", "#ffffff", "#f5f9fc", "#ffffff", "#9fb3c3"), 1.2); dentro(d, () => { c.fillStyle = vg(1, 9, "#00000000", "#1d3b5a55"); c.fillRect(-23, 0, 46, 10); shape("M-17 4.6 Q0 8.4 15 5", null, 1.2, "#ffffff"); }); shape("M-21.5 .2 Q0 5.2 21.5 .2", null, 1.9, "#1f5b9f"); shape("M-21 -.4 Q0 4.6 21 -.4", null, .6, "#8fc0ee"); [[-13, 5.6], [9, 6.8], [19.4, 1.6]].forEach(([x, y]) => { el(x, y, 1.1, .8, "#3a2f33", .3, 0); el(x - .1, y - .1, .5, .35, "#8b5a3c", 0, 0); }); }
      if (n === 3) { const d = "M-24 -1 Q0 4 24 -1 L22 5 Q0 10 -22 5 Z"; shape(d, hg(-24, 24, "#5e6f7e", "#dfe8ee", "#8b9cab", "#f8fbfd", "#94a5b4", "#e9f0f4", "#566673"), 1.2); dentro(d, () => { for (let i = 0; i < 26; i++) shape(`M-24 ${(-1 + i * .42).toFixed(2)} Q0 ${(4 + i * .42).toFixed(2)} 24 ${(-1 + i * .42).toFixed(2)}`, null, .22, i % 2 ? "#ffffff66" : "#33475a44"); c.fillStyle = vg(3, 9.5, "#00000000", "#0c1c2e66"); c.fillRect(-25, 2, 50, 10); }); shape("M-24 -1 Q0 4 24 -1", null, .9, "#ffffff"); shape("M-23.6 -.2 Q0 4.9 23.6 -.2", null, .5, "#40546688"); el(-9, 3.4, 3.4, .7, "#ffffff", .16, 0); }
      if (n === 4) { shape("M-25 -2 q-8 -5 -3.4 6 M25 -2 q8 -5 3.4 6", null, 3.4, "#6b4205"); shape("M-25 -2 q-8 -5 -3.4 6 M25 -2 q8 -5 3.4 6", null, 1.9, "#f0bf3f"); const d = "M-25 -2 Q0 3 25 -2 L22 6 Q0 11 -22 6 Z"; shape(d, hg(-25, 25, "#7c4d06", "#f3c552", "#fffbe0", "#d7991d", "#a86d0c", "#fff3b4", "#dca42a", "#754705"), 1.2); dentro(d, () => { for (let x = -20; x < 21; x += 5) shape(`M${x} 4.6 q1.2 -2.4 2.5 0 q1.2 2.4 2.5 0`, null, .7, "#7c4d06cc"); c.fillStyle = vg(4, 11, "#00000000", "#3b1d0077"); c.fillRect(-26, 3, 52, 9); }); shape("M-25 -2 Q0 3 25 -2", null, 1, "#fffce8"); [-14, 0, 14].forEach((x, k) => { const y = 5 + (k === 1 ? 1.1 : 0), q = ["#25a363", "#d3263c", "#2f74cf"][k]; el(x, y, 2.4, 2.2, "#7c4d06", 0, .6); el(x, y, 1.8, 1.7, rg(x - .5, y - .6, 2.2, mezcla(q, "#ffffff", .5), q, mezcla(q, "#000000", .5)), 0, 0); el(x - .6, y - .6, .5, .4, "#ffffff", 0, 0); }); }
    }); }
    if (q > 0) { c.globalAlpha *= .3; el(0, 1, 15, 3, "#1a1018", 0, 0); c.globalAlpha /= .3; }
    if (q > 0) { const dos = q > 4; pila(dos ? -8 : 0, -4, dos ? Math.ceil(q / 2) : q, max, 4.6, lista && (dos ? lista.filter((_, i) => i % 2 === 0) : lista), 1, vuelco); if (dos) pila(9, -3.4, Math.floor(q / 2), max, 4.6, lista && lista.filter((_, i) => i % 2 === 1), 1, vuelco); }
    c.restore();
  };

  // ---- Red redonda de lanzar. giro y abierta (0-1) animan el lanzamiento
  const REDES = [
    { hilo: "#d9c08a", aro: "#a57c46", flot: "#b98b55", ancho: 2.6 }, { hilo: "#fff3d6", aro: "#e9d3a0", flot: "#e5432d", ancho: 3 }, { hilo: "#8ff0ff", aro: "#2f9fd0", flot: "#ff9f2e", ancho: 3.2 },
    { hilo: "#ff9d8c", aro: "#dfe9f1", flot: "#8a9bad", ancho: 4.4 }, { hilo: "#ffe98f", aro: "#ffc62e", flot: "#fff6cf", ancho: 4.6 }];
  O.REDES = REDES;
  O.red = (x, y, r, n, o = {}) => {
    const pz = PZ(n), brilla = n > 4 ? MB.BRILLO.red[n] : null; n = VIEJO(n); const S = REDES[n], ab = o.abierta ?? 1, R = r * ab, F = o.plano ?? .84, giro = o.giro || 0, saco = o.saco || 0; c.save(); c.translate(x, y);
    if (o.estira) { c.rotate(o.angulo); c.scale(1 + o.estira, 1 - o.estira * .55); c.rotate(-o.angulo); }
    if (brilla) { c.globalAlpha *= .6; el(0, 0, R * 1.35, R * 1.35 * F, rg(0, 0, R * 1.35, brilla + "aa", brilla + "55", brilla + "00"), 0, 0); c.globalAlpha /= .6; }
    el(0, 0, R, R * F, o.agua ? "#e8fbff26" : "#fff8e01f", 0, 0); if (o.dentro) o.dentro(R, F);
    if (A.hay("red0")) { // red pintada: el fondo del saco detrás y el aro delante
      const W = R * 2.26, cara = (dy, k, a) => { c.save(); c.globalAlpha *= a; c.translate(0, dy); c.scale(k, k * F); c.rotate(giro); A.pon("red" + pz, 0, 0, W); c.restore(); };
      if (saco) cara(saco * .75, .8, .6); cara(0, 1, 1); c.restore(); return;
    }
    // malla de rombos: dos juegos de hilos que se cruzan, con sombra y luz
    const rad = 11 + n * 2, tr = 6, hilos = () => { c.beginPath(); for (const s of [-1, 1]) for (let i = 0; i < rad; i++) for (let k = 0; k <= tr; k++) { const q = Math.pow(k / tr, .8), a = giro + i / rad * TAU + s * k / rad * TAU * .5, X = Math.cos(a) * R * q, Y = Math.sin(a) * R * F * q + saco * .45 * (1 - q * q); k ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); };
    c.lineJoin = "round"; c.save(); c.translate(.7, 1); c.globalAlpha *= .3; c.lineWidth = 1.2; c.strokeStyle = "#0a1c2c"; hilos(); c.restore(); c.globalAlpha *= .95; c.lineWidth = .95; c.strokeStyle = S.hilo; hilos(); c.globalAlpha /= .95;
    const aro = (w, k) => { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.ellipse(0, 0, R, R * F, 0, 0, TAU); c.stroke(); };
    aro(S.ancho + 1.7, mezcla(S.aro, "#17111d", .72)); aro(S.ancho, S.aro); if (n < 3) { c.setLineDash([1.6, 2.6]); aro(S.ancho * .8, mezcla(S.aro, "#2a1608", .45)); c.setLineDash([]); } // cabo trenzado
    c.beginPath(); c.ellipse(0, -.7, R, R * F, 0, Math.PI * 1.35, Math.PI * 1.95); c.lineWidth = n < 3 ? .8 : 1.5; c.strokeStyle = "#ffffffcc"; c.stroke();
    const nf = 8 + n, tf = 3.6 + n * .2; for (let i = 0; i < nf; i++) { const a = giro + i / nf * TAU; c.save(); c.translate(Math.cos(a) * R, Math.sin(a) * R * F); c.scale(tf / 4, tf / 4); hoja("corcho" + n, 6, 6, 12, 12, 8, () => { el(0, 0, 4.4, 4, rg(1.2, -1.6, 6.4, mezcla(S.flot, "#ffffff", .75), S.flot, mezcla(S.flot, "#120a12", .55)), 0, .9); if (n < 2) grano(26, -3, -2.6, 6, 5.4, azar(5), "#ffffff44", "#00000033", .6); el(1.3, -1.7, 1.1, .7, "#ffffffdd", -.5, 0); }); c.restore(); }
    if (n === 0) { caja(R * .2, -R * .42, R * .3, R * .24, 2, "#b66a4a", 1.2); limb([R * .24, -R * .3, R * .46, -R * .3], 1, "#f1d3a4"); }
    c.restore();
  };

  O.gato = (x, y, t, alerta) => {
    if (A.hay("gato")) { c.save(); c.translate(x, y + 14); softShadow(0, -2, 20, 5, .36); const s = p.suave ? 0 : Math.sin(t * 2.4) * .014; c.scale(1 - s, 1 + s); A.pon(alerta ? "gato_alerta" : "gato", 0, 0, 40, .44, 1); c.restore(); return; }
    c.save(); c.translate(x, y); softShadow(0, 12, 17, 5, .32); const q = Math.sin(t * 2.2) * 5, cola = alerta ? -12 : 0;
    c.lineCap = "round"; for (const [w, k] of [[7.2, "#6b3410"], [5.4, "#d97e28"], [2, "#ffbe73"]]) { c.beginPath(); c.moveTo(11, 8); c.quadraticCurveTo(24 + q, 6, 20 + q * .8, -8 + cola); c.lineWidth = w; c.strokeStyle = k; c.stroke(); }
    hoja("gato", 20, 32, 40, 48, 7, () => {
      const r = azar(23), pelo = (d, n, x0, y0, w, h, l, ks) => { c.save(); c.clip(new Path2D(d)); for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h; shape(`M${x.toFixed(1)} ${y.toFixed(1)} q${(x * .06).toFixed(2)} ${(l * .5).toFixed(1)} ${(x * .1 + r() - .5).toFixed(2)} ${l}`, null, .45, ks[r() * ks.length | 0]); } c.restore(); };
      const cu = "M-11 11 Q-13 -7 0 -8 Q13 -7 12 11 Q0 14 -11 11Z", ca = "M-11 -16 L-10 -28 L-3 -22 Q0 -23 3 -22 L10 -28 L11 -16 Q11 -7 0 -7 Q-11 -7 -11 -16Z", K = ["#ffd9a077", "#a8540f55", "#ffe9c888", "#c96d1d66"];
      shape(cu, rg(4, -4, 20, "#ffc57e", "#e58c33", "#a9591a"), 1.2); shape("M4 -5 l5 2 M7 1 l5 1 M6 6 l5 0 M-10 -1 l4 1 M-11 5 l4 0", null, 1.7, "#a34d10aa"); pelo(cu, 150, -13, -9, 26, 20, 3.4, K);
      const pe = "M-5 11 Q-6 1 0 0 Q6 1 5 11Z"; shape(pe, "#fdeeda", 0); pelo(pe, 50, -5, 0, 10, 10, 2.6, ["#ffffff", "#e0c4a088"]); [-5.6, 5.6].forEach(x => { el(x, 11, 4, 2.4, "#fff3e2", 0, .9); shape(`M${x - 1.2} 10.4 v2 M${x + 1.2} 10.4 v2`, null, .5, "#a9743f"); });
      shape(ca, rg(3, -20, 17, "#ffcf8f", "#ec9640", "#b5641f"), 1.2); shape("M-8.8 -25 L-8.4 -20 L-5 -22 Z M8.8 -25 L8.4 -20 L5 -22 Z", "#f3a997", 0); shape("M-1.8 -22 v4 M1.8 -22 v4 M0 -22.4 v3 M-10 -15 l3 .6 M10 -15 l-3 .6", null, 1.3, "#a34d10bb"); pelo(ca, 130, -11, -25, 22, 17, 2.6, K); el(-2.4, -10.6, 3, 2.2, "#fff3e2", 0, 0); el(2.4, -10.6, 3, 2.2, "#fff3e2", 0, 0);
      shape("M-7 -11 l-9 -1.4 M-7 -10 l-9 1 M7 -11 l9 -1.4 M7 -10 l9 1", null, .5, "#fffaf0");
    });
    const cierra = t % 4 < .14; [-4.6, 4.6].forEach(k => { if (cierra) limb([k - 2, -15, k + 2, -15], 1.3, INK); else { el(k, -15, 2.5, 2.7, "#c8dd6a", 0, .9); el(k, -15, alerta ? 1.7 : .8, 2.2, "#0d1118", 0, 0); el(k - .6, -16, .6, .6, "#fff", 0, 0); } });
    shape("M-1.6 -12 h3.2 l-1.6 1.8z", "#e2606a", .8); shape("M0 -10 q-2 2 -3.4 .4 M0 -10 q2 2 3.4 .4", null, .8, "#6b3a22"); caja(-7, -8, 14, 3, 1.5, "#e5432d", 1); el(0, -4, 2, 2, "#ffd34d", 0, 1); c.restore();
  };

  function sombrero(T) {
    if (T.sombrero === "paja") {
      el(1, -43, 24, 6.4, vg(-49, -37, "#ffe9a6", "#cf9c45")); for (let i = 0; i < 13; i++) shape(`M${-20 + i * 3.4} ${(-43 + Math.sin(i / 12 * 3.14) * 1.4).toFixed(1)} l${(i - 6) * .5} 2.6`, null, .5, "#9c6a2499"); shape("M-21 -43 Q1 -37.6 23 -43", null, .6, "#a8742a88"); el(1, -44, 14, 3, "#5a340f44", 0, 0); shape("M-11 -44 Q-10 -58 1 -58 Q13 -58 13 -44 Q1 -40 -11 -44Z", vg(-58, -42, "#fff0b8", "#d9aa56"));
      shape("M-7 -55 q8 4 16 0 M-9 -51 q10 4 20 0", null, .8, "#b8832f"); limb([-10.4, -46, 1, -43.8, 12.4, -46], 3.6, T.cinta, 2); limb([-4, -56, 3, -56.4], 1.3, "#ffffffaa");
    } else if (T.sombrero === "marinero") { shape("M-14 -46 Q-15 -56 0 -57 Q16 -56 15 -46 Z", vg(-57, -45, "#ffffff", "#cfdbe8")); caja(-13.6, -48, 28.6, 6.4, 3, "#ffffff", 1.6); limb([-12, -44.8, 13.4, -44.8], 1.8, T.cinta); el(1, -57, 3, 2.2, T.cinta, 0, 1.2); }
    else if (T.sombrero === "lluvia") { shape("M-12 -42 Q-11 -60 1 -60 Q13 -60 14 -42 Z", vg(-60, -42, "#ffe36b", "#e2a51c")); shape("M-25 -34 Q-16 -46 1 -46 Q17 -46 23 -40 Q12 -39 1 -39 Q-12 -39 -25 -34Z", vg(-46, -34, "#ffdc50", "#c98d12")); limb([-7, -53, -4, -57], 1.8, "#fff8cf"); }
    else { shape("M-14 -46 Q-18 -57 1 -59 Q20 -57 17 -46 Z", vg(-59, -46, "#ffffff", "#d3dce6")); caja(-13, -48, 28, 6, 1.6, "#1c2f5c", 1.6); shape("M-10 -42 Q6 -38 20 -41 Q20 -37 12 -36.6 Q0 -36 -10 -42Z", "#121e3c", 1.4); el(3, -50, 3.6, 3.6, T.cinta, 0, 1.2); shape("M3 -52.4 v4.8 M1.2 -49 q1.8 2 3.6 0", null, .9); limb([-12, -44.4, 14, -44.4], 1.3, T.cinta); }
  }

  // ---- Pescador. e = { x, y, dir, anda, fase, carga, gesto, gt, tira, botas, bandeja, traje, bote }
  // Pescador pintado: es un muñeco de piezas (cuerpo, brazos en dos tramos, piernas y botas) que se mueven por separado
  const CENTRO = { clasico: .555, marinero: .525, tormenta: .525, capitan: .518, marea: .525, coral: .525, leyenda: .518 }, PIERNAS = { marea: "marinero", coral: "tormenta", leyenda: "capitan" }; // los trajes de regalo comparten pantalón
  function tramo(n, a0, a1, x0, y0, x1, y1, w, antes, despues, osc) { const L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2); A.trozo(n, a0, a1, -w / 2, -antes, w, L + antes + despues, osc); c.restore(); }
  // Igual, pero con las puntas redondas (r0 arriba, r1 abajo), para que codos y rodillas no enseñen el corte
  function tramoRedondo(n, a0, a1, x0, y0, x1, y1, w, antes, despues, r0, r1, osc) { const L = Math.hypot(x1 - x0, y1 - y0), h = L + antes + despues; c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2); c.beginPath(); c.roundRect(-w / 2, -antes, w, h, [r0, r0, r1, r1]); c.clip(); A.trozo(n, a0, a1, -w / 2, -antes, w, h, osc); c.restore(); }
  function brazoPintado(n, sx, sy, hx, hy, doblez, osc, redondo) {
    const L1 = 14.5, L2 = 14.5; let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || .01; const m = Math.min(d, L1 + L2 - .4); dx *= m / d; dy *= m / d; hx = sx + dx; hy = sy + dy; d = m;
    const h = Math.sqrt(Math.max(0, L1 * L1 - d * d / 4)), ex = sx + dx / 2 - dy / d * h * doblez, ey = sy + dy / 2 + dx / d * h * doblez;
    if (redondo) { c.fillStyle = "#1c0f14"; c.beginPath(); c.arc(ex, ey, 5.75, 0, 7); c.fill(); tramoRedondo(n, .4, 1, ex, ey, hx, hy, 11.6, 5.1, 3.6, 5.1, 0, osc); tramoRedondo(n, 0, .52, sx, sy, ex, ey, 11.8, 5, 5.1, 0, 5.1, osc); return [hx, hy]; }
    tramo(n, .42, 1, ex, ey, hx, hy, 11.6, 2.4, 3.6, osc); tramo(n, 0, .5, sx, sy, ex, ey, 11.8, 5, 2.6, osc); return [hx, hy];
  }
  function pescadorPintado(e, t) {
    const run = e.anda, mz = e.mezcla ?? (run ? 1 : 0), ph = e.fase, tira = e.tira || 0, U = -16, bob = Math.abs(Math.cos(ph)) * 4.4 * mz + Math.sin(t * 2.5) * .8 * (1 - mz), lanza = e.gesto === "lanza" ? Math.min(1, e.gt / .42) : -1, T = e.traje, Q = T === "clasico" && A.hay("cuerpo_templador") ? MB.ropa.piezas(e.ropa || MB.ropa.actual(), e.botas) : null; // el traje de siempre es la ropa que toca según el mar y el tiempo
    softShadow(e.x, e.y + 33, 27, 9, .45); c.save(); c.translate(e.x, e.y); c.scale(e.dir * (1 + (e.bote || 0) * .04), 1 - (e.bote || 0) * .04);
    let incl = (.06 + e.botas * .007) * mz; if (tira) incl = -.13 + Math.sin(t * 13) * .05; if (lanza >= 0) incl = lanza < .35 ? -.25 * lanza / .35 : -.25 + .5 * Math.min(1, (lanza - .35) / .3);
    const brazo = l => { const s = Math.sin(ph + l * Math.PI + Math.PI) * mz, sx = l ? -16 : 14, sy = -10 + U; let hx, hy, q = 1;
      if (lanza >= 0) { const k = lanza < .35 ? lanza / .35 : 1 - Math.min(1, (lanza - .35) / .22); hx = sx + 26 - k * 40; hy = sy - 6 - Math.sin(k * 3) * 18; q = -1; } else if (tira) { hx = sx + 23 + Math.sin(t * 13 + l * 3) * 6; hy = sy + 12; } else if (e.carga > 0) { hx = l ? 8 : 34; hy = 8 + U; } else { hx = sx + s * 15 + mz * 7; hy = sy + 26 - Math.abs(s) * 5 - mz * 6; q = mz ? 1 : -1; }
      brazoPintado(Q ? Q.brazo : "brazo_" + T, sx, sy - bob, hx, hy - bob, q, !l, !!Q); };
    // Pierna con rodilla: el muslo entra en la caña y la bota gira con la espinilla. La bota sube con la espinilla y pisa plana
    const pierna = (l, osc) => {
      const s = Math.sin(ph + l * Math.PI) * mz, aire = Math.pow(Math.max(0, Math.cos(ph + l * Math.PI)), .8) * mz, abre = tira || lanza >= 0 ? (l ? 5 : -6) : 0, hx = l ? 6.6 : -7, hy = 6 + U - bob, fx = hx + s * 17 + abre - aire * 3, fy = 33 - aire * 13, ty = fy - 6, L1 = 18.55;
      const cx = hx + 3.4 * mz, dx = fx - cx, dy = ty - hy, d = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, L1 * L1 - d * d / 4)), kx = cx + dx / 2 + dy / d * h, ky = hy + dy / 2 - dx / d * h, giro = Math.atan2(kx - fx, ty - ky) * (.3 + aire * .62), n = Q ? Q.pierna : "pierna_" + (PIERNAS[T] || T) + (A.hay("pierna_marineror") ? "r" : ""), alto = 17.5;
      const bx = fx + Math.sin(giro) * alto, by = fy - 4 - Math.cos(giro) * alto; tramoRedondo(n, .1, .97, cx, hy, bx + .5, by, 14.4, 3, 2.4, 0, 4, osc);
      c.save(); c.translate(fx, fy - 4); c.rotate(giro); c.translate(0, 4); c.scale(.8, .8); c.translate(0, -4); O.bota(0, -9, e.botas, osc); if (Q && Q.forro) A.escala("bota_forror", 0, 4, .0965, ...MB.ROPA_ANCLA.bota_forror, osc); c.restore(); };
    c.save(); c.translate(3 * mz, 0); c.rotate(incl); brazo(0); c.restore(); pierna(0, true); pierna(1, false);
    c.rotate(incl); c.translate(3 * mz, 0); const res = p.suave ? 0 : Math.sin(t * 2.5) * .008 * (1 - mz);
    c.save(); c.translate(0, 13 + U - bob); c.scale(1 - res, 1 + res); if (Q) A.escala(Q.cuerpo, 0, 0, .205, ...Q.cuerpoA); else A.escala("cuerpo_" + T, 0, 0, .205, CENTRO[T], 1); c.restore();
    if (e.carga > 0) { const v = p.suave ? 0 : (e.vuelco || 0) * e.dir, q = 1 + (e.bote || 0) * .07; c.save(); c.translate(27, 8 + U - bob); c.rotate(v); c.scale(q, 2 - q); O.bandeja(0, -2, e.bandeja, e.carga, 5, p.bandeja, v); c.restore(); } brazo(1); c.restore();
  }
  O.pescador = (e, t) => {
    if (A.hay("cuerpo_clasico")) { pescadorPintado(e, t); return; }
    const T = MB.TRAJES[e.traje], run = e.anda, mz = e.mezcla ?? (run ? 1 : 0), ph = e.fase, tira = e.tira || 0, bob = Math.abs(Math.cos(ph)) * 4 * mz + Math.sin(t * 2.5) * .9 * (1 - mz), lanza = e.gesto === "lanza" ? Math.min(1, e.gt / .42) : -1;
    softShadow(e.x, e.y + 33, 25, 9, .42); c.save(); c.translate(e.x, e.y); c.scale(e.dir * (1 + (e.bote || 0) * .04), 1 - (e.bote || 0) * .04);
    const piel = ["#dc9a66", "#a5633a"], manga = [0, 1].map(k => T.manga[1 - k]);
    const pierna = (l, osc) => { const a = Math.sin(ph + l * Math.PI) * mz, sube = Math.max(0, Math.cos(ph + l * Math.PI)) * 9 * mz, abre = tira || lanza >= 0 ? (l ? 4 : -5) : 0, hx = l ? 5 : -5, fx = hx + a * 17 + abre, fy = 21 - sube; limb([hx, 7 - bob, hx + a * 7 + 1 + abre * .5, 14 - bob * .6 - sube * .4, fx, fy - 5], 8.6, osc ? mezcla(T.pantalon, "#1b2a41", .3) : T.pantalon); limb([hx + 1.6, 9 - bob, hx + a * 7 + 2.6 + abre * .5, 14 - bob * .6 - sube * .4], 1.8, "#ffffff2e"); limb([hx - 3, 12 - bob, hx + a * 7 - 1, 15 - bob * .6 - sube * .4], .9, "#0000002e"); c.save(); c.translate(fx, fy + 12); c.scale(1.2, 1.2); O.bota(0, -12, e.botas, osc); c.restore(); };
    let incl = (.05 + e.botas * .007) * mz; if (tira) incl = -.13 + Math.sin(t * 13) * .05; if (lanza >= 0) incl = lanza < .35 ? -.25 * lanza / .35 : -.25 + .5 * Math.min(1, (lanza - .35) / .3);
    const brazo = l => { let hx, hy; const a = Math.sin(ph + l * Math.PI + Math.PI) * mz + .15 * (l ? 1 : -1) * (1 - mz);
      if (lanza >= 0) { const k = lanza < .35 ? lanza / .35 : 1 - Math.min(1, (lanza - .35) / .22); hx = 20 - k * 40 + l * 4; hy = -24 - Math.sin(k * 3) * 8; } else if (tira) { hx = 18 + Math.sin(t * 13 + l * 3) * 7; hy = -4 + l * 3; } else if (e.carga > 0) { hx = l ? 22 : 13; hy = 0; } else { hx = a * 16 + (l ? 9 : -9); hy = 6 - Math.abs(a) * 4; }
      const sx = l ? 10 : -9; limb([sx, -15 - bob, (sx + hx) / 2 + (l ? 2 : -4), (hy - 15) / 2 + 5 - bob, hx, hy - bob], 7.6, l ? T.manga[0] : T.manga[1]); if (l) limb([sx + 1, -16 - bob, (sx + hx) / 2 + 3, (hy - 15) / 2 + 3.4 - bob], 1.8, "#ffffff3a"); const m = l ? "#c98350" : "#a5633a"; el(hx, hy - bob, 4.2, 3.9, l ? rg(hx + 1, hy - 2 - bob, 6, "#efb98c", m, "#8a5230") : m, 0, 1.2); if (l) shape(`M${(hx + 1).toFixed(1)} ${(hy - 1.6 - bob).toFixed(1)} l2.6 .4 M${(hx + 1).toFixed(1)} ${(hy + .4 - bob).toFixed(1)} l2.8 .2`, null, .7, "#7a4526"); };
    c.save(); c.rotate(incl); brazo(0); c.restore(); pierna(0, true); pierna(1, false);
    c.rotate(incl); c.translate(3 * mz, -bob);
    shape("M-13 -20 Q0 -26 13 -20 L14 9 Q0 14 -14 9 Z", hg(-14, 14, T.camisa[1], T.camisa[0], T.camisa[0], T.camisa[1]), 1.8);
    if (T.rayas) [-13, -6, 1].forEach(y => limb([-12.6, y, 0, y + 2, 12.6, y], 2.4, T.rayas)); if (T.botones) [-14, -7, 0].forEach(y => { el(-3, y, 1.5, 1.5, T.botones, 0, .8); el(5, y, 1.5, 1.5, T.botones, 0, .8); });
    if (e.traje === "clasico") { shape("M-6 -21 L-7 10 M7 -21 L8 10", null, 4.6, INK); shape("M-6 -21 L-7 10 M7 -21 L8 10", null, 2.6, "#7a4a24"); el(-6.8, 2, 1.7, 1.7, "#ffd34d", 0, .8); el(7.8, 2, 1.7, 1.7, "#ffd34d", 0, .8); }
    shape("M11 -16 Q13 -4 12 6", null, 2.2, "#ffffff40"); shape("M-12 -8 q5 3 6 9 M12 -10 q-5 4 -5 11 M-9 6 q6 2 12 -1 M9 -17 q-3 3 -7 3", null, 1.1, "#0a16283a"); shape("M-13 -19 Q-9 -8 -13 8 L-14 9 Z", "#0a162838", 0); limb([-13, 8.6, 0, 11.4, 13, 8.6], 4, "#5a3418", 2); caja(-2.6, 8, 6, 5, 1.2, "#ffd34d", 1.1);
    el(1, -21, 5.4, 5, "#a5633a", 0, 0); el(1, -33, 12, 12.6, rg(5, -38, 18, "#f7c79c", "#dc9a66", "#b87046", "#8a4f2f")); el(-9.4, -32, 3.2, 4.2, "#b97444"); shape("M-9.6 -33.4 q1.6 1 .6 3", null, 1, "#8a4f2c");
    shape("M-10 -31 Q-8 -18 3 -18 Q13 -19 13 -30 Q8 -25.6 3 -27 Q-3 -24 -10 -31Z", vg(-31, -18, "#5b3a22", "#2f1c10"), 1.4); shape("M-4 -23 q1 2 0 3 M1 -23 q1 2 .4 4 M6 -23.6 q1 2 .4 3 M-8 -27 q2 3 3 6 M-6 -24 q2 3 4 4 M2 -25 q1 3 0 6 M9 -26 q0 3 -2 6 M11 -28 q0 2 -1 4", null, .7, "#a87c56"); shape("M-7 -25 q3 4 6 5 M4 -24 q1 2 0 5 M10 -25 q-1 3 -3 5", null, .6, "#1c0f08");
    const cierra = t % 3.6 < .12; [[5, 3], [11, 2.2]].forEach(([x, w]) => { if (cierra) limb([x - w + .6, -35, x + w - .6, -35], 1.4, INK); else { el(x, -35, w * .92, 2.2, "#fbf6ee", 0, .9); el(x + .6, -34.9, 1.5, 1.7, "#5b3a1e", 0, 0); el(x + .6, -34.9, .8, 1, "#120b08", 0, 0); el(x + 1, -35.6, .5, .5, "#fff", 0, 0); shape(`M${x - w} -36 q${w} -2.2 ${w * 2} 0`, null, 1, "#6b3d22"); } }); shape("M-2 -36 q-1.6 -.6 -3 .4", null, .7, "#8a4f2f88");
    limb([2, -39.4, 7.6, -40.4], 1.9, "#3b2517"); shape("M10 -34 Q15 -30 12.4 -28.6 Q10.6 -28 9.4 -29", "#d48d5a", 1.2); el(3, -29.6, 2.8, 1.7, "#ff705a55", 0, 0); shape("M4 -24.6 q3.6 2.6 6.6 -.4", "#fff", 1);
    sombrero(T); if (e.carga > 0) { const v = p.suave ? 0 : (e.vuelco || 0) * e.dir, q = 1 + (e.bote || 0) * .07; c.save(); c.translate(27, 5); c.rotate(v); c.scale(q, 2 - q); O.bandeja(0, -2, e.bandeja, e.carga, 5, p.bandeja, v); c.restore(); } brazo(1); c.restore();
  };

  // ---- Icono de cada mejora para la tienda y los carteles (cabe en 56 x 44)
  O.icono = (k, n, t = 0) => {
    if (k === "botas") { c.save(); c.scale(.86, .86); O.bota(-12, 2, n, true, true); O.bota(4, 4, n, false, true); c.restore(); }
    else if (k === "red") O.red(0, 0, 20, n, { plano: .8 }); else if (k === "bandeja") { c.save(); c.scale(1.05, 1.05); if (A.lista) O.bandeja(0, 5, n, 1 + (n >> 1), 9, [n > 3 ? 1 : 0, 1, n > 1 ? 1 : 0, 0]); else O.bandeja(0, 6, n, 3 + n); c.restore(); }
    else if (MB.ANIMALES[k]) O.animal(k, n, "quieto", 0, 21, .19, t);
    else if (A.hay("nico0")) A.trozo("nico" + n, 0, .47, -20, -23, 40, 43);
    else { c.save(); c.translate(0, 8); c.scale(1.15, 1.15); shape("M-14 12 Q-13 -1 0 -2 Q13 -1 14 12 Z", vg(-2, 12, "#ffb94a", "#dd7f14")); el(0, -10, 10, 10.6, rg(2, -14, 14, "#dca06e", "#a5633a")); shape("M-11 -12 Q-11 -24 0 -24 Q11 -24 11 -12 Z", "#2b4c86"); limb([2, -12, 15, -12], 3.4, "#1d3557", 2); [-3.4, 4].forEach(x => el(x, -8, 1.4, 1.8, INK, 0, 0)); shape("M-3 -3.6 q3.4 3 7 0", "#fff", 1); c.restore(); }
  };
})();

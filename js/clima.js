"use strict";
// Dibuja lo de sorpresas.js: barriles, lluvia, viento, noche, niebla, fiesta, ayudas activas, medallas y la mano que enseña a jugar.
(() => {
  const p = MB.p, { W, H, POS, ORILLA, HORIZONTE: HZ } = MB, B = MB.pincel, A = MB.arte, { el, shape, vg, rg, limb, caja, softShadow, letra, INK, TAU } = B;
  let c = null; B.alCambiar.push(x => { c = x; }); const V = MB.vista;

  // ---- Iconos de los barriles (caben en un círculo de 11)
  const copo = "M0 -9 V9 M-7.8 -4.5 L7.8 4.5 M-7.8 4.5 L7.8 -4.5 M-3 -8 L0 -5 L3 -8 M-3 8 L0 5 L3 8 M-8.6 -1.2 L-4.6 -2.6 L-5.6 -6.8 M8.6 1.2 L4.6 2.6 L5.6 6.8 M-8.6 1.2 L-4.6 2.6 L-5.6 6.8 M8.6 -1.2 L4.6 -2.6 L5.6 -6.8";
  MB.iconoBarril = (k, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s);
    if (k === "iman") { c.lineWidth = 2.2; c.strokeStyle = "#1f7fb8"; c.beginPath(); c.arc(0, 0, 4.4, 0, TAU); c.stroke(); shape("M-6 -6 L-9 -9 M6 -6 L9 -9 M-6 6 L-9 9 M6 6 L9 9 M-9 -5.6 V-9 H-5.6 M9 -5.6 V-9 H5.6 M-9 5.6 V9 H-5.6 M9 5.6 V9 H5.6", null, 1.9, "#1f7fb8"); }
    else if (k === "calma") { if (A.hay("corazon")) A.pon("corazon", 0, .4, 17); else el(0, 0, 7, 7, "#f0475a"); }
    else if (k === "monedas") { if (A.hay("monedas")) A.pon("monedas", 0, 0, 19); else el(0, 0, 7, 7, "#ffd34d"); }
    else if (k === "hielo") shape(copo, null, 1.8, "#2a8fd0");
    else if (k === "botas") MB.arteEn(0, 0, .42, () => MB.objetos.icono("botas", 3, 0));
    else { if (A.hay("moneda")) A.pon("moneda", 0, 0, 19); letra("×2", 0, 4.4, 12, "#fff", 3.2); } c.restore(); };
  MB.pintaBarriles = t => {
    for (const b of p.barriles) {
      const r = p.red, en = b.red, x = en ? r.x : b.x, y = (en ? r.y - r.alto : b.y) + (p.suave ? 0 : Math.sin(t * 2 + b.f) * 1.8), g = p.suave ? 0 : Math.sin(t * 1.5 + b.f) * .1, s = .82 + (b.y - 120) / 116 * .2;
      c.save(); c.translate(x, y); const sale = en ? 1 : Math.min(1, b.t / .6, 1 - Math.max(0, b.x - W, -b.x) / 34); c.scale(s * Math.max(.05, sale), s * Math.max(.05, sale)); c.globalAlpha = .35; el(0, 7, 19, 6, "#06303f", 0, 0); c.globalAlpha = 1;
      c.save(); c.rotate(g); if (A.hay("barril")) A.trozo("barril", 0, .74, -14, -20, 28, 25); else caja(-11, -18, 22, 24, 5, "#b87a3e", 1.6); c.restore();
      c.lineWidth = 1.8; c.strokeStyle = "#ffffffd0"; c.beginPath(); c.ellipse(0, 5, 17 + Math.sin(t * 3 + b.f) * 1.2, 4.6, 0, 0, TAU); c.stroke(); c.lineWidth = 1; c.strokeStyle = "#ffffff70"; c.beginPath(); c.ellipse(0, 6, 23 + Math.sin(t * 3 + b.f) * 2, 6.6, 0, 0, TAU); c.stroke();
      if (!en) { const K = MB.BARRILES[b.tipo], q = p.suave ? 0 : Math.sin(t * 3.4 + b.f) * 2; c.globalAlpha = .5; c.globalCompositeOperation = "lighter"; el(0, -36 + q, 24, 24, rg(0, -36 + q, 24, K.color, K.color + "00"), 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; shape(`M-4 ${-24} l4 6 l4 -6 z`, "#fffdf6", 1.4); el(0, -36 + q, 13.6, 13.6, "#fffdf6", 0, 2); MB.iconoBarril(b.tipo, 0, -36 + q, .94); }
      c.restore();
    }
  };
  // Tiburón frenado por el hielo
  MB.pintaHielo = s => { if (!(p.efectos.hielo > 0)) return; c.save(); c.translate(s.x, s.y); c.globalAlpha = Math.min(1, p.efectos.hielo) * .8; shape("M-58 4 L-44 -20 L-20 -14 L-4 -30 L14 -16 L38 -22 L56 0 L44 16 L16 14 L-4 24 L-26 14 L-46 18 Z", vg(-30, 24, "#ffffffd8", "#a8e4ff99", "#5fb8ec77"), 1.6, "#ffffff"); shape("M-40 -12 L-26 6 M-4 -26 L2 10 M34 -16 L24 8 M-20 -14 L-10 12", null, 1.4, "#ffffffcc"); c.restore(); };

  // ---- El tiempo que hace
  const nube = (() => { let q = null; return () => { if (q) return q; q = document.createElement("canvas"); q.width = 128; q.height = 64; const g = q.getContext("2d"); for (const [x, y, r] of [[38, 36, 30], [66, 28, 28], [92, 37, 30], [60, 42, 26]]) { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, "rgba(238,246,250,.62)"); d.addColorStop(1, "rgba(238,246,250,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 64); } return q; }; })();
  MB.pintaNiebla = t => { // por encima del mar, por debajo del muelle
    if (p.clima !== "niebla") return; const an = V.x1 - V.x0; c.save(); c.beginPath(); c.rect(V.x0, HZ - 20, an, ORILLA - HZ + 14); c.clip(); c.globalAlpha = .28; c.fillStyle = vg(HZ - 20, ORILLA, "#eef6fa", "#dfeef500"); c.fillRect(V.x0, HZ - 20, an, ORILLA - HZ + 20); const n = Math.ceil(an / 58);
    for (let i = 0; i < n; i++) { const w = 190 + i * 37 % 90, v = 5 + i % 3 * 4, x = V.x0 - w + ((i * 137 + (p.suave ? 0 : t * v)) % (an + w * 1.6)), y = 84 + (i * 53) % 176; c.globalAlpha = .62 + .2 * Math.sin(t * .5 + i); c.drawImage(nube(), x, y - w * .22, w, w * .44); } c.restore(); };
  const guirnalda = (x0, x1, y, t) => { const n = Math.ceil((x1 - x0) / 130), COL = ["#ff6f61", "#ffd34d", "#38c0c9", "#ffffff", "#8f74ea"]; for (let k = 0; k < n; k++) { const a = x0 + (x1 - x0) * k / n, b = x0 + (x1 - x0) * (k + 1) / n, f = q => y + Math.sin(q * Math.PI) * 16; c.lineWidth = 1.5; c.strokeStyle = INK; c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(a + (b - a) * i / 10, f(i / 10)); c.stroke(); for (let i = 1; i < 10; i++) { const q = i / 10, X = a + (b - a) * q, m = p.suave ? 0 : Math.sin(t * 4 + i + k) * 1.4; c.fillStyle = COL[(i + k) % 5]; c.beginPath(); c.moveTo(X - 5, f(q)); c.lineTo(X + 5, f(q)); c.lineTo(X + m, f(q) + 11); c.fill(); c.lineWidth = .9; c.stroke(); } } };
  MB.pintaGuirnalda = t => { if (p.clima === "fiesta") guirnalda(V.x0 - 4, V.x1 + 4, 600, t); }; // detrás de los clientes
  MB.pintaClima = t => { // por encima de todo el mundo
    const k = p.clima; if (k === "sol" || p.modo === "inicio") return; const { x0, x1, y0, y1 } = V, an = x1 - x0, al = y1 - y0;
    if (k === "lluvia" && MB.clima().nieve) { c.globalAlpha = .16; c.fillStyle = "#dfeaf6"; c.fillRect(x0, y0, an, al); const n = Math.min(230, Math.round(an / 400 * (p.suave || V.ahorra ? 60 : 140))); // copos en tres distancias: los de cerca, grandes y rápidos
      for (let z = 0; z < 3; z++) { c.globalAlpha = [.6, .8, .95][z]; c.fillStyle = "#ffffff"; c.beginPath(); for (let i = z; i < n; i += 3) { const v = 34 + z * 26 + i % 5 * 5, r = 1.2 + z * 1.05 + i % 4 * .2, y = y0 - 10 + (i * 97.3 + (p.suave ? 0 : t * v)) % (al + 20), x = x0 + ((i * 61.7 + (p.suave ? 0 : t * (7 + z * 5) + Math.sin(t * .9 + i * 1.7) * (9 + z * 5))) % an + an) % an; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); } c.globalAlpha = 1; }
    else if (k === "lluvia") { c.globalAlpha = .3; c.globalCompositeOperation = "multiply"; c.fillStyle = "#7d97b4"; c.fillRect(x0, y0, an, al); c.globalCompositeOperation = "source-over"; c.globalAlpha = .62; c.strokeStyle = "#eaf7ff"; c.lineWidth = 1.5; c.lineCap = "round"; const n = Math.min(120, Math.round(an / 400 * (p.suave || V.ahorra ? 24 : 66)));
      c.beginPath(); for (let i = 0; i < n; i++) { const v = 560 + i % 5 * 70, L = 13 + i % 4 * 3, y = y0 - 20 + (i * 97.3 + (p.suave ? 0 : t * v)) % (al + 40), x = x0 + (i * 61.7 + (p.suave ? 0 : -t * v * .16) + 9e4) % (an + 30) - 10; c.moveTo(x, y); c.lineTo(x - L * .16, y + L); } c.stroke();
      c.globalAlpha = .55; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 16; i++) { const T = .7, q = ((t + i * .137) % T) / T, m = Math.floor((t + i * .137) / T) * 7 + i * 13, x = x0 + (m * 83.7) % an, y = i % 3 ? HZ + 24 + (m * 47.3) % 205 : 320 + (m * 47.3) % 390; c.moveTo(x + 2 + q * 7, y); c.ellipse(x, y, 2 + q * 7, 1 + q * 2.6, 0, 0, TAU); } c.stroke(); c.globalAlpha = 1; }
    else if (k === "viento") { const d = MB.soplo() > 0 ? 1 : -1; c.lineCap = "round"; c.strokeStyle = "#ffffff"; for (let i = 0; i < 9; i++) { const T = 2.4 + i % 3 * .5, q = ((t + i * .61) % T) / T, m = Math.floor((t + i * .61) / T) * 5 + i, y = 90 + (m * 71) % 190, X = d > 0 ? x0 + an * q * 1.15 - 40 : x1 - an * q * 1.15 + 40; c.globalAlpha = Math.sin(q * Math.PI) * .6; c.lineWidth = 1.8; c.beginPath(); c.moveTo(X - d * 54, y); c.quadraticCurveTo(X - d * 24, y - 7, X, y); c.quadraticCurveTo(X + d * 11, y + 5, X + d * 14, y - 3); c.stroke(); } for (let i = 0; i < 7; i++) { const q = (t * (.16 + i * .013) + i * .17) % 1, X = d > 0 ? x0 + an * q : x1 - an * q; c.globalAlpha = .9; c.save(); c.translate(X, 120 + i * 83 + Math.sin(t * 2 + i) * 16); c.rotate(t * 3 * d + i); c.fillStyle = i % 2 ? "#7ab648" : "#e2a13a"; c.beginPath(); c.ellipse(0, 0, 5, 2, 0, 0, TAU); c.fill(); c.restore(); } c.globalAlpha = 1; }
    else if (k === "noche") { c.globalCompositeOperation = "multiply"; c.fillStyle = vg(y0, y1, "#3d4d8c", "#6a7ab8", "#a3a8d4", "#9aa2cc"); c.fillRect(x0, y0, an, al); c.globalCompositeOperation = "lighter"; const lx = A.lista ? 260 : 318; el(lx, 40, 120, 90, rg(lx, 40, 110, "#bcd4ff66", "#bcd4ff00"), 0, 0); for (let i = 0; i < 26; i++) { const x = x0 + (i * 151.3) % an, y = y0 + 6 + (i * 37.7) % Math.max(20, HZ - y0 - 20); c.globalAlpha = .4 + .5 * Math.sin(t * 2 + i * 2.1); if (c.globalAlpha > .1) { c.fillStyle = "#fff"; c.fillRect(x, y, i % 4 ? 1.3 : 2.1, i % 4 ? 1.3 : 2.1); } } c.globalAlpha = 1;
      for (const [x, y, r, col] of [[POS.mesa.x, POS.mesa.y - 10, 74, "#ffca6a"], [POS.servir.x, POS.servir.y - 4, 84, "#ffca6a"], [POS.caja.x, POS.caja.y - 4, 84, "#ffca6a"], [POS.red.x, POS.red.y - 6, 62, "#ffca6a"], [p.jug.x, p.jug.y - 10, 88, "#ffdf9a"]]) el(x, y, r, r * .8, rg(x, y, r, col + "58", col + "00"), 0, 0); for (let i = 0; i < 5; i++) { const x = x0 + an * (i + .5) / 5; el(x, 672, 70, 52, rg(x, 672, 70, "#ffca6a3c", "#ffca6a00"), 0, 0); }
      c.globalCompositeOperation = "source-over"; el(lx, 38, 15, 15, rg(lx - 4, 34, 22, "#ffffff", "#f3f1da", "#cfd3e6"), 0, 0); el(lx + 4, 41, 2.6, 2.2, "#b9bfd866", 0, 0); el(lx - 5, 44, 1.8, 1.5, "#b9bfd866", 0, 0); el(lx - 3, 33, 1.5, 1.2, "#b9bfd866", 0, 0); }
    else if (k === "fiesta") { if (!p.suave) for (let i = 0; i < 18; i++) { const y = y0 + (i * 71.3 + t * (30 + i % 4 * 9)) % al, x = x0 + (i * 97.1) % an + Math.sin(t * 1.6 + i) * 14; c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.scale(1, Math.abs(Math.cos(t * 3 + i)) + .15); c.fillStyle = ["#e8502c", "#ffd34d", "#1f9d59", "#38c0c9", "#ffffff"][i % 5]; c.fillRect(-3, -2, 6, 4); c.restore(); } }
  };

  // ---- Ayudas activas: arriba a la izquierda, con su reloj
  MB.pintaAyudas = () => {
    if (p.modo === "inicio") return; const y0 = Math.max(78, V.y0 + (V.hud || 104) / V.esc + 24) + (p.jefe && !p.jefe.fin ? 44 : 0) + (V.gran && V.estrecho ? 34 : 0); let i = 0;
    for (const k in p.efectos) if (p.efectos[k] > 0) { const x = V.ancho ? -26 : V.x0 + 26, y = y0 + i++ * 40, D = MB.BARRILES[k]; el(x, y, 16, 16, "#fffdf6", 0, 2); c.lineWidth = 3.6; c.strokeStyle = p.efectos[k] < 3 ? "#e8502c" : "#1f9d59"; c.beginPath(); c.arc(x, y, 14, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p.efectos[k] / D.dura)); c.stroke(); MB.iconoBarril(k, x, y, .82); }
  };

  // ---- Mano que enseña el gesto de la primera lección
  const mano = "M-3 -15 Q-3 -19 0 -19 Q3 -19 3 -15 V-5 Q4 -8 7 -7 Q9 -6 9 -3 Q11 -5 13 -3 Q15 -1 14 4 Q13 14 6 17 H-3 Q-8 13 -12 4 Q-13 0 -10 0 Q-7 0 -3 5 Z";
  MB.pintaMano = t => {
    const l = p.leccion; if (l < 0 || p.modo !== "juega") return; const j = p.jug; let x, y, pulsa = 0;
    if (l === 0) { const k = p.suave ? .7 : Math.min(1, (t % 2.2) / 1.5), S = MB.SITIO.red, e = k * k * (3 - 2 * k); x = 215 + (S.x + 60 - 215) * e; y = 530 + (S.y + 90 - 530) * e; pulsa = 1; c.lineWidth = 5; c.lineCap = "round"; c.strokeStyle = "#ffffff99"; c.setLineDash([1, 11]); c.beginPath(); c.moveTo(215, 512); c.lineTo(x, y - 18); c.stroke(); c.setLineDash([]); }
    else if (l === 1 && p.red.est === "lista" && !p.apuntando) { const q = t % 2.4; x = 205 + Math.sin(Math.min(1, q / 1.6) * 3) * 26; y = 214; pulsa = q < 1.7 ? 1 : 0; const R = MB.radioRed(); if (pulsa) { c.lineWidth = 3; c.strokeStyle = "#ffffffcc"; c.setLineDash([12, 7]); c.beginPath(); c.ellipse(x, y - 18, R, R * .84, 0, 0, TAU); c.stroke(); c.setLineDash([]); } } else return;
    c.save(); c.translate(x, y - (pulsa ? 0 : 7)); if (pulsa) { c.globalAlpha = .5; el(0, -19, 13, 13, "#ffffff", 0, 0); c.globalAlpha = 1; } c.scale(1.5, 1.5); c.translate(0, 0); shape(mano, "#ffffff", 1.6, INK); c.restore();
  };

  // ---- Corona del cliente de oro y medallas
  MB.pintaCorona = (x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); shape("M-13 5 L-15 -9 L-7 -2 L0 -13 L7 -2 L15 -9 L13 5 Q0 9 -13 5Z", vg(-13, 7, "#fff6bd", "#f8c12f", "#a86a0a"), 1.7); [[-15, -9], [0, -13], [15, -9]].forEach(q => el(q[0], q[1], 2.1, 2.1, "#fff", 0, .9)); el(0, 1.5, 2.4, 2, "#e2263f", 0, .8); c.restore(); };
  const MET = [["#e4e0d4", "#c9c2ae", "#a49b84"], ["#ffd2a8", "#cf8448", "#8a4d20"], ["#ffffff", "#c3cfdb", "#7d8b9b"], ["#fff3b0", "#f6bf2e", "#a86a0a"]], DIB = {
    peces: () => MB.pez(0, 1, .52, 0, 1, .2), llena: () => MB.objetos.red(0, 0, 9, 3, { plano: .9 }), clientes: () => A.pon("corazon", 0, 0, 16), vip: () => MB.pintaCorona(0, 2, .56), estrellas: () => estrella(.62), seguidos: () => letra("+", 0, 7, 21, "#fff", 3), dias: () => letra("☀", 0, 6, 17, "#fff", 2.4), muelle: () => A.hay("faro") && A.pon("faro", 0, 0, 9.5, .5, .5),
    escapes: () => A.hay("tiburon") && A.pon("tiburon", 0, 0, 22), aves: () => letra("!", 0, 7, 20, "#fff", 3), jefes: () => A.hay("jefe_tiburon") && A.pon("jefe_tiburon", 0, 0, 23), torneo: () => A.hay("jefe_ave_abajo") && A.pon("jefe_ave_abajo", 0, 0, 23), barriles: () => A.hay("barril") && A.pon("barril", 0, 0, 14), raros: () => A.hay("raro1") && A.pon("raro1", 0, 0, 20), aguante: () => letra("∞", 0, 6, 20, "#fff", 3), mesa: () => A.hay("mesa") && A.pon("mesa", 0, 0, 20),
    record: () => letra("1º", 0, 5, 14, "#fff", 3), taller: () => MB.arteEn(0, 0, .42, () => MB.objetos.icono("botas", 5, 0)), misiones: () => shape("M-7 0 L-2 5 L7 -6", null, 4, "#fff"), nivel: () => letra("100", 0, 4.4, 11.5, "#fff", 3) };
  function estrella(s) { MB.arteEn(0, 0, s, () => shape("M0 -13 L3.8 -4.6 L13 -3.6 L6.2 2.6 L8 11.6 L0 7 L-8 11.6 L-6.2 2.6 L-13 -3.6 L-3.8 -4.6 Z", "#ffffff", 1.6)); }
  MB.pintaMedalla = (k, n, x, y, s = 1) => { const M = MET[n]; c.save(); c.translate(x, y); c.scale(s, s); if (!n) c.globalAlpha = .75; shape("M-9 6 L-15 27 L-7.5 23.6 L-3 29 L2 9 Z", n ? "#2f7fd0" : "#a9a390", 1.5); shape("M9 6 L15 27 L7.5 23.6 L3 29 L-2 9 Z", n ? "#e5432d" : "#bdb7a4", 1.5); el(0, 0, 19, 19, rg(-6, -7, 30, ...M), 0, 2); el(0, 0, 14.4, 14.4, vg(-14, 14, M[2], M[1]), 0, 1); if (n) DIB[k](); else letra("?", 0, 7, 20, "#efe9d8", 3); if (n) { c.globalAlpha = .5; shape("M-14 -8 Q-9 -16 0 -16.6 Q-7 -12 -10 -4 Z", "#ffffff", 0); } c.restore(); };
  // Estatua del nivel 100: el pescador en oro, sobre una piedra
  MB.pintaEstatua = (x, y, t) => { if (!A.hay("estatua")) return; softShadow(x + 3, y + 1, 26, 7, .45); caja(x - 21, y - 13, 42, 14, 4, vg(y - 13, y + 1, "#e9e4d8", "#9d968a"), 1.7); A.pon("estatua", x, y - 11, 33, .5, 1); caja(x - 17, y - 10, 34, 8.4, 2.5, "#fff3b8", 1.1); letra("NIVEL 100", x, y - 3.4, 6.4, INK, 0); const q = Math.sin(t * 2.1); if (q > .3) MB.arteEn(x + 9, y - 52, q, () => shape("M0 -7 L1.6 -1.6 L7 0 L1.6 1.6 L0 7 L-1.6 1.6 L-7 0 L-1.6 -1.6 Z", "#ffffff", 0)); };
})();

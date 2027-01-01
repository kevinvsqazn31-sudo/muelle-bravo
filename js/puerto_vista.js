"use strict";
// Dibuja el puerto gigante del nivel 100. Las reglas están en puerto.js.
// "alasFijas" se pinta una vez dentro de la capa del muelle; lo demás se mueve (barco, grúa, noria, gente y luces).
(() => {
  const { ORILLA, GRAN: G, POS } = MB, p = MB.p, B = MB.pincel, A = MB.arte, V = MB.vista, { el, shape, vg, hg, rg, limb, caja, softShadow, letra, INK, TAU } = B;
  const { tablas, soga, pieza, flota, banderas, halo } = MB.deObras; let c = null; B.alCambiar.push(x => { c = x; });
  const seVe = (x, m = 80) => x > V.x0 - m && x < V.x1 + m, suave = q => q * q * (3 - 2 * q), tramo = (t, a, b) => suave(Math.max(0, Math.min(1, (t - a) / (b - a))));
  const HIERRO = ["#ffd95a", "#f2b01e", "#b97708"], NORIA = { x: 644, y: 386, r: 62, pie: 478 };

  function roca(x, y, w) { c.globalAlpha = .3; el(x, y + 4, w * .62, w * .15, "#06303f", 0, 0); c.globalAlpha = 1; const h = w * .3; shape(`M${x - w / 2} ${y} Q${x - w * .5} ${y - h * .8} ${x - w * .3} ${y - h * .85} Q${x - w * .12} ${y - h * 1.25} ${x + w * .1} ${y - h} Q${x + w * .36} ${y - h * 1.1} ${x + w * .44} ${y - h * .5} L${x + w / 2} ${y} Q${x} ${y + h * .4} ${x - w / 2} ${y} Z`, vg(y - h, y + h * .3, "#c4beb0", "#8f8a80", "#5f5c58"), 2); shape(`M${x - w * .34} ${y - h * .45} q${w * .12} ${-h * .25} ${w * .24} 0 M${x + w * .08} ${y - h * .6} q${w * .12} ${-h * .1} ${w * .2} ${h * .3}`, null, 1.3, "#ffffff70"); }
  const viga = (x0, y0, x1, y1, w, k = HIERRO[1]) => limb([x0, y0, x1, y1], w, k, 2.4);
  function celosia(x0, y0, x1, y1, a, n) { // dos largueros con cruces, como una grúa de verdad
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L * a, ny = dx / L * a; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, s = i % 2 ? 1 : -1; viga(x0 + dx * u + nx * s, y0 + dy * u + ny * s, x0 + dx * v - nx * s, y0 + dy * v - ny * s, 1.9, HIERRO[2]); }
    viga(x0 + nx, y0 + ny, x1 + nx, y1 + ny, 4); viga(x0 - nx, y0 - ny, x1 - nx, y1 - ny, 4, HIERRO[0]);
  }
  const letrero = (x, y, w, t, k = "#2f6f9f", tam = 11) => { caja(x - w / 2, y - 9, w, 18, 5, vg(y - 9, y + 9, "#ffffff", "#f3e6c8"), 2); caja(x - w / 2 + 2.4, y - 6.6, w - 4.8, 13.2, 3, k, 0); letra(t, x, y + tam * .36, tam, "#ffffff", 0); };

  // Grupos del puerto: de pie, cada cosa en sus números; tumbado, el barco y la noria quedan a la derecha de la grúa y la lonja, al final
  const T = () => MB.C.tumbado, der = (f, dy = -112) => T() ? MB.en(544, dy, f) : f(), izq = (f, dy = -112, dx = 1570) => T() ? MB.en(dx, dy, f) : f();
  let GX = -96, GY = 354, ARM = 126, LA = 1, CY = 442, AY = 426; // pie y brazo de la grúa, hacia qué lado mira, altura del carrito y del aro
  const mide = () => { [GX, GY, ARM, LA, CY, AY] = T() ? [880, 226, 100, -1, 234, 272] : [-96, 354, 126, 1, 442, 426]; };
  MB.alasFijas = n => {
    mide(); // ---- En el agua, a la izquierda: escollera con faro y puerto de barcas
    izq(() => { roca(-276, 178, 86); pieza("faro", -276, 170, 54, 0);
    tablas(-190, 178, 34, T() ? 88 : 140, false, 1); tablas(-246, 150, 128, 34, true, 1); soga(T() ? [[-188, 206], [-188, 250]] : [[-188, 206], [-188, 250], [-188, 296]]); pieza("farola", -240, 176, 24); pieza("salvavidas", -128, 178, 17); pieza("soga", -206, 176, 24); }, -60);
    // ---- A la derecha: pasarela larga y plaza de la noria sobre el mar
    der(() => { tablas(622, 196, 40, T() ? 90 : 122, false, 1); tablas(586, 172, 136, 46, true, 1); soga(T() ? [[624, 236], [624, 272]] : [[624, 236], [624, 272], [624, 304]]); pieza("farola", 596, 214, 24); pieza("maceta", 712, 214, 22);
    pieza("marisqueria", 654, 214, 66, 0); letrero(654.5, 174, 26, "BAR", "#c8434a", 7.6); }, -80);
    if (T()) { pieza("bote", 1512, 374, 96, .3); pieza("terraza", 916, 374, 92, .3); } else { pieza("bote", -14, 674, 96, .3); pieza("terraza", 412, 690, 92, .3); } // en la arena
    // ---- Sobre las tablas: raíles, zona de carga y pinturas
    const r0 = T() ? 748 : GX + 8, r1 = T() ? GX - 8 : 36; c.globalAlpha = .55; for (let x = r0 + 6; x < r1 - 2; x += 13) caja(x, CY - 2, 6, 20, 1, "#4a2c12", 0); c.globalAlpha = 1; for (const y of [CY + 2, CY + 14]) { limb([r0, y, r1, y], 2.6, "#5c6672"); limb([r0, y - .9, r1, y - .9], .9, "#dfe7ee"); }
    c.save(); c.globalAlpha = .85; c.setLineDash([14, 9]); c.lineWidth = 4; c.strokeStyle = "#ffd34d"; der(() => { c.beginPath(); c.roundRect(454, 374, 124, T() ? 76 : 80, 10); c.stroke(); }, -164); c.beginPath(); if (T()) c.roundRect(POS.grua.x - 36, 254, 72, 36, 10); else c.roundRect(GX - 42, 372, 84, 62, 10); c.stroke(); c.restore();
    c.save(); c.globalAlpha = .8; c.translate(...(T() ? [1282, 262] : [484, 506])); if (T()) c.scale(.8, .8); for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); shape("M0 0 L6 -9 L0 -34 Z", i % 2 ? "#2f6f9f" : "#c8434a", 1); shape("M0 0 L-6 -9 L0 -34 Z", "#fff6df", 1); } el(0, 0, 6, 6, "#ffd34d", 0, 1.4); c.restore(); // rosa de los vientos
    // ---- Barandillas y norays
    const post = x => { softShadow(x + 5, 322, 11, 4, .35); caja(x - 5, 294, 10, 28, 3, hg(x - 5, x + 5, "#fff6df", "#c9a368"), 1.7); caja(x - 6.4, 291, 12.8, 6, 2.5, "#ffd34d", 1.6); };
    const baranda = PO => { for (const [w, k] of [[6, INK], [3.4, "#ffe39a"]]) { c.lineWidth = w; c.lineCap = "round"; c.strokeStyle = k; c.beginPath(); PO.slice(1).forEach((x, i) => { c.moveTo(PO[i], 301); c.quadraticCurveTo((PO[i] + x) / 2, 316, x, 301); }); c.stroke(); } PO.forEach(post); }; izq(() => [[-300, -256, -204], [-142, -64, -18]].forEach(baranda)); der(() => [[394, 430], [680, 702]].forEach(baranda));
    der(() => { for (const x of [452, 588]) { softShadow(x + 3, 330, 11, 4, .4); caja(x - 5, 312, 10, 17, 3, hg(x - 5, x + 5, "#6b7682", "#2c343d"), 1.6); caja(x - 9, 308, 18, 7, 3.5, "#8b97a4", 1.6); } });
    // ---- Edificios y farolas al fondo del muelle
    izq(() => { softShadow(-252, 350, 62, 11, .45); pieza("marisqueria", -252, 354, 104, 0); letrero(-251.5, 291, 40, "LONJA", "#1f7f78", 9.4);
    pieza("farola", -160, 346, 32); pieza("farola", -30, 346, 32); }); der(() => { pieza("farola", 424, 346, 32); pieza("farola", 608, 346, 32); });
    // ---- La grúa: torre, brazo, contrapeso y cabina
    softShadow(GX + 6, GY - 4, 40, 10, .5); caja(GX - 26, GY - 16, 52, 18, 4, vg(GY - 16, GY + 2, "#8b97a4", "#4a545f"), 2); celosia(GX, GY - 16, GX, ARM + 6, 9, T() ? 5 : 11); celosia(GX - 46 * LA, ARM, GX + 74 * LA, ARM, 5.5, 10); viga(GX, ARM - 26, GX, ARM, 5); viga(GX, ARM - 26, GX - 44 * LA, ARM - 3, 1.8, HIERRO[2]); viga(GX, ARM - 26, GX + 70 * LA, ARM - 3, 1.8, HIERRO[2]); caja(LA > 0 ? GX - 52 : GX + 30, ARM - 4, 22, 22, 3, vg(ARM - 4, ARM + 18, "#8b97a4", "#4a545f"), 1.9); caja(GX - 13, ARM + 9, 26, 24, 4, vg(ARM + 9, ARM + 33, "#ff7a5a", "#c22f22"), 2); caja(GX - 8, ARM + 13, 16, 11, 2, vg(ARM + 13, ARM + 24, "#dff6ff", "#6fb4cf"), 1.4);
    letrero(GX, GY - 7, 44, "GRÚA", "#c8434a", 11); der(() => letrero(516, 327, 92, "ATRACADERO", "#2f6f9f", 11.5));
  };

  // ---- En el mar, detrás del muelle: barcas amarradas, el barco grande y las aguas de la grúa
  MB.alasMar = t => {
    mide(); if (T()) { if (seVe(1500)) flota("velero", 1502, 190, 58, t, .4); if (seVe(1390, 110)) { flota("bote", 1340, 188, 50, t, 2); flota("bote", 1446, 186, 42, t, 4.4); } } else { if (seVe(-215)) flota("velero", -220, 252, 58, t, .4); if (seVe(-130)) { flota("bote", -126, 292, 50, t, 2); flota("bote", -132, 226, 42, t, 4.4); } }
    const b = p.barco; der(() => { if (b && b.est !== "fuera" && MB.conPuerto()) nave(b, t);
    else if (!MB.conPuerto() && seVe(516)) flota("pesquero", 516, 300, 170, t, 1); }); // en los demás modos, un barco descansa en el puerto
    if (seVe(G.gancho.x)) { c.globalAlpha = .4; c.lineWidth = 1.6; c.strokeStyle = "#f2fdff"; for (let i = 0; i < 2; i++) { const q = (t * .35 + i * .5) % 1; c.globalAlpha = (1 - q) * .5; c.beginPath(); c.ellipse(G.gancho.x, G.gancho.y + 4, 10 + q * 22, 4 + q * 8, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
  };
  const COLOR = ["#2f6f9f", "#c8434a", "#1f7f78", "#8a5cc2"];
  function nave(b, t) { // viene de lejos, crece al acercarse, atraca y se va
    const k = b.est === "llega" ? tramo(b.t, 0, G.entra) : b.est === "zarpa" ? 1 - tramo(b.t, .3, G.entra) : 1, x = 470 + 46 * k + (b.est === "zarpa" ? (1 - k) * 30 : 0), y = T() ? 192 + 108 * k : 104 + 196 * k, w = 34 + 148 * k; if (!seVe(x, 140)) return;
    if (k < 1) { c.strokeStyle = "#f2fdff"; for (let i = 0; i < 5; i++) { c.globalAlpha = .5 - i * .09; c.lineWidth = (3.4 - i * .5) * (.4 + k); c.beginPath(); c.ellipse(x, y - 1, w * (.56 + i * .11), w * (.08 + i * .03), 0, .1, Math.PI - .1); c.stroke(); } c.globalAlpha = 1; }
    c.save(); if (b.tipo % 2) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); } flota(b.tipo % 3 === 2 ? "velero" : "pesquero", x, y, b.tipo % 3 === 2 ? w * .82 : w, t, b.tipo); c.restore();
    if (!p.suave) for (let i = 0; i < 5; i++) { const q = (t * .5 + i / 5) % 1; if (b.tipo % 3 === 2) break; c.globalAlpha = (1 - q) * .4; el(x + (b.tipo % 2 ? 1 : -1) * w * .07 + q * 16 * k, y - w * (.7 + q * .3), w * (.03 + q * .06), w * (.025 + q * .05), "#ffffff", 0, 0); } c.globalAlpha = 1; // humo
    if (b.est === "puerto") for (const s of [-1, 1]) { c.lineWidth = 2.2; c.strokeStyle = "#f1dcab"; c.beginPath(); c.moveTo(x + s * w * .4, y - 26); c.quadraticCurveTo(x + s * w * .42, y + 8, s < 0 ? 452 : 588, 312); c.stroke(); }
  }

  // ---- Por encima de la capa fija
  function noria(t) {
    const { x, y, r, pie } = NORIA; if (!seVe(x, 90)) return; softShadow(x + 6, pie + 2, 66, 13, .45); for (const s of [-1, 1]) viga(x - 5, y, x + s * 38 - 5, pie - 6, 5.4, "#a8331f"); const g = p.suave ? .3 : t * .16, N = 10, noche = NOCHE();
    c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.lineWidth = 3.6; c.strokeStyle = "#fffaf0"; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = "#e8502c"; c.beginPath(); c.arc(x, y, r * .62, 0, TAU); c.stroke();
    for (let i = 0; i < N; i++) { const a = g + i / N * TAU, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; c.lineWidth = 1.9; c.strokeStyle = "#fff3cf"; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); }
    for (let i = 0; i < N * 3; i++) { const a = g + i / (N * 3) * TAU, on = (i + Math.floor(t * 3)) % 3 === 0; c.globalAlpha = on ? 1 : .55; el(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.8, 1.8, on ? "#fff6b8" : "#ffc34d", 0, 0); } c.globalAlpha = 1;
    for (let i = 0; i < N; i++) { const a = g + i / N * TAU, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, k = ["#38c0c9", "#ffd34d", "#e8502c", "#8f74ea", "#1f9d59"][i % 5]; shape(`M${(X - 7).toFixed(1)} ${(Y + 5).toFixed(1)} h14 l-2 8.500 h-10 z`, k, 1.4); shape(`M${(X - 8).toFixed(1)} ${(Y + 1.5).toFixed(1)} Q${X.toFixed(1)} ${(Y - 6).toFixed(1)} ${(X + 8).toFixed(1)} ${(Y + 1.5).toFixed(1)} Z`, "#fffaf0", 1.2); }
    for (const s of [-1, 1]) viga(x, y, x + s * 40, pie - 5, 6.4, "#e8502c"); caja(x - 52, pie - 9, 104, 13, 4, vg(pie - 9, pie + 4, "#fffaf0", "#d9c9a4"), 2); letrero(x, pie - 1, 50, "NORIA", "#8a5cc2", 9.6); el(x, y, 9, 9, vg(y - 9, y + 9, "#fff3a8", "#e8a01c"), 0, 2); c.globalCompositeOperation = "lighter"; halo(x, y, r * 1.35, .08 + noche * .34); c.globalCompositeOperation = "source-over";
  }
  const NOCHE = () => Math.max(p.clima === "noche" ? .8 : 0, 1 - Math.min(1, Math.max(0, p.tiempo) / 45));
  function caja_pez(x, y, s = 1) { const g = p.grua; softShadow(x + 2, y + 9 * s, 18 * s, 4, .3); caja(x - 16 * s, y - 9 * s, 32 * s, 18 * s, 3, vg(y - 9 * s, y + 9 * s, "#d9a35b", "#97642c"), 1.7); for (let i = -1; i < 2; i++) MB.pez(x + i * 9 * s, y - 10 * s, .52 * s, g.especie, i % 2 ? -1 : 1, i, -.5 + i * .4); caja(x - 16 * s, y - 5 * s, 32 * s, 14 * s, 3, vg(y - 5 * s, y + 9 * s, "#e6b56e", "#a56f33"), 1.7); limb([x - 14 * s, y + 2 * s, x + 14 * s, y + 2 * s], 1, "#7a4b1f"); }
  function gancho(t) {
    if (!seVe(GX, 150)) return; const g = p.grua || { est: "lista", t: 0 }, q = G.gancho, alto = ARM + 34, bal = p.suave ? 0 : Math.sin(t * 1.7) * 2; let X = q.x, Y = alto + bal, lleva = false;
    if (g.est === "baja") Y = alto + (q.y - alto) * tramo(g.t, 0, .9); else if (g.est === "sube") { Y = q.y + (alto - q.y) * tramo(g.t, .1, 1); lleva = true; } else if (g.est === "gira") { const k = tramo(g.t, 0, .45), z = tramo(g.t, .35, .8); X = q.x + (GX + 34 * LA - q.x) * k; Y = alto + (CY - 6 - alto) * z; lleva = true; } else if (g.est === "carro") { X = GX + 34 * LA + (q.x - GX - 34 * LA) * tramo(g.t, .2, 1); Y = CY - 6 + (alto - CY + 6) * tramo(g.t, 0, .6); }
    caja(X - 9, ARM - 8, 18, 9, 3, "#4a545f", 1.7); for (const s of [-3, 3]) { c.lineWidth = 1.5; c.strokeStyle = "#2c343d"; c.beginPath(); c.moveTo(X + s, ARM); c.lineTo(X + s * .6, Y - 8); c.stroke(); } caja(X - 6, Y - 12, 12, 9, 3, HIERRO[1], 1.7); shape(`M${X.toFixed(1)} ${(Y - 4).toFixed(1)} v5 q0 6 -5 5 q-4 -1 -3 -5`, null, 2.8, "#4a545f");
    if (lleva) { caja_pez(X, Y + 15); if (g.est === "sube") for (let i = 0; i < 7; i++) { const u = (t * 2 + i * .31) % 1; c.globalAlpha = 1 - u; el(X - 14 + i * 4.6, Y + 26 + u * 26, 1.4, 2.6, "#d9f6ff", 0, 0); } c.globalAlpha = 1; }
  }
  function carro(t) { // lleva la caja hasta la mesa y vuelve vacío
    const g = p.grua; if (!g || !seVe((GX + 34 * LA + (T() ? 758 : 26)) / 2, 100)) return; const a = GX + 34 * LA, z = T() ? 758 : 26, k = g.est === "carro" ? tramo(g.t, 0, 1.1) : g.est === "pausa" ? 1 - tramo(g.t, .3, 2.4) : 0, x = a + (z - a) * k, y = CY; if (g.est === "carro") caja_pez(x, y - 11, .95); softShadow(x + 2, y + 13, 22, 5, .4); caja(x - 19, y - 4, 38, 11, 3, vg(y - 4, y + 7, "#ff7a5a", "#b8321f"), 1.8); for (const s of [-11, 11]) { el(x + s, y + 9, 5, 5, "#3a434d", 0, 1.6); el(x + s, y + 9, 1.8, 1.8, "#cfd8e0", 0, 0); }
  }
  MB.alasVivas = t => {
    mide(); const n = NOCHE(); gancho(t); carro(t); c.globalCompositeOperation = "lighter"; const a = .2 + n * .6;
    const grandes = L => { for (const [x, y] of L) if (seVe(x)) for (const s of [-1, 1]) halo(x + s * 10.6, y - 50, 17, a); }, chicas = ([x, y]) => { if (seVe(x)) for (const s of [-1, 1]) halo(x + s * 8, y - 37, 13, a); }; izq(() => grandes([[-160, 346], [-30, 346]])); der(() => grandes([[424, 346], [608, 346]])); izq(() => { chicas([-240, 176]); if (seVe(-276)) halo(-276, 82, 30, .4 + n * .5); }, -60); der(() => chicas([596, 214]), -80); c.globalCompositeOperation = "lighter"; if (seVe(GX)) halo(GX, ARM - 28, 9, .4 + .4 * Math.sin(t * 3)); c.globalCompositeOperation = "source-over";
    izq(() => { if (seVe(-95, 100)) banderas([-160, 282], [-30, 282], 16, t); }); der(() => { if (seVe(516, 130)) banderas([424, 282], [608, 282], 20, t); if (seVe(680, 90)) banderas([608, 282], [702, 292], 12, t); }); izq(() => { if (seVe(-276, 90)) banderas([-276, 66], [-240, 122], 8, t); }, -60);
    anillo(t);
  };
  function anillo(t) { // la grúa: cuánto le falta para estar lista o para bajar
    const RX = POS.grua.x; if (!MB.conPuerto() || !seVe(RX)) return; const g = p.grua, y = T() ? AY - 46 : 384, L = g.est === "lista", k = L ? g.carga / G.mantener : g.est === "pausa" ? g.t / G.descansa : 1; c.lineWidth = 7; c.strokeStyle = "#14233a88"; c.beginPath(); c.ellipse(RX, AY, 36, 13, 0, 0, TAU); c.stroke(); c.lineWidth = 4.4; c.strokeStyle = L ? "#5dff9b" : "#ffd34d"; c.globalAlpha = L && !g.carga ? .55 + .45 * Math.sin(t * 5) : 1; c.beginPath(); c.ellipse(RX, AY, 36, 13, 0, -Math.PI / 2, -Math.PI / 2 + TAU * (L && !g.carga ? 1 : Math.min(1, k))); c.stroke(); c.globalAlpha = 1;
    if (g.est === "pausa") { caja(RX - 24, y - 12, 48, 17, 8, "#fff8e6", 1.7); letra(`${Math.ceil(G.descansa - g.t)} s`, RX, y + 1, 12, INK, 0); }
  }

  // ---- Lo que se tapa con el pescador según su altura: mesas, cajas y vecinos paseando
  const TRASTOS = [["barril", -160, 478, 34], ["soga", -292, 500, 40], ["terraza", -268, 592, 66], ["terraza", -176, 588, 66], ["maceta", -226, 594, 34], ["maceta", -112, 586, 34], ["barril", -44, 586, 34], ["maceta", 700, 366, 34], ["terraza", 456, 592, 64], ["terraza", 558, 592, 66], ["terraza", 660, 590, 66], ["maceta", 508, 594, 34], ["maceta", 610, 594, 34], ["salvavidas", 416, 588, 20], ["bote", -300, 540, 1]];
  const VECINOS = [[1, -300, -140, 512, 17, 0], [4, -250, -60, 536, 12, 9], [3, 420, 690, 498, 16, 4], [0, 470, 640, 540, 11, 15], [5, 440, 700, 552, 14, 22]];
  // Las mismas cosas con el puerto tumbado: las terrazas bajan a la arena y los contenedores se ponen al lado de la lonja
  const TRASTOS_T = [["barril", 1380, 288, 34], ["soga", 1266, 288, 40], ["terraza", 1302, 376, 66], ["terraza", 1394, 374, 66], ["maceta", 1348, 378, 34], ["maceta", 1440, 376, 34], ["barril", 966, 288, 34], ["maceta", 1250, 250, 34], ["terraza", 1000, 376, 64], ["terraza", 1102, 376, 66], ["terraza", 1204, 374, 66], ["maceta", 1052, 378, 34], ["maceta", 1154, 378, 34], ["salvavidas", 936, 288, 20], ["bote", 1270, 540, 1]];
  const VECINOS_T = [[1, 1270, 1430, 222, 17, 0], [4, 1320, 1510, 352, 12, 9], [3, 964, 1234, 242, 16, 4], [0, 1014, 1184, 352, 11, 15], [5, 984, 1244, 358, 14, 22]];
  // Contenedores de colores, apilados junto a la grúa
  function contenedor(x, y, w, h, a, b, d) { caja(x, y - h, w, h, 2.5, vg(y - h, y, a, b), 2); for (let i = 1; i < 9; i++) limb([x + w * i / 9, y - h + 5, x + w * i / 9, y - 5], 1.5, d); limb([x + 3, y - h + 2.6, x + w - 3, y - h + 2.6], 1.6, "#ffffff80"); limb([x + 3, y - 2.4, x + w - 3, y - 2.4], 1.6, d); }
  function pila() { softShadow(-226, 480, 78, 12, .5); contenedor(-300, 480, 74, 30, "#ff7a5a", "#c23a26", "#9c2a1a"); contenedor(-224, 480, 74, 30, "#58c4cf", "#24808d", "#19626d"); contenedor(-284, 450, 74, 30, "#ffd35c", "#d99a1e", "#a87310"); contenedor(-208, 450, 50, 30, "#7fb0ea", "#3a6cb0", "#284f86"); contenedor(-270, 420, 58, 28, "#8fd08a", "#3f8d4a", "#2c6a35"); letra("MUELLE BRAVO", -247, 439, 7.6, "#ffffff", 2); }
  MB.alasCosas = (cosas, t) => {
    if (T()) { cosas.push([288, () => der(() => noria(t), -190)]); if (seVe(1470, 90)) cosas.push([290, () => izq(pila, -190, 1698)]); } else { cosas.push([NORIA.pie, () => noria(t)]); if (seVe(-230, 90)) cosas.push([480, pila]); }
    for (const [n, x, y, w] of T() ? TRASTOS_T : TRASTOS) if (w > 1 && seVe(x, 50)) cosas.push([y, () => pieza(n, x, y, w)]);
    for (const [k, a, b, y, v, f] of T() ? VECINOS_T : VECINOS) { // van y vienen, y se paran un momento en cada punta
      const L = b - a, T = L / v + 3, q = ((p.suave ? 0 : t) + f) % (T * 2), ida = q < T, u = Math.min(1, (ida ? q : q - T) * v / L), x = ida ? a + L * u : b - L * u, anda = u < 1 && !p.suave; if (!seVe(x, 40)) continue; const n = A.mar("cliente" + k); if (!A.hay(n)) continue;
      cosas.push([y + 34, () => { softShadow(x + 2, y + 33, 15, 5, .4); c.save(); c.translate(x, y + 34 - (anda ? Math.abs(Math.sin(t * 6 + f)) * 2.4 : 0)); c.rotate(anda ? Math.sin(t * 6 + f) * .035 : 0); c.scale(ida ? 1 : -1, 1); A.pon(n, 0, 0, 40, .5, 1); c.restore(); }]); }
  };

  // ---- Pedido del barco: peces, cuántos faltan y el tiempo que espera
  const reloj = (x, y, r, k) => { el(x, y, r, r, "#fff8e6", 0, 1.8); c.fillStyle = k < .3 ? "#e5432d" : k < .6 ? "#ff9a2e" : "#1f9d59"; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 2.4, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, k)); c.fill(); };
  MB.pedidoBarco = t => {
    const b = p.barco, BX = POS.barco.x; if (!MB.conPuerto() || !seVe(BX, 90)) return; for (const q of p.lanzadas) { const x = q.x + (BX - q.x) * q.t, y = q.y + ((T() ? 150 : 262) - q.y) * q.t - Math.sin(q.t * Math.PI) * 46; B.racion(x, y, .9, q.i); }
    if (b.est !== "puerto") return; const L = b.pide.map((n, i) => [i, n]).filter(q => q[1]), w = 26 + L.length * 62, y0 = T() ? Math.max(88, V.y0 + (V.hud || 50) / V.esc + 24) : V.estrecho ? Math.max(126, V.y0 + (V.hud || 104) / V.esc + 26) : 126, x = T() ? BX : !V.estrecho ? 486 : y0 > 126 ? 462 : 516, y = y0 - b.bote * 3, urge = b.queda < 9 && !p.suave ? Math.sin(t * 16) * 1.6 : 0; c.save(); c.translate(urge, 0); caja(x - w / 2, y - 19, w, 40, 13, "#fffdf6", 2.4); shape(`M${x - 9} ${Math.round(y) + 20} h18 l-9 12 z`, "#fffdf6", 2.2); c.fillStyle = "#fffdf6"; c.fillRect(x - 8, y + 16, 16, 5); reloj(x - w / 2 + 2, y - 15, 11, b.queda / b.max);
    L.forEach(([i, n], k) => { const X = x - w / 2 + 42 + k * 62, f = n - b.dio[i]; MB.pez(X - 9, y - 2, .82, i, 1, t); if (f > 0) letra(f, X + 23, y + 7, 21, MB.hay(i) >= f ? "#17693f" : "#c2380f", 0); else shape(`M${X + 15} ${Math.round(y)} l6 6 l10 -12`, null, 4.4, "#1f9d59"); caja(X - 24, y + 11, 54, 5, 2.5, "#d9d0ba", 0); if (b.dio[i]) caja(X - 24, y + 11, 54 * b.dio[i] / n, 5, 2.5, "#1f9d59", 0); }); c.restore();
  };

  MB.iconoGrua = k => { c.save(); c.scale(k, k); viga(-6, 11, -6, -11, 3.4); viga(-11, -10, 11, -10, 3.4); c.lineWidth = 1.5; c.strokeStyle = INK; c.beginPath(); c.moveTo(8, -9); c.lineTo(8, 1); c.stroke(); caja(4, 1, 9, 7, 1.5, "#d9a35b", 1.2); c.restore(); };
  // ---- Flechas en los bordes (cuando no cabe todo el puerto): se tocan y el pescador va solo
  MB.flechas = [];
  MB.pintaFlechas = t => {
    MB.flechas = []; if (!V.gran || !V.estrecho || p.modo !== "juega" || p.vuelo > 0 || !MB.conPuerto()) return; const par = MB.parada().clave, b = p.barco, g = p.grua, C = V.cam;
    const una = (lado, k, dib, txt, urge, n = 0) => { const x = T() ? (lado < 0 ? V.izq + 27 : V.der - 27 - n * 54) : lado < 0 ? V.x0 + 27 : V.x1 - 27, y = T() ? (lado < 0 ? 250 : 350) : 512, w = 47, h = 58, aqui = par === k, q = 1 + (aqui || urge ? Math.sin(t * 8) * .05 : 0); c.save(); c.translate(x, y); c.scale(q, q); caja(-w / 2, -h / 2 + 3, w, h, 14, "#1b2a4166", 0); caja(-w / 2, -h / 2, w, h, 14, aqui ? "#ffd34d" : urge ? "#ffd9cf" : "#fff8e6", 2.4); shape(lado < 0 ? "M-17 0 l7 -7 v14 z" : "M17 0 l-7 -7 v14 z", INK, 0); c.save(); c.translate(lado < 0 ? 5 : -5, -7); dib(); c.restore(); letra(txt, 0, 23, 10.4, INK, 0); c.restore(); MB.flechas.push({ x, y, w, h, k }); };
    const barco = () => { if (A.hay("pesquero")) A.pon(A.mar("pesquero"), 0, 0, 27); if (b.est === "puerto") reloj(12, -12, 6.6, b.queda / b.max); }, gru = () => MB.iconoGrua(1), casa = () => { if (A.hay("mesa")) A.pon("mesa", 0, 0, 28); };
    const dB = () => una(1, "barco", barco, b.est === "puerto" ? `${Math.ceil(b.queda)} s` : b.est === "llega" ? "LLEGA" : "BARCO", b.est === "puerto" && b.queda < 12), dG = n => una(T() ? 1 : -1, "grua", gru, g.est === "lista" ? "¡LISTA!" : g.est === "pausa" ? `${Math.ceil(G.descansa - g.t)} s` : "SUBE", false, n);
    if (T()) { if (V.x1 < POS.barco.x + 40) dB(); if (C < 60) dG(1); else una(-1, "mesa", casa, "MESA", false); }
    else if (Math.abs(C) < 60) { dB(); dG(0); }
    else una(C > 0 ? -1 : 1, "mesa", casa, "MESA", false);
  };
  // Mapa pequeño: en qué parte del puerto estás
  MB.mapita = () => {
    if (!V.gran || !V.estrecho || p.modo !== "juega" || p.vuelo > 0 || !MB.conPuerto()) return; const w = 132, x = T() ? V.izq + 3 : V.x0 + 10, y = Math.max(T() ? 60 : 78, V.y0 + (V.hud || 104) / V.esc + 12) + (p.jefe ? 44 : 0), e = w / (G.x1 - G.x0), X = q => x + (q - G.x0) * e; caja(x - 3, y - 3, w + 6, 25, 8, "#14233acc", 0); if (T()) { caja(x, y + 4, X(401) - x, 14, 2, "#2f9fb4", 0); caja(X(401), y + 4, X(789) - X(401), 14, 2, "#e2a263", 0); caja(X(789), y + 10, x + w - X(789), 8, 2, "#e2a263", 0); } else { caja(x, y + 10, w, 8, 2, "#e2a263", 0); caja(X(-190), y + 2, 4, 10, 1, "#c98d52", 0); caja(X(622), y + 2, 4, 10, 1, "#c98d52", 0); caja(X(352), y + 3, 4, 8, 1, "#c98d52", 0); } el(X(T() ? 1188 : 644), y + 8, 4, 4, "#e8502c", 0, 0); el(X(T() ? 1294 : -276), y + 5, 2, 3.4, "#ffffff", 0, 0); viga(X(GX), y + 11, X(GX), y + 1, 1.6);
    if (p.barco && p.barco.est !== "fuera" && MB.conPuerto()) el(X(POS.barco.x), y + 6, 5, 3, p.barco.queda < 9 && p.barco.est === "puerto" ? "#ff5a3c" : "#7fd8ff", 0, 0); caja(Math.max(x, X(V.x0)), y - 1, Math.min(x + w, X(V.x1)) - Math.max(x, X(V.x0)), 21, 4, null, 2, "#ffffff"); el(X(p.jug.x), y + 14, 3, 3, "#ffd34d", 0, 1);
  };
  // Presentación: la cámara recorre el puerto de punta a punta
  MB.VUELO_PUERTO = 4.6;
  MB.camaraVuelo = max => { const q = MB.VUELO_PUERTO - p.vuelo; if (T()) return q < 3.6 ? max * tramo(q, .5, 3.3) : max * (1 - tramo(q, 3.6, 4.5)); return q < 1.1 ? -max * tramo(q, 0, 1) : q < 3.6 ? -max + 2 * max * tramo(q, 1.1, 3.5) : max * (1 - tramo(q, 3.6, 4.5)); };
  MB.tituloVuelo = t => { if (!(p.vuelo > 0)) return; const q = MB.VUELO_PUERTO - p.vuelo, a = Math.min(1, q * 2, p.vuelo * 3), x = (V.x0 + V.x1) / 2, y = T() ? 348 : 610; c.globalAlpha = a; caja(x - 170, y - 34, 340, 74, 18, "#14233ad9", 0); letra("PUERTO GIGANTE", x, y, 34, "#ffd34d", 6); letra("Barcos, grúa y un tiburón más", x, y + 26, 16.5, "#ffffff", 3); c.globalAlpha = 1; };
})();

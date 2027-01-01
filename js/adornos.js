"use strict";
// Adornos del muelle: se compran con monedas del juego, solo cambian el aspecto y se pueden poner y quitar.
// La lista y los precios están en datos.js (MB.ADORNOS); la compra, en progreso.js. Aquí solo se dibujan.
(() => {
  const p = MB.p, B = MB.pincel, { el, shape, vg, rg, limb, caja, softShadow, INK, TAU } = B; let c = null; B.alCambiar.push(x => { c = x; });
  const pone = k => p.adornos[k] === 1;

  function delfin() {
    shape("M8 5 Q3 14 -5 17 Q-1 9 1 5 Z", "#3c6f9c", 1.4); shape("M34 3 Q28 0 23 -3 Q17 -11 4 -11 L-3 -19 Q-7 -15 -7 -9 Q-20 -6 -29 3 L-39 -3 Q-38 5 -33 8 Q-38 12 -37 18 L-27 9 Q-10 11 6 8 Q18 7 24 5 Q30 6 34 3 Z", vg(-14, 11, "#8fc4e6", "#5b95c2", "#3c6f9c"), 1.7);
    shape("M24 4.4 Q8 9.4 -14 8.6 Q4 2.4 24 4.4 Z", "#eef7fc", 0); shape("M-1 -8 Q8 -9 16 -6", null, 1.6, "#ffffff88"); el(18.5, -2.4, 1.6, 1.7, INK, 0, 0); el(19, -2.9, .5, .5, "#fff", 0, 0); shape("M31 3 Q25 3.4 22 1.8", null, 1, "#2a4d6e");
  }
  const salpica = (x, y, q) => { if (q <= 0 || q >= 1) return; c.globalAlpha = 1 - q; c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 8 + q * 22, 2.5 + q * 6, 0, 0, TAU); c.stroke(); for (let i = 0; i < 7; i++) { const a = -Math.PI * (.15 + i * .117); el(x + Math.cos(a) * q * 26, y + Math.sin(a) * Math.sin(q * Math.PI) * 24, 2.2, 2.2, "#ffffff", 0, 0); } c.globalAlpha = 1; };
  function delfines(t) { // saltan juntos cada nueve segundos, cada vez en un sitio
    for (let i = 0; i < 2; i++) { const s = p.suave ? 5 : t + 5 - i * .34, v = Math.floor(s / 9), q = s % 9 / 1.7, D = v % 2 ? -1 : 1, x0 = (D > 0 ? 70 : 300) + v * 37 % 60 * D, y = 196 + v * 53 % 48 - i * 12, X = q => x0 + D * (q * 104 + i * 18); if (q < 1) { const h = Math.sin(q * Math.PI); c.save(); c.beginPath(); c.rect(x0 - 200, y - 130, 400, 133); c.clip(); c.translate(X(q), y + 12 - h * 58); c.scale(D * .92, .92); c.rotate((q - .5) * 1.9); delfin(); c.restore(); } salpica(X(.06), y, q * 1.7 - .05); salpica(X(.94), y, q * 1.7 - 1.6); }
  }
  function ballena(t) {
    const x = 118 + Math.sin(t * .07) * 34, y = 134, b = p.suave ? 0 : Math.sin(t * .8) * 2.4, s = t % 7 / 1.6; el(x, y + 1, 54, 6, "#06303f44", 0, 0); c.save(); c.beginPath(); c.rect(x - 90, y - 70, 180, 71); c.clip(); c.translate(x, y + b);
    const alza = Math.max(0, Math.sin(t * .45 + 2)); c.save(); c.translate(-50, 6 - alza * 17); c.rotate(-.25); shape("M-4 16 Q-2 4 -5 -2 Q-16 -5 -21 -14 Q-10 -15 -3 -8 Q2 -17 13 -18 Q10 -6 2 -2 Q3 8 8 16 Z", vg(-18, 14, "#5d86ab", "#2c4d6e"), 1.7); c.restore();
    shape("M-46 14 Q-38 -13 -4 -15 Q30 -16 44 0 Q48 6 46 14 Z", vg(-16, 12, "#6d97bb", "#3e6689", "#2c4d6e"), 1.9); shape("M20 9 Q32 7 46 8 V14 H18 Z", "#dbe8f0", 1.2); shape("M-30 -4 Q-14 -11 6 -11", null, 2, "#ffffff55"); shape("M-14 -13 L-9 -20 L-3 -14 Z", "#3e6689", 1.5); el(29, 1, 1.9, 1.9, INK, 0, 0); el(29.6, .4, .6, .6, "#fff", 0, 0);
    if (s < 1 && !p.suave) { c.globalAlpha = Math.sin(s * Math.PI) * .9; for (const d of [-1, 1]) shape(`M12 -14 Q${12 + d * 2} ${-14 - 26 * s} ${12 + d * 13} ${-22 - 20 * s}`, null, 3.4, "#ffffff"); el(12, -34 * s - 10, 5, 4, "#ffffffcc", 0, 0); c.globalAlpha = 1; } c.restore();
    c.strokeStyle = "#ffffff99"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y + 1, 52 + b, 4, 0, .1, Math.PI - .1); c.stroke();
  }
  function arcoiris(X = 176, Y = 300, R = 206, w = 6.2, fijo) { if (p.clima === "noche" && !fijo) return; c.save(); c.lineWidth = w + .2; ["#ff5a4e", "#ff9f3f", "#ffe05a", "#5fd07a", "#4fb5ea", "#8a78e0"].forEach((k, i) => { c.globalAlpha = fijo ? .95 : p.clima === "lluvia" ? .62 : .46; c.strokeStyle = k; c.beginPath(); c.arc(X, Y, R - i * w, Math.PI * 1.06, Math.PI * 1.94); c.stroke(); }); c.restore(); }
  function castillo(x, y, t) {
    softShadow(x + 3, y + 1, 32, 8, .4); const A = vg(-44, 0, "#ffe9b4", "#eec27a", "#cf9a52"), torre = (a, w, h) => { c.save(); c.translate(x, y); caja(a - w / 2, -h, w, h, 2, A, 1.7); for (let i = 0; i < 3; i++) caja(a - w / 2 - 1 + i * (w - 3.4) / 2, -h - 5, 5.4, 6, 1.2, "#ffe2a4", 1.4); shape(`M${a - 2} ${-h + 14} v-5 q2 -3 4 0 v5 Z`, "#7c5226", .8); c.restore(); };
    torre(-19, 14, 26); torre(19, 14, 26); torre(0, 17, 40); c.save(); c.translate(x, y); caja(-26, -16, 52, 17, 3, A, 1.8); shape("M-6 1 v-8 q6 -8 12 0 v8 Z", "#7c5226", 1.3); el(-16, -6, 3, 2.6, "#ff9aa2", 0, 1); el(16, -6, 3, 2.6, "#fffaf0", 0, 1); limb([0, -44, 0, -62], 1.8, "#a06a34"); const o = p.suave ? 0 : Math.sin(t * 5) * 2; shape(`M1 -62 Q8 ${-64 + o} 17 ${-58 + o} Q9 ${-54 + o} 1 -52 Z`, "#e5432d", 1.4); c.restore();
  }
  MB.adornosLejos = t => { if (pone("arcoiris")) arcoiris(); if (pone("ballena")) ballena(t); if (pone("delfines")) delfines(t); };
  MB.adornosPlaya = t => { if (!pone("castillo")) return; const V = MB.vista, C = MB.C.castillo; if (C) castillo(C.x, C.y, t); else if (V.y1 > 800) { c.save(); c.translate(38, Math.min(V.y1 - 8, 818)); c.scale(.92, .92); castillo(0, 0, t); c.restore(); } else castillo(348, 690, t); };
  MB.pinturaPuesta = () => Object.keys(p.adornos).find(k => p.adornos[k] === 1 && MB.ADORNOS[k].pinta) || "";
  // Tinta las tablas ya pintadas: les quita el color, las aclara y les da el nuevo sin tapar las vetas
  MB.tinta = (P, x, y, w, h) => { const capa = (op, k, a) => { c.globalCompositeOperation = op; c.globalAlpha = a; c.fillStyle = k; c.fillRect(x, y, w, h); }; capa("saturation", "#808080", 1); capa("screen", "#ffffff", P.luz); capa("multiply", P.color, 1); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; if (P.brillo) { capa("soft-light", "#ff9d1c", .55); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.fillStyle = B.hg(x, x + w, "#ffffff00", "#fff8c866", "#ffffff00", "#fff8c855", "#ffffff00"); c.fillRect(x, y, w, h); } };
  // Muestra para la tienda, en un hueco de 78 por 66 centrado en 0, 0
  MB.muestraAdorno = (k, t) => {
    const D = MB.ADORNOS[k], A = MB.arte; if (D.pinta) { if (A.lista) { c.drawImage(A.img.tablas, 0, 0, A.img.tablas.width * .6, A.img.tablas.width * .5, -39, -33, 78, 66); MB.tinta(D.pinta, -39, -33, 78, 66); } else caja(-39, -33, 78, 66, 0, D.pinta.color, 0); caja(-41, 22, 82, 14, 0, vg(22, 36, D.pinta.m[3], D.pinta.m[4]), 1.4); return; }
    caja(-39, -33, 78, 66, 0, k === "castillo" ? vg(-33, 33, "#ffeec4", "#e8bf7c") : vg(-33, 33, "#8fdcf0", "#2f95c4"), 0); c.save();
    if (k === "castillo") { c.translate(0, 28); c.scale(.86, .86); castillo(0, 0, t); } else if (k === "delfines") { c.translate(0, 4 + Math.sin(t * 2) * 5); c.rotate(-.25 + Math.sin(t * 2) * .12); c.scale(.86, .86); delfin(); } else if (k === "ballena") { c.scale(.7, .7); c.translate(-(118 + Math.sin(t * .07) * 34) + 4, -114); ballena(t); } else arcoiris(0, 24, 34, 3.4, true);
    c.restore();
  };
})();

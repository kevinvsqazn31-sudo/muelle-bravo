"use strict";
// Herramientas de dibujo. Todo se pinta en el lienzo activo (usar).
// Móviles de antes de 2022: no saben dibujar cajas redondeadas
if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) {
  r = Math.min(Array.isArray(r) ? r[0] : r, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
};
MB.LETRA = '"Lilita One", ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
MB.pincel = (() => {
  const TAU = Math.PI * 2, INK = "#1b2a41", formas = new Map(), alCambiar = []; let c = null;
  const usar = x => { c = x; alCambiar.forEach(f => f(x)); };
  const con = (x, f) => { const a = c; usar(x); f(x); usar(a); };
  const mezcla = (a, b, k) => { const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = n(a), B = n(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  // El borde no es negro: es el mismo color del objeto, más oscuro, como en la realidad
  const bordes = new Map();
  function contorno(f) { const k = typeof f === "string" ? f : f && f.tono; if (!k || k[0] !== "#" || k.length < 7) return INK; let r = bordes.get(k); if (!r) { const n = parseInt(k.slice(1, 7), 16), luz = ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; r = mezcla(k.slice(0, 7), "#17111d", .6 + luz * .2); if (bordes.size < 400) bordes.set(k, r); } return r; }
  function el(x, y, rx, ry, fill, rot = 0, line = 1.6) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = contorno(fill); c.lineWidth = line * .8; c.stroke(); } }
  function shape(d, fill, line = 1.6, borde) { let q = formas.get(d); if (!q) { q = new Path2D(d); if (formas.size < 700) formas.set(d, q); } if (fill) { c.fillStyle = fill; c.fill(q); } if (line) { c.lineJoin = "round"; c.strokeStyle = borde || (fill ? contorno(fill) : INK); c.lineWidth = fill ? line * .8 : line; c.stroke(q); } }
  function vg(y0, y1, ...cs) { const g = c.createLinearGradient(0, y0, 0, y1); g.tono = cs[cs.length - 1]; cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; }
  function hg(x0, x1, ...cs) { const g = c.createLinearGradient(x0, 0, x1, 0); g.tono = cs[0]; cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; }
  function rg(x, y, r, ...cs) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.tono = cs[cs.length - 1]; cs.forEach((k, i) => g.addColorStop(i / (cs.length - 1), k)); return g; }
  function limb(pts, w, color, borde = 2.2) { c.lineCap = "round"; c.lineJoin = "round"; for (const [lw, k] of w > 3 ? [[w + borde, contorno(color)], [w, color]] : [[w, color]]) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineWidth = lw; c.strokeStyle = k; c.stroke(); } }
  function caja(x, y, w, h, r, fill, line = 1.8, borde) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = borde || (fill ? contorno(fill) : INK); c.lineWidth = fill ? line * .85 : line; c.stroke(); } }
  let sombra = null;
  function softShadow(x, y, rx, ry, a = .28) { // la sombra se pinta una vez y se reutiliza
    if (!sombra) { sombra = document.createElement("canvas"); sombra.width = sombra.height = 64; const s = sombra.getContext("2d"), g = s.createRadialGradient(32, 32, 3, 32, 32, 32); g.addColorStop(0, "rgba(16,24,48,1)"); g.addColorStop(.6, "rgba(16,24,48,.55)"); g.addColorStop(1, "rgba(16,24,48,0)"); s.fillStyle = g; s.fillRect(0, 0, 64, 64); }
    const g = c.globalAlpha; c.globalAlpha = g * a; c.drawImage(sombra, x - rx * 1.18, y - ry * .94, rx * 2.12, ry * 2.1); c.globalAlpha = g;
  }
  function letra(t, x, y, tam, fill = "#fff", borde = 4, al = "center", tinta = INK) { c.font = `900 ${tam}px ${MB.LETRA}`; c.textAlign = al; c.lineJoin = "round"; if (borde) { c.lineWidth = borde; c.strokeStyle = tinta; c.strokeText(t, x, y); } c.fillStyle = fill; c.fillText(t, x, y); }
  // Hoja: un dibujo con mucho detalle se pinta una sola vez, grande, y luego se copia.
  // Se guardan copias a la mitad, a un cuarto... y se usa la del tamaño justo, para que en pequeño no haga ruido.
  const hojas = new Map();
  function hoja(clave, ox, oy, w, h, S, f) {
    let q = hojas.get(clave);
    if (!q) { const a = document.createElement("canvas"); a.width = Math.ceil(w * S); a.height = Math.ceil(h * S); const g = a.getContext("2d"); g.scale(S, S); g.translate(ox, oy); con(g, f); q = [a]; while (q[q.length - 1].width > w * 1.6) { const u = q[q.length - 1], b = document.createElement("canvas"); b.width = Math.max(1, Math.round(u.width / 2)); b.height = Math.max(1, Math.round(u.height / 2)); const k = b.getContext("2d"); k.imageSmoothingQuality = "high"; k.drawImage(u, 0, 0, b.width, b.height); q.push(b); } hojas.set(clave, q); }
    const m = c.getTransform(), real = w * Math.hypot(m.a, m.b); let n = 0; while (n + 1 < q.length && q[n + 1].width >= real * .92) n++; c.drawImage(q[n], -ox, -oy, w, h);
  }
  // Grano: puntos y rayitas muy suaves para que un material no parezca plástico
  function grano(n, x0, y0, w, h, r, claro, oscuro, tam = 1, largo = 1) { for (let i = 0; i < n; i++) { c.fillStyle = r() < .5 ? claro : oscuro; c.fillRect(x0 + r() * w, y0 + r() * h, tam * (.5 + r()) * largo, tam * (.5 + r())); } }
  const punteada = (d, k, w, a = [4.6, 3.2]) => { c.save(); c.setLineDash(a); c.lineCap = "round"; shape(d, null, w, k); c.restore(); };
  // Ración: rodaja de pescado en un platito
  function racion(x, y, s = 1, sp = -1) {
    if (MB.arte.hay("racion0")) { MB.arte.pon(MB.arte.mar("racion" + Math.max(0, sp)), x, y, 30 * s, .5, .56); return; }
    c.save(); c.translate(x, y); c.scale(s, s);
    hoja("racion" + sp, 16, 9, 32, 20, 7, () => {
      const K = sp >= 0 ? MB.ESPECIES[sp] : { color: "#f2734f", claro: "#ffc9b3" }, r = azar(40 + sp * 7), filete = mezcla(K.color, "#f3b9a2", .2);
      el(0, 1.8, 13.6, 6.5, sp >= 0 ? mezcla(K.color, "#2a2030", .12) : "#94a7b8", 0, 1); el(0, 0, 13.6, 6.4, hg(-14, 14, "#c9d3dc", "#ffffff", "#ffffff", "#dfe6ec"), 0, 1); el(0, .3, 10.8, 4.7, vg(-4, 5, "#c3cfd9", "#f3f7fa"), 0, 0);
      el(-.4, 1.5, 9, 2.6, "#22304444", 0, 0); const d = "M-8.4 .2 Q-6.6 -5 .6 -5.2 Q8 -4.8 8.8 -.8 Q8.4 2.8 0 2.9 Q-7.4 2.9 -8.4 .2Z"; shape(d, vg(-5, 3, mezcla(filete, "#ffffff", .32), filete, mezcla(filete, "#4a1420", .3)), .9);
      c.save(); c.clip(new Path2D(d)); for (let i = -7; i < 9; i += 2.3) shape(`M${i} -5.4 q2.2 3 ${-.6 + r()} 8.4`, null, .7, K.claro); grano(60, -8, -5, 16, 8, r, "#ffffff44", "#00000018", .5); shape("M-8.4 1.4 Q0 4.4 9 .8 L9 4 L-9 4 Z", mezcla(K.color, "#1d1a2c", .45), 0); c.restore();
      el(-1.6, -3.7, 4.4, .6, "#ffffffb0", -.06, 0);
      if (sp === 1) shape("M-5 -3.4 L-4 2 M0 -4.6 L.6 2.4 M4.6 -3.8 L4.8 1.6", null, 1.5, "#ffd93b"); if (sp === 2) el(-2, -1.2, 2.6, 1.8, "#3b2430", 0, 0); if (sp === 3) [[-4.4, -.8], [0, -2.6], [.6, 1], [4.6, -1]].forEach(q => el(q[0], q[1], 1.2, 1, "#124f9c", 0, 0));
      shape("M6 -5.8 q3 -2 5.4 .2 q-2.4 2 -5.4 -.2z", "#4f9a4a", .6); // hojita
    }); c.restore();
  }
  function pila(x, y, n, max = 12, paso = 5.4, lista = null, s = 1, vuelco = 0) { for (let i = 0; i < Math.min(n, max); i++) racion(x + Math.sin(i * 1.9) * .8 + vuelco * i * i * 1.1, y - i * paso, s, lista ? lista[i] : -1); }
  function azar(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  return { TAU, INK, usar, con, alCambiar, el, shape, vg, hg, rg, limb, caja, softShadow, letra, mezcla, contorno, hoja, grano, punteada, racion, pila, azar };
})();

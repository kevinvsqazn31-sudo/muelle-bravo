"use strict";
// El muelle que crece. Cada día ganado suma una obra (lista en datos.js, MB.OBRAS).
// "fijas" se pinta una vez dentro de la capa del muelle; "vivas" son barcas, luces y fuegos, que se mueven.
(() => {
  const { ORILLA } = MB, p = MB.p, B = MB.pincel, A = MB.arte, { el, shape, vg, hg, rg, limb, caja, softShadow, INK, TAU } = B;
  let c = null; B.alCambiar.push(x => { c = x; });
  const SITIOS = [[200, 300], [371, 250], [318, 250], [371, 190], [354, 170], [378, 100], [200, 74], [24, 262], [40, 205], [214, 80], [200, 170]]; // centro de cada obra, para el destello
  // Tablas sobre pilotes: sombra en el agua, patas mojadas, canto y tablas. "libre" = el borde de abajo da al agua
  function tablas(x, y, w, h, libre, n) {
    const T = A.lista && A.img.tablas; c.fillStyle = "#06303f"; for (let k = 0; k < 4; k++) { c.globalAlpha = .1; c.beginPath(); c.roundRect(x - 9 + k * 1.6, y + 12 + k, w + 6 - k * 3, h + (libre ? 18 : 2) - k * 4, 14); c.fill(); } c.globalAlpha = 1; // sombra blanda en el agua
    const pata = (a, b, l) => { caja(a - 4, b, 8, l, 2, hg(a - 4, a + 4, "#4d3017", "#8f5a2b", "#4d3017"), 1.5); c.fillStyle = vg(b + l - 9, b + l, "#0d3a4400", "#0d3a44cc"); c.fillRect(a - 3, b + l - 9, 6, 9); c.globalAlpha = .75; c.lineWidth = 1.5; c.strokeStyle = "#eafcff"; c.beginPath(); c.ellipse(a, b + l, 7.5, 2.6, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; };
    if (libre) for (let i = 0, m = Math.max(2, Math.round(w / 34)); i < m; i++) pata(x + 7 + i * (w - 14) / (m - 1), y + h, 20); else for (let b = y + 14; b < y + h - 20; b += 34) pata(x - 1, b, 22);
    if (libre) caja(x, y + h - 4, w, 11, 3, vg(y + h - 4, y + h + 7, "#9a6230", "#5d3716"), 1.8);
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 4); c.clip();
    if (T) { const q = T.width / 11, al = 11.4; for (let b = y, i = 0; b < y + h; b += al, i++) { c.save(); c.translate(x + w / 2, b + al / 2); c.rotate(Math.PI / 2); c.drawImage(T, (i * 5 % 11) * q + 6, 60 + i * 47 % 400, q - 12, (q - 12) * w / al, -al / 2, -w / 2, al, w); c.restore(); c.fillStyle = "#2a1405b0"; c.fillRect(x, b - .7, w, 1.5); c.fillStyle = "#fff1cf55"; c.fillRect(x, b + .9, w, 1); [x + 4, x + w - 4].forEach(a => el(a, b + al / 2, 1.2, 1.2, "#55504d", 0, .4)); } if (n < 1) { c.fillStyle = "#cbbba02e"; c.fillRect(x, y, w, h); } }
    else { c.fillStyle = "#d9a066"; c.fillRect(x, y, w, h); for (let b = y; b < y + h; b += 11.4) { c.fillStyle = "#2a1405b0"; c.fillRect(x, b, w, 1.3); } }
    c.fillStyle = hg(x, x + w, "#2a140533", "#fff1cf22", "#2a140522"); c.fillRect(x, y, w, h); c.restore(); caja(x, y, w, h, 4, null, 2);
  }
  function poste(x, y) { softShadow(x + 3, y + 1, 6, 2.4, .35); caja(x - 3.2, y - 15, 6.4, 16, 2, hg(x - 3, x + 3, "#b67a41", "#7c4b20"), 1.5); caja(x - 4.2, y - 17, 8.4, 4, 1.6, "#f1dcab", 1.3); }
  const soga = L => { c.lineCap = "round"; for (const [w, k] of [[4.4, INK], [2.4, "#f1dcab"]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); L.slice(1).forEach(([x, y], i) => { const [a, b] = L[i]; c.moveTo(a, b - 11); c.quadraticCurveTo((a + x) / 2, (b + y) / 2 - 3, x, y - 11); }); c.stroke(); } L.forEach(q => poste(...q)); };
  const pieza = (n, x, y, w, s = .42) => { n = A.mar(n); if (!A.hay(n)) return; if (s) softShadow(x + w * .05, y - 1, w * .5, w * .13, s); A.pon(n, x, y, w, .5, 1); };

  MB.obrasFijas = (n, nivel) => {
    if (n < 1) return; const alto = n >= 3 ? 140 : 206; MB.en(MB.C.obraD, 0, () => {
    if (n >= 5) { // roca y faro al fondo
      c.globalAlpha = .3; el(368, 153, 40, 9, "#06303f", 0, 0); c.globalAlpha = 1; shape("M340 150 Q340 136 354 134 Q364 126 380 130 Q398 128 404 142 L406 154 Q372 162 340 150 Z", vg(128, 158, "#b9b3a6", "#6f6b66"), 2); shape("M350 142 q8 -5 16 -1 M384 138 q8 -2 13 5 M360 150 q10 3 20 0", null, 1.2, "#ffffff66"); pieza("faro", 377, 143, 44, 0);
    }
    tablas(350, alto, 42, 318 - alto, false, nivel);
    if (n >= 4) { tablas(306, 164, 90, 42, true, nivel); pieza("marisqueria", 352, 199, 82); }
    soga(n >= 3 ? [[353, 222], [353, 258], [353, 294]] : [[353, 212], [353, 252], [353, 294]]);
    if (n >= 3) pieza("farola", 384, 268, 27); pieza("salvavidas", n >= 3 ? 383 : 382, n >= 3 ? 304 : 236, 17);
    }); MB.en(MB.C.obraI, 0, () => {
    if (n >= 7) { tablas(4, n >= 8 ? 236 : 222, 36, n >= 8 ? 82 : 96, false, nivel); soga([[38, n >= 8 ? 254 : 232], [38, 296]]); pieza("farola", 14, n >= 8 ? 288 : 250, 25); }
    if (n >= 8) { tablas(0, 186, 82, 50, true, nivel); pieza("terraza", 41, 232, 58); }
    }); if (n >= 10) MB.en(MB.C.obraD, 0, () => { caja(308, 140, 88, 17, 5, vg(140, 157, "#ffe58a", "#e0a01c"), 1.9); B.letra("GRAN PUERTO", 352, 152.4, 11.5, INK, 0); });
  };

  const halo = (x, y, r, a) => { c.globalAlpha = a; el(x, y, r, r, rg(x, y, r, "#fff2b8", "#ffcf5c66", "#ffb84000"), 0, 0); c.globalAlpha = 1; };
  const flota = (n, x, y, w, t, f = 0) => { n = A.mar(n); if (!A.hay(n)) return; const b = p.suave ? 0 : Math.sin(t * 1.2 + f), h = A.alto(n, w); c.globalAlpha = .32; el(x, y - 1, w * .52, w * .085, "#06303f", 0, 0); c.globalAlpha = 1; c.save(); c.translate(x, y + b * 1.3); c.rotate(b * .025); A.pon(n, 0, 0, w, .5, 1); c.restore(); c.globalAlpha = .7; c.lineWidth = Math.max(1, w / 44); c.strokeStyle = "#f2fdff"; for (let i = 0; i < 3; i++) { const q = w * (.5 - i * .04), d = i * 2.2; c.beginPath(); c.ellipse(x + b * 2, y - 1 + d, q, w * .06, 0, .25, Math.PI - .25); c.stroke(); c.globalAlpha *= .55; } c.globalAlpha = 1; };
  const banderas = (a, b, comba, t) => { const N = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 13)), f = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * comba]; c.lineWidth = 1.3; c.strokeStyle = INK; c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo(...f(i / 14)); c.stroke(); for (let i = 1; i < N; i++) { const [x, y] = f(i / N), s = p.suave ? 0 : Math.sin(t * 4 + i) * 1.4; shape(`M${(x - 4).toFixed(1)} ${y.toFixed(1)} h8 l${(-4 + s).toFixed(1)} 9 z`, ["#ff6f61", "#ffd34d", "#38c0c9", "#ffffff"][i % 4], 1); } };
  function fuegos(t) { // al final del día, en el gran puerto
    c.globalCompositeOperation = "lighter"; for (let i = 0; i < 4; i++) { const T = 2.6, q = ((t + i * .7) % T) / T, v = Math.floor((t + i * .7) / T) * 7 + i * 3, x = 90 + (v * 67) % 230, y = 78 + (v * 29) % 54; if (q < .22) { const k = q / .22; c.globalAlpha = .9; el(x, 170 - (170 - y) * k, 1.6, 5, "#fff3c4", 0, 0); continue; } const k = (q - .22) / .78, r = 46 * (1 - Math.pow(1 - k, 3)), col = ["#ff8a7a", "#ffe07a", "#8ff0ff", "#c9a6ff", "#a8ffb0"][v % 5]; for (let j = 0; j < 26; j++) { const a = j / 26 * TAU, z = j % 2 ? 1 : .62; c.globalCompositeOperation = j % 3 ? "source-over" : "lighter"; c.globalAlpha = (1 - k) * .95; el(x + Math.cos(a) * r * z, y + Math.sin(a) * r * z + k * k * 16, 2.2 * (1 - k * .6), 2.2 * (1 - k * .6), j % 5 ? col : "#ffffff", 0, 0); } }
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  }
  // Lo que va detrás del agua de pesca (barcos lejanos)
  MB.obrasLejos = (n, t) => { if (n >= 6) { const x = p.suave ? 120 : ((t * 5 + 100) % (MB.campo.x1 - MB.campo.x0 + 100)) + MB.campo.x0 - 50; c.save(); c.translate(x, 0); c.scale(-1, 1); flota("velero", 0, 84, 44, t, 1); c.restore(); } if (n >= 9) flota("pesquero", 236, 102, 88, t, 2); };
  // Lo que va por encima de la capa fija
  MB.obrasVivas = (n, t, noche) => { const a = .22 + noche * .6;
    MB.en(MB.C.obraD, 0, () => { if (n >= 2) { flota("bote", 322, 270, 52, t, 3); c.lineWidth = 1.6; c.strokeStyle = "#f1dcab"; c.beginPath(); c.moveTo(344, 256); c.quadraticCurveTo(348, 262, 353, 247); c.stroke(); }
    c.globalCompositeOperation = "lighter"; if (n >= 3) [[375, 226], [393, 226]].forEach(q => halo(...q, 15, a)); });
    c.globalCompositeOperation = "lighter"; if (n >= 7) MB.en(MB.C.obraI, 0, () => { const y = n >= 8 ? 249 : 211; [[5.5, y], [22, y]].forEach(q => halo(...q, 14, a)); });
    MB.en(MB.C.obraD, 0, () => {
    if (n >= 4) halo(352, 172, 26, a * .7);
    if (n >= 5) { halo(377, 71, 26, .4 + noche * .5); const g = t * .7; for (let i = 0; i < 2; i++) { const s = Math.cos(g + i * Math.PI); if (Math.abs(s) < .12) continue; const L = 230 * s, w = 20; c.globalAlpha = (.1 + noche * .26) * Math.abs(s); c.fillStyle = hg(377, 377 + L, "#fff6c8", "#fff6c800"); c.beginPath(); c.moveTo(377, 69); c.lineTo(377 + L, 71 - w + 20); c.lineTo(377 + L, 71 + w + 20); c.lineTo(377, 73); c.fill(); } c.globalAlpha = 1; } });
    c.globalCompositeOperation = "source-over";
    if (n >= 10) { MB.en(MB.C.obraD, 0, () => { banderas([372, 62], [308, 142], 14, t); banderas([396, 142], [390, 218], -10, t); }); MB.en(MB.C.obraI, 0, () => { banderas([10, 246], [40, 160], -14, t); banderas([44, 160], [84, 192], 6, t); }); if (noche > .35 || p.modo === "postal") fuegos(t); }
  };

  MB.deObras = { tablas, soga, pieza, flota, banderas, halo }; // las usa el puerto gigante

  // Postal del muelle para las tarjetas. "de" = cómo era antes; el cambio se abre en un círculo desde la obra nueva
  const guardadas = {}; const nueva = (w, h) => { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; };
  function fija(n, w, h) {
    const k = `${MB.mar().clave}${A.mar("faro")}${n}`; if (guardadas[k]) return guardadas[k]; const m = nueva(w * 3, h * 3), g = m.getContext("2d"), e = w * 3 / 400; g.setTransform(e, 0, 0, e, 0, -50 * e);
    B.con(g, () => { if (A.lista) { const I = A.playa(), ih = I.height, hz = ih * .0925, or = ih * .389; g.drawImage(I, 0, 0, I.width, hz, 0, -14, 400, 76); g.drawImage(I, 0, hz, I.width, or - hz, 0, 62, 400, ORILLA - 62); g.drawImage(I, 0, or, I.width, 90, 0, ORILLA, 400, 40); } else { g.fillStyle = "#2f9cbb"; g.fillRect(0, 0, 400, 340); } MB.obrasFijas(n, 1); });
    return guardadas[k] = m;
  }
  MB.postal = (g, w, h, n, t, de = n) => MB.dePie(() => {
    const e = w / 400, k = de === n ? 1 : Math.max(0, Math.min(1, (t - 1) / .8)), v = k > .5 ? n : de, [sx, sy] = SITIOS[n]; g.drawImage(fija(de, w, h), 0, 0, w, h);
    if (k > 0 && de !== n) { g.save(); g.beginPath(); g.arc(sx * e, (sy - 50) * e, k * w * 1.1, 0, TAU); g.clip(); g.drawImage(fija(n, w, h), 0, 0, w, h); g.restore(); }
    g.save(); g.scale(e, e); g.translate(0, -50); const m = p.modo; p.modo = "postal"; MB.obrasLejos(v, t); MB.obrasVivas(v, t, .25); p.modo = m;
    if (de !== n) { if (k > 0 && k < 1) { g.globalAlpha = 1 - k; g.lineWidth = 9; g.strokeStyle = "#ffffff"; g.beginPath(); g.arc(sx, sy, k * 430, 0, TAU); g.stroke(); g.globalAlpha = 1; } const q = t - 1.1; if (q > 0 && q < 3) for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 40 + (i % 7) * 13; g.globalAlpha = Math.max(0, 1 - q / 2.2); B.shape(`M${(sx + Math.cos(a) * r * (1 - Math.exp(-q * 3)) * 1.6).toFixed(1)} ${(sy + Math.sin(a) * r * (1 - Math.exp(-q * 3)) + q * q * 12 - 5).toFixed(1)} l1.6 4 l4 1.4 l-4 1.6 l-1.6 4 l-1.6 -4 l-4 -1.6 l4 -1.4 z`, i % 3 ? "#ffe07a" : "#ffffff", 0); } g.globalAlpha = 1; }
    g.restore();
  });
})();

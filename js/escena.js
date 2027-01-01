"use strict";
// Pinta el mundo. Lo que no se mueve se guarda en dos imágenes (fondo y muelle) y solo se rehace si cambia.
(() => {
  const { W, H, POS, SITIO, MEJORAS, ORILLA, HORIZONTE: HZ, MUELLE_FIN: MF } = MB, p = MB.p, B = MB.pincel, O = MB.objetos;
  const { el, shape, vg, hg, rg, limb, caja, softShadow, letra, mezcla, racion, pila, hoja, grano, azar, INK, TAU } = B;
  let c = null; B.alCambiar.push(x => { c = x; }); const A = MB.arte, SOL = () => A.lista ? 260 : 318;
  const V = MB.vista = { esc: 1, ox: 0, oy: 0, x0: 0, y0: 0, x1: W, y1: H, dpr: 1, w: 1, h: 1, seg: { l: 0, r: 0, t: 0, b: 0 }, izq: 0, der: W };
  let grande = false, lienzo, L, fondo, muelle, nivel = -1, obras = 0, clave = "", marVisto = "", peces = [], colas = [], cau, halo, enc = {};
  const nuevo = (w, h) => { const k = document.createElement("canvas"); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; };
  // Las capas fijas miden lo que se ve; en el puerto gigante, el puerto entero (E), y la cámara enseña un trozo
  const T = () => MB.C.tumbado, en = MB.en = (dx, dy, f) => { if (!dx && !dy) { f(); return; } V.x0 -= dx; V.x1 -= dx; V.y0 -= dy; V.y1 -= dy; c.save(); c.translate(dx, dy); f(); c.restore(); V.x0 += dx; V.x1 += dx; V.y0 += dy; V.y1 += dy; }; // en: dibuja un grupo con sus números de pie, movido a su sitio de ahora
  const capa = f => { const E = V.capa, s = V.dpr * V.esc * E.q, k = nuevo((E.x1 - E.x0) * s, V.h * V.dpr * E.q), g = k.getContext("2d"), a = V.x0, b = V.x1; V.x0 = E.x0; V.x1 = E.x1; g.setTransform(s, 0, 0, s, -E.x0 * s, V.oy * V.dpr * E.q); B.con(g, f); V.x0 = a; V.x1 = b; return k; };
  function encuadra() { // qué parte del mundo hay que pintar
    const g = V.gran = !!p.puerto, G = MB.GRAN, s = V.dpr * V.esc; MB.visto.x0 = V.bx0; MB.visto.x1 = V.bx1; MB.ponCampo(); V.estrecho = g && V.bx1 - V.bx0 < G.x1 - G.x0; V.cam = 0; V.x0 = V.bx0; V.x1 = V.bx1; V.ox = -V.bx0 * V.esc;
    if (T()) { V.estrecho = g && V.bx1 < G.x1; V.capa = { x0: V.bx0, x1: V.estrecho ? V.bx1 + Math.ceil((G.x1 - V.bx1) * s) / s : V.bx1, q: 1 }; } else V.capa = V.estrecho ? { x0: V.bx0 - Math.ceil((V.bx0 - G.x0) * s) / s, x1: V.bx1 + Math.ceil((G.x1 - V.bx1) * s) / s, q: 1 } : { x0: V.bx0, x1: V.bx1, q: 1 }; V.capa.q = Math.min(1, Math.sqrt(5.4e6 / ((V.capa.x1 - V.capa.x0) * s * V.h * V.dpr))); marVisto = ""; clave = "";
  }
  // La cámara sigue al pescador cuando sale del centro. Con el puerto normal no se mueve nunca
  let antesT = 0;
  function camara(t) {
    const dt = Math.max(0, Math.min(.05, t - antesT)); antesT = t; V.izq = V.x0 + Math.max(10, V.seg.l) / V.esc; V.der = V.x1 - Math.max(10, V.seg.r) / V.esc; if (!V.estrecho) return; const G = MB.GRAN, a = T() ? 0 : G.x0 - V.bx0, b = G.x1 - V.bx1, x = p.jug.x, s = V.dpr * V.esc; let ir = Math.max(a, Math.min(b, T() ? (x > 745 ? (x - 745) * 1.35 : 0) : x > 350 ? (x - 350) * 1.35 : x < 50 ? (x - 50) * 1.35 : 0));
    if (p.vuelo > 0) V.camR = MB.camaraVuelo(b); else if (V.salta) V.camR = ir; else V.camR = (V.camR || 0) + (ir - (V.camR || 0)) * (1 - Math.exp(-dt * 7)); V.salta = false; if (Math.abs(V.camR) < .3 && !ir) V.camR = 0; V.cam = Math.round(V.camR * s) / s; V.x0 = V.bx0 + V.cam; V.x1 = V.bx1 + V.cam; V.ox = -V.x0 * V.esc; V.izq = V.x0 + Math.max(10, V.seg.l) / V.esc; V.der = V.x1 - Math.max(10, V.seg.r) / V.esc;
  }

  MB.preparar = (cv, calidad) => {
    lienzo = cv; L = cv.getContext("2d"); { const r = MB.postura ? MB.postura.rect(cv) : cv.getBoundingClientRect(); V.w = r.w || r.width; V.h = r.h || r.height; } V.dpr = Math.min(window.devicePixelRatio || 1, calidad, Math.max(1, Math.sqrt(4.4e6 / Math.max(1, V.w * V.h))));
    cv.width = Math.ceil(V.w * V.dpr); cv.height = Math.ceil(V.h * V.dpr); V.esc = Math.min(V.w / W, (V.h - (V.reserva || 0)) / (H - 26)); V.ox = (V.w - W * V.esc) / 2; { const libre = V.h - (H + 12) * V.esc; V.oy = libre > 0 ? libre * .62 : libre; }
    if (T()) { const a = Math.min(V.w, V.h), b = Math.max(V.w, V.h); V.esc = Math.max(V.w > V.h && a < 480 ? Math.min(a / W, b / (H - 26)) : 0, Math.min(V.h / 400, V.w / 800)); V.oy = (V.h / V.esc - 400) * .35 * V.esc - 12 * V.esc; const sobra = V.w / V.esc - 795.5; V.ox = V.w - (795.5 + (sobra > 0 ? Math.min(sobra * .72, sobra / 2 + 30) : 2)) * V.esc; } // tumbado: el muelle a la derecha y el mar hasta el borde izquierdo
    V.bx0 = -V.ox / V.esc; V.y0 = -V.oy / V.esc; V.bx1 = V.bx0 + V.w / V.esc; V.y1 = V.y0 + V.h / V.esc; encuadra();
    hacerPeces(); if (!cau) hacerLuzAgua(); if (A.lista) GRANDE = 1.18;
  };

  // ---- Peces: las cuatro especies de mi padre. Se dibujan una vez, grandes, y luego se copian
  const PEZ = [
    { cuerpo: "M17 0 Q10 -7.4 0 -7.4 Q-9 -6 -13 -2 L-13 2 Q-9 6 0 7 Q10 7 17 0 Z", luz: ["#3f6b80", "#7ea9b4", "#f6efe0", "#fffaf0"], cola: "M1 0 Q-3 -3 -12 -11 Q-8 -3 -6 0 Q-8 3 -12 11 Q-3 3 1 0 Z", tinte: ["#ffd924", "#eda90f"], lomo: "M7 -6 Q0 -12.6 -9 -4 Z", aleta: "#f0c62e", bajo: "M-2 6 L-9 10 L-7 4 Z" },
    { cuerpo: "M16 1 Q11 -10 0 -10 Q-9 -8 -13 -2 L-13 2 Q-8 8 1 8 Q11 8 16 1 Z", luz: ["#e0a20c", "#ffcf26", "#ffe768", "#fff6b8"], cola: "M1 0 Q-3 -2 -10 -9 Q-8 -3 -6 0 Q-8 3 -10 9 Q-3 2 1 0 Z", tinte: ["#5b6474", "#272c38"], lomo: "M8 -8.6 Q1 -15 -10 -4 Z", aleta: "#f2bd1a", bajo: "M-2 7 L-9 12 L-8 4 Z" },
    { cuerpo: "M17 1 Q9 -9 -1 -8.4 Q-9 -6 -13 -2 L-13 2 Q-9 7 0 8 Q10 7 17 1 Z", luz: ["#cf4a5c", "#f08791", "#ffd9d4", "#fff6f1"], cola: "M1 0 Q-3 -2 -10 -9 Q-7 -2 -7 0 Q-7 2 -10 9 Q-3 2 1 0 Z", tinte: ["#f28a90", "#a82f42"], lomo: "M7 -6.6 Q0 -13.4 -8 -5 Z", aleta: "#e8707a", bajo: "M-1 7 Q-7 13 -9 4 Z" },
    { cuerpo: "M17 4 Q18.4 -10 9 -10 Q-4 -9 -14 -1.5 L-14 1.5 Q-2 7 8 8 Q15 8 17 4 Z", luz: ["#1f78b4", "#27a69a", "#a9d23f", "#ffe04a"], cola: "M1 0 Q-3 -3 -13 -12 Q-8 -3 -6 0 Q-8 3 -13 12 Q-3 3 1 0 Z", tinte: ["#ffe04a", "#c79a12"], lomo: "M12 -9.4 Q2 -16.6 -13 -2 L8 -7.6 Z", aleta: "#2a7fc0", bajo: "M1 7 L-9 9.6 L-7 3.6 Z" }];
  function hacerPeces() {
    const S = 4 * Math.max(1, V.dpr / 2); peces = []; colas = [];
    PEZ.forEach((k, i) => {
      const a = nuevo(36 * S, 30 * S), g = a.getContext("2d"); g.scale(S, S); g.translate(16, 15);
      B.con(g, () => {
        shape(k.lomo, k.aleta, 1.2); if (i === 3) shape("M8 -11 L6 -8 M3 -11.6 L1 -7.6 M-2 -9.8 L-4 -6 M-7 -6.8 L-8 -4", null, .7, "#0f4a7a"); else shape("M6 -9 L5 -6 M4 -9.6 L3 -6 M2 -9.8 L1 -6 M0 -9.6 L-1 -6 M-2 -9 L-3 -5.6 M-4 -7.8 L-5 -5 M-6 -6.6 L-7 -4.4", null, .4, "#00000055"); shape(k.bajo, k.aleta, 1.1); if (i === 1) shape("M-3 -9 Q-9 -11 -10 -4 Z", "#3a3f4a", 1);
        shape(k.cuerpo, vg(-9, 8, ...k.luz), 0); c.save(); c.clip(new Path2D(k.cuerpo));
        if (i === 0) { shape("M17 -1.4 Q2 -3.4 -14 -4.6 L-14 3.4 Q2 1.2 17 .2 Z", hg(-14, 17, "#ffcf12", "#ffe45c"), 0); shape("M-13 4.6 Q0 4.6 12 3.4", null, .9, "#ee9aa0"); [[-6, -5.6], [0, -5.8], [5, -4.8], [-2, -4.2]].forEach(q => el(q[0], q[1], 1, 1, "#ffdf4a", 0, 0)); }
        if (i === 1) [-7, -4.4, -1.8, .8, 3.4, 6].forEach(y => shape(`M-14 ${y} Q0 ${y - 1.5} 17 ${y}`, null, 1.05, "#2566cf"));
        if (i === 2) { [-4, -1.4, 1.2, 3.8].forEach(y => shape(`M-14 ${y} Q0 ${y - 1} 17 ${y}`, null, .95, "#f4c12c")); el(-4, -3.2, 2.7, 2.3, "#3b2430", 0, 0); }
        if (i === 3) [[-8, .6], [-3, 2.6], [1, -.4], [5, 2.8], [-1, -3.6], [8, .6], [3, 5], [-6, -2]].forEach(q => el(q[0], q[1], 1, 1, "#155fb8", 0, 0));
        for (let f = 0; f < 11; f++) for (let x = -13; x < 7; x += 1.9) { const X = x + (f % 2) * .95, y = -8 + f * 1.5; c.beginPath(); c.arc(X, y, 1.15, -1.2, 1.2); c.lineWidth = .28; c.strokeStyle = "#1b2a4155"; c.stroke(); c.beginPath(); c.arc(X - .25, y - .1, .95, -1, .4); c.strokeStyle = "#ffffff66"; c.stroke(); }
        shape("M-14 -.6 Q-2 -4.4 8 -2.6", null, .45, "#1b2a4177"); c.fillStyle = vg(-10, 9, "#0b1c3a66", "#0b1c3a11", "#ffffff00", "#ffffff44", "#ffffff66"); c.fillRect(-16, -12, 36, 24); shape("M9 -9 Q5 0 9 8 L20 8 L20 -9 Z", "#ffffff14", 0); el(2, i === 1 || i === 3 ? -7.4 : -5.4, 8, 1.1, "#ffffff88", -.04, 0); shape("M-14 7.4 Q0 9 16 5.4 L16 10 L-14 10 Z", "#1b2a4122", 0); c.restore();
        shape(k.cuerpo, null, 1.4); if (i === 1) shape("M9 1.4 Q12 -.6 15 1.4", null, .9, "#2566cf"); shape("M7 -4.4 Q4 .4 7 5.4", null, .9, "#1b2a4199");
        shape("M4.4 2 Q-1 7.6 -3.8 5 Q-1 1.6 4.4 2 Z", mezcla(k.aleta, "#ffffff", .4), .9); const ex = i === 3 ? 12.6 : 11.4, ey = i === 3 ? -2.4 : -2; el(ex, ey, 2.2, 2.2, rg(ex, ey, 2.4, "#fff6cf", i === 2 ? "#d8452c" : "#e8b93a", "#8a6414"), 0, .7); el(ex + .15, ey, 1.2, 1.25, "#0a0d14", 0, 0); el(ex + .6, ey - .6, .45, .45, "#fff", 0, 0); shape(i === 3 ? "M17 4 L13.4 4.6" : "M16.6 1 L13.6 2.6", null, .9);
      }); peces.push(a);
      const b = nuevo(17 * S, 26 * S), h = b.getContext("2d"); h.scale(S, S); h.translate(14.5, 13); B.con(h, () => { shape(k.cola, hg(-12, 1, k.tinte[0], k.tinte[1]), 1.3); if (i === 2) shape("M-10 -9 Q-7 -2 -7 0 Q-7 2 -10 9", null, 1.7, "#2a141c"); shape("M-2 -.8 L-9 -7 M-2 -.6 L-8 -4.6 M-2 -.3 L-7 -2.2 M-2 .3 L-7 2.2 M-2 .6 L-8 4.6 M-2 .8 L-9 7", null, .4, "#00000044"); shape("M-2 -.7 L-8.4 -5.8 M-2 .7 L-8.4 5.8", null, .4, "#ffffff88"); }); colas.push(b);
    });
  }
  const pez = MB.pez = (x, y, s, tipo, dir, t, rot = 0, a = 1) => { const g = c.globalAlpha; if (A.hay("pez0")) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(dir * s, s); c.globalAlpha = g * a; A.nada(A.mar("pez" + tipo), -2, 0, (MB.mar().anchos && A.mar("pez0") !== "pez0" ? MB.mar().anchos : MB.mar().sufijo === "m" ? [47, 45, 40, 58] : [46, 43, 44, 49])[tipo], .5, .5, t * 9 + x * .08, .13); c.restore(); return; } c.save(); c.translate(x, y); c.rotate(rot); c.scale(dir * s, s); c.globalAlpha = g * a; c.save(); c.translate(-11.8, 0); c.scale(.76 + .26 * Math.sin(t * 9 + x * .08), 1); c.drawImage(colas[tipo], -14.5, -13, 17, 26); c.restore(); c.drawImage(peces[tipo], -16, -15, 36, 30); c.restore(); };

  // Luz del sol en el agua: textura que se repite
  function hacerLuzAgua() {
    const N = 128, k = nuevo(N, N), g = k.getContext("2d"), im = g.createImageData(N, N), r = azar(77), pt = Array.from({ length: 22 }, () => [r() * N, r() * N]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 1e9, b = 1e9; for (const [u, v] of pt) { let dx = Math.abs(x - u), dy = Math.abs(y - v); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); const d = Math.sqrt(dx * dx + dy * dy * 2.6); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const z = Math.max(0, 1 - (b - a) / 5.5), i = (y * N + x) * 4; im.data[i] = 225; im.data[i + 1] = 255; im.data[i + 2] = 250; im.data[i + 3] = z * z * 210; }
    g.putImageData(im, 0, 0); cau = k; halo = nuevo(64, 64); const q = halo.getContext("2d"), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, "rgba(255,226,140,.95)"); d.addColorStop(.35, "rgba(255,196,84,.4)"); d.addColorStop(1, "rgba(255,180,60,0)"); q.fillStyle = d; q.fillRect(0, 0, 64, 64);
  }

  function palmera(x, y, s, ang = 0) { // hojas en primer plano
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    [-1.1, -.55, 0, .5, 1].forEach((a, i) => { c.save(); c.rotate(a); shape("M0 0 Q26 -26 74 -10 L62 -8 L66 0 L53 -4 L55 6 L42 -1 L42 9 L30 1 L28 10 L18 2 Z", vg(-24, 10, i % 2 ? "#4bb86a" : "#35a25c", "#14633f"), 2); shape("M2 -1 Q28 -19 68 -9", null, 1.4, "#a8e58f"); c.restore(); }); c.restore();
  }
  // Fondo pintado: cielo, mar y arena salen de la lámina, encajados con el horizonte y la orilla del juego
  function fondoPintado() {
    const { x0, x1, y0, y1 } = V, an = x1 - x0, I = A.playa(), iw = I.width, ih = I.height, hz = ih * .0925, or = ih * .389, r = azar(9);
    const k = Math.max(1, (HZ - y0) / 76), w = Math.max(400 * k, (SOL() - x0) / .652 + 1, (x1 - SOL()) / .348 + 1), izq = Math.min(x0, SOL() - w * .652); if (an < 470 && !T()) { c.drawImage(I, 0, 0, iw, hz, izq, HZ - 76 * k, w, 76 * k + .5); c.drawImage(I, 0, hz, iw, or - hz, x0, HZ, an, ORILLA - HZ); c.drawImage(I, 0, or, iw, ih - or, x0, ORILLA - .5, an, y1 - ORILLA + 1); }
    else { // tableta: la lámina va en el centro y a los lados sigue en espejo, sin repetir el sol
      const lamina = (sy, sh, y, h, C, X, izqda, dcha) => {
        c.drawImage(I, 0, sy, iw, sh, X, y, C, h); const tira = (a, b, x, w, esp) => { c.save(); c.translate(esp ? x + w : x, 0); if (esp) c.scale(-1, 1); c.drawImage(I, a * iw, sy, (b - a) * iw, sh, -.4, y, w + .8, h); c.restore(); };
        for (let x = X, e = true, w = izqda * C; x > x0; x -= w, e = !e) tira(0, izqda, x - w, w, e); for (let x = X + C, e = true, w = (1 - dcha) * C; x < x1; x += w, e = !e) tira(dcha, 1, x, w, e); };
      lamina(0, hz, HZ - 76 * k, 76 * k + .5, 420 * k, 264 - 420 * k * .652, .5, .8); lamina(hz, or - hz, HZ, ORILLA - HZ, 420, -10, .54, .74); lamina(or, T() ? Math.min(ih - or, (y1 - ORILLA + 1) * iw / 420) : ih - or, ORILLA - .5, y1 - ORILLA + 1, 420, -10, 1, 0);
    }
    c.fillStyle = "#fff4d0aa"; c.fillRect(x0, HZ - .5, an, 1);
    en(0, T() ? -327 : 0, () => { const T = A.img.tablas, tw = T.width / 11; // pasarela de los clientes
    c.fillStyle = "#2a16064d"; c.fillRect(x0, 737, an, 9); for (let i = 0, x = x0 - 6; x < x1; i++, x += 33) { c.save(); c.beginPath(); c.roundRect(x + 1, 711 + i % 3, 31, 28, 3); c.clip(); c.drawImage(T, (i * 4 % 11) * tw + 5, 90 + i * 70 % 500, tw - 10, tw * .86, x + 1, 710, 31, 30); c.fillStyle = vg(711, 740, "#ffffff2e", "#ffffff00", "#2a160655"); c.fillRect(x, 710, 34, 32); c.restore(); caja(x + 1, 711 + i % 3, 31, 28, 3, null, 1.3); el(x + 16.5, 716 + i % 3, 1.3, 1.3, "#5b5552", 0, .4); el(x + 16.5, 734 + i % 3, 1.3, 1.3, "#5b5552", 0, .4); } });
    if (!T()) adornos(); luzFija();
  }
  // En una tableta queda playa a los lados del muelle: barca varada, barriles, plantas y terraza
  function adornos() {
    const n = -V.x0; if (n < 60 || grande) return; const G = (k, x, y, w, giro = 0) => { k = A.mar(k); if (!A.hay(k)) return; softShadow(x + w * .06, y - 2, w * .52, w * .13, .42); c.save(); c.translate(x, y); c.rotate(giro); A.pon(k, 0, 0, w, .5, 1); c.restore(); };
    if (n < 150) { const x = -n / 2 - 2; G("barril", x - 8, 452, 34); G("soga", x + 16, 466, 30); G("maceta", 400 + n / 2 + 2, 460, 36); return; }
    const a = -n * .52, b = 400 + n * .52; G("barril", a + 62, 404, 38); G("barril", a + 92, 420, 38); G("soga", a + 34, 424, 38); G("bote", a - 26, 520, Math.min(190, n * .62), -.05); G("salvavidas", a + 74, 548, 38);
    G("terraza", b + 6, 470, Math.min(170, n * .56)); G("maceta", b - 86, 404, 42); G("maceta", b + 98, 404, 42); G("cofre", b - 52, 562, 60); G("maceta", b + 96, 560, 42);
  }
  function pintarFondo() {
    if (A.lista) { fondoPintado(); return; }
    const { x0, x1, y0, y1 } = V , W2 = x1 - x0, r = azar(9);
    c.fillStyle = vg(y0, HZ, "#3f9fe0", "#86cdf0", "#ffe7bf"); c.fillRect(x0, y0, W2, HZ - y0 + 2);
    el(318, HZ - 6, 66, 66, rg(318, HZ - 6, 66, "#fffbe0", "#ffe9a688", "#ffe9a600"), 0, 0); el(318, HZ - 8, 13, 13, "#fffdf0", 0, 0);
    [[70, 20, 1], [230, 4, .8], [372, 26, .7], [150, -30, 1.15], [320, -46, .9]].forEach(([x, y, s]) => { c.save(); c.translate(x, y); c.scale(s, s); const bola = (a, b, q, k, o) => { c.globalAlpha = o; el(a, b, q * 1.25, q, rg(a, b, q * 1.25, k, k, k + "00"), 0, 0); }; for (let i = 0; i < 16; i++) bola(-30 + r() * 60, 5 + r() * 4, 7 + r() * 6, "#9fbdd6", .3); for (let i = 0; i < 34; i++) { const q = r() * 2 - 1; bola(q * 30, 2 - (1 - q * q) * 13 * r(), 6 + r() * 8 * (1 - q * q * .6), "#ffffff", .5); } for (let i = 0; i < 9; i++) bola(4 + r() * 20, -11 + r() * 9, 4 + r() * 4, "#fff3d8", .55); c.globalAlpha = 1; c.restore(); });
    shape(`M${x0} ${HZ} Q20 ${HZ - 17} 52 ${HZ - 9} Q84 ${HZ - 27} 116 ${HZ - 8} Q136 ${HZ - 11} 152 ${HZ} Z`, vg(HZ - 24, HZ, "#6fb5b4", "#94cbc6"), 0); shape(`M250 ${HZ} Q276 ${HZ - 13} 300 ${HZ} Z`, "#8ec6c8", 0);
    // faro
    c.save(); c.translate(96, HZ - 14); shape("M-5 0 L-3.4 -25 H3.4 L5 0 Z", "#fff9ee", 1.1); shape("M-4.4 -8 L-3.9 -15 H3.9 L4.4 -8 Z", "#e5573f", 0); caja(-4.4, -29, 8.8, 4, 1, "#33445e", .9); caja(-3, -34, 6, 5, .8, "#ffe58a", .9); shape("M-4.6 -34 L0 -39 L4.6 -34Z", "#e5573f", .9); c.restore();
    // mar por profundidad
    c.fillStyle = vg(HZ, ORILLA + 6, "#7fd3dc", "#2f9cbb", "#177a9f", "#1b8fac", "#36b8c2", "#8fe6dc"); c.fillRect(x0, HZ, W2, ORILLA - HZ + 6); c.fillStyle = "#ffffff99"; c.fillRect(x0, HZ - .6, W2, 1.4);
    c.fillStyle = rg(318, HZ, 150, "#fff4c777", "#fff4c700"); c.fillRect(170, HZ, x1 - 170, 90);
    for (let i = 0; i < 230; i++) { const k = r(), y = HZ + 3 + k * k * (ORILLA - HZ - 8), w = (8 + r() * 26) * (.35 + k); c.globalAlpha = .05 + r() * .09; el(x0 + r() * W2, y, w, .5 + k * 1.7, r() < .55 ? "#06364f" : "#d9fbff", 0, 0); } c.globalAlpha = 1;
    // fondo marino que se adivina
    c.globalAlpha = .17; [[60, 220, 40, 13], [330, 236, 52, 15], [208, 250, 30, 9], [262, 178, 44, 12], [120, 162, 36, 9]].forEach(([x, y, w, h]) => el(x, y, w, h, "#0a4560", 0, 0)); c.globalAlpha = .2; [[52, 226], [340, 240], [214, 254]].forEach(([x, y]) => { for (let i = -2; i < 3; i++) shape(`M${x + i * 6} ${y} q${i * 3 - 3} -10 ${i * 2} -18`, null, 3, "#0f6b5b"); }); c.globalAlpha = 1;
    // arena
    c.fillStyle = vg(ORILLA - 4, y1, "#e9c98a", "#ffe6ae", "#f6d28c", "#e6b566"); c.fillRect(x0, ORILLA + 3, W2, y1 - ORILLA); c.fillStyle = vg(ORILLA, ORILLA + 14, "#a98a55aa", "#a98a5500"); c.fillRect(x0, ORILLA, W2, 16);
    c.fillStyle = vg(ORILLA, ORILLA + 34, "#8f7146bb", "#a98a5566", "#a98a5500"); c.fillRect(x0, ORILLA, W2, 36); grano(5200, x0, ORILLA + 8, W2, y1 - ORILLA, r, "#fff8df55", "#8a5e2238", .9);
    for (let i = 0; i < 46; i++) { const y = 612 + r() * (y1 - 612), x = x0 + r() * W2, w = 16 + r() * 34; shape(`M${x} ${y} q${w / 2} ${-2 - r() * 3} ${w} 0`, null, 1.5, "#9c6c2c30"); shape(`M${x} ${y + 1.7} q${w / 2} -3 ${w} 0`, null, 1.1, "#fff6d666"); }
    [[60, 648], [84, 660], [112, 652], [138, 664], [292, 652], [318, 664], [346, 656]].forEach(([x, y], i) => { c.save(); c.translate(x, y); c.rotate(1.5 + (i % 2) * .16); el(0, 0, 3, 6.4, "#9c6c2c55", 0, 0); el(.8, .8, 2.3, 5.6, "#c9984e66", 0, 0); c.restore(); });
    for (let i = 0; i < 40; i++) { const x = x0 + r() * W2, y = 610 + r() * (y1 - 612), q = .7 + r() * 1.3; el(x - .6, y + .6, q * 1.2, q * .8, "#6d4a1e55", 0, 0); el(x, y, q, q * .75, ["#cfc6b8", "#8f8a84", "#f4ead6", "#b98d6a"][i % 4], 0, 0); }
    for (let i = 0; i < 620; i++) { const y = ORILLA + 12 + r() * (y1 - ORILLA - 12); c.fillStyle = r() < .5 ? "#fff6d555" : "#b9833a44"; c.fillRect(x0 + r() * W2, y, 1 + r() * 1.6, 1 + r()); }
    for (let i = 0; i < 9; i++) { const y = 640 + i * 16; shape(`M${x0} ${y} Q60 ${y - 6} 130 ${y} T270 ${y} T${x1} ${y - 2}`, null, 1.4, i % 2 ? "#d9a95a33" : "#fff4cc55"); }
    // pasarela donde esperan los clientes
    for (let x = Math.floor(x0 / 34) * 34 - 6; x < x1; x += 34) { softShadow(x + 17, 742, 20, 7, .3); caja(x + 1.5, 713, 31, 25, 3, vg(713, 738, ["#e4b57b", "#d8a567", "#ddae72"][Math.abs(x / 34 | 0) % 3], "#b27c42"), 1.5); shape(`M${x + 6} 720 q9 2 20 0 M${x + 8} 730 q8 -2 18 .6`, null, .9, "#8a5a2c88"); for (let q = 0; q < 6; q++) shape(`M${x + 3} ${716 + q * 3.6} q8 ${(r() * 2.4 - 1.2).toFixed(1)} 14 0 t14 0`, null, .45, q % 2 ? "#6b3f1a66" : "#fff0cf55"); grano(26, x + 3, 714, 28, 22, r, "#fff3d633", "#4a280e33", .8, 2.4); shape(`M${x + 3} 714.6 h28`, null, .9, "#fff3d688"); el(x + 17, 716.5, 1.1, 1.1, "#5f3a18", 0, 0); el(x + 17, 734.5, 1.1, 1.1, "#5f3a18", 0, 0); }
    const concha = (x, y, s, k) => { c.save(); c.translate(x, y); c.scale(s, s); softShadow(1, 4, 9, 3, .3); shape("M0 5 Q-10 1 -7 -5 Q0 -11 7 -5 Q10 1 0 5Z", k, 1.3); shape("M0 4 L-4.6 -5 M0 4 L0 -7.4 M0 4 L4.6 -5", null, .9, "#ffffffaa"); c.restore(); };
    concha(366, 634, 1, "#ff9c8a"); concha(26, 756, .9, "#f6b7d0"); concha(210, 758, .8, "#ffd98a");
    c.save(); c.translate(258, 764); shape("M0 -9 L2.7 -3 L9 -2.4 L4.2 1.8 L5.6 8 L0 4.6 L-5.6 8 L-4.2 1.8 L-9 -2.4 L-2.7 -3Z", "#f47c4b", 1.4); [[0, -4], [0, 0], [-4, 0], [4, 0]].forEach(([x, y]) => el(x, y, .8, .8, "#ffd3a8", 0, 0)); c.restore();
    palmera(x0 - 8, y1 + 8, 1.25, -.72); palmera(x1 + 8, y1 + 12, 1.1, -2.35); luzFija();
  }
  function luzFija() { // el sol entra por arriba a la derecha; las esquinas quedan un poco más oscuras
    const { x0, x1, y0, y1 } = V, A = x1 - x0, H2 = y1 - y0; c.fillStyle = rg(SOL(), HZ, 430, "#ffe9b03a", "#ffe9b012", "#ffe9b000"); c.fillRect(x0, y0, A, H2); const g = c.createRadialGradient(x0 + A / 2, y0 + H2 * .5, Math.min(A, H2) * .5, x0 + A / 2, y0 + H2 * .5, Math.max(A, H2) * .68); g.addColorStop(0, "rgba(16,22,48,0)"); g.addColorStop(1, "rgba(16,22,48,.26)"); c.fillStyle = g; c.fillRect(x0, y0, A, H2);
  }

  // ---- Muelle: cinco aspectos
  const MAD = [["#b99878", "#a08163", "#ac8c6c", "#6a4f38", "#4d3828"], ["#d9a066", "#c98d52", "#d3985d", "#8a5528", "#623a18"], ["#e2a263", "#d28f4d", "#da9957", "#8f5324", "#633614"], ["#edb272", "#dd9d59", "#e6a966", "#2f6f9f", "#1d4a70"], ["#f2bb7c", "#e4a663", "#ecb170", "#a92f35", "#701a26"]];
  // El muelle tumbado: la misma cubierta en dos franjas, sin la tabla vacía del medio, y cada grupo de cosas en su sitio nuevo
  const ALTO = 67, franja = (dx, a, b, dy, x0, x1, f) => { c.save(); c.beginPath(); c.rect(x0, a + dy, x1 - x0, b - a); c.clip(); c.translate(dx, dy); f(); c.restore(); };
  function muelleTumbado(n, M, PT) {
    const y0 = 312, y1 = 582, G = MB.GRAN, D = MB.C.M, cub = () => cubierta(n, M, PT, azar(31), y0, y1);
    c.fillStyle = hg(376, 404, "#06303f00", "#06303f88"); c.beginPath(); c.roundRect(376, ALTO + 8, 30, 236, 12); c.fill();
    if (grande) { for (const k of [1, 2]) { const dx = D + 388 * k, a = D + 394 + (k - 1) * 388, b = Math.min(G.x1 - 14, a + 388); franja(dx, y0, 342, 200 - y0, a, b, cub); franja(dx, 518, 660, 294 - y1, a, b, cub); } }
    franja(D, y0 - 2, 422, ALTO - y0, D, D + W, cub); franja(D, 465, 660, 294 - y1, D, D + W, cub);
    if (grande) { const b = G.x1 - 14; c.lineWidth = 2.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(401, 316); c.lineTo(401, ALTO); c.lineTo(789, ALTO); c.lineTo(789, 200); c.lineTo(b, 200); c.lineTo(b, 316); c.moveTo(401, 294); c.lineTo(b, 294); c.moveTo(401, 316); c.lineTo(b, 316); c.stroke(); } else caja(401, ALTO, 388, 227, 9, null, 2.4);
    if (n >= 3) en(343, -331, () => alfombra(n)); MB.obrasFijas(obras, n); if (grande) MB.alasFijas(n); remates(n, M, azar(31));
  }
  function alfombra(n) { c.save(); c.translate(-2, -50); if (A.lista) c.globalAlpha = .84; caja(150, 452, 104, 64, 6, n === 4 ? "#a92f35" : "#2f6f9f", 1.8); caja(156, 458, 92, 52, 4, n === 4 ? "#c8434a" : "#4b93c4", 1.2, "#ffffff"); shape("M202 466 v34 M194 474 h16 M188 490 q3 11 14 11 q11 0 14 -11", null, 3.6, n === 4 ? "#ffd34d" : "#ffffff"); c.restore(); }
  function pintarMuelle() {
    const n = nivel, pin = MB.pinturaPuesta(), PT = pin && MB.ADORNOS[pin].pinta, M = PT ? PT.m : MAD[n], r = azar(31), y0 = 312, y1 = 582; if (T()) { muelleTumbado(n, M, PT); return; }
    if (grande) for (const d of [-1, 1]) { const a = d < 0 ? MB.GRAN.x0 + 14 : W - 7, b = d < 0 ? 7 : MB.GRAN.x1 - 14; c.save(); c.beginPath(); c.rect(a, 280, b - a, 380); c.clip(); c.translate(d * (W - 12), 0); cubierta(n, M, PT, r, y0, y1); c.restore(); caja(d < 0 ? a : a - 4, y0, b - a + 4, y1 - y0, 0, null, 0); }
    cubierta(n, M, PT, r, y0, y1);
    if (grande) { const a = MB.GRAN.x0 + 14, b = MB.GRAN.x1 - 14; c.lineWidth = 2.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(a, y1 + 22); c.lineTo(a, y0); c.lineTo(b, y0); c.lineTo(b, y1 + 22); c.moveTo(a, y1); c.lineTo(b, y1); c.moveTo(a, y1 + 22); c.lineTo(b, y1 + 22); c.stroke(); } else caja(6, y0, W - 12, y1 - y0, 9, null, 2.4);
    if (n >= 3) alfombra(n);
    MB.obrasFijas(obras, n); if (grande) MB.alasFijas(n);
    remates(n, M, r);
  }
  // Un tramo de cubierta: pilotes, canto y tablas. El puerto gigante pone tres seguidos
  function cubierta(n, M, PT, r, y0, y1) {
    softShadow(W / 2, 616, 206, 24, .5);
    [30, 134, 266, 370].forEach(x => { caja(x - 11, 590, 22, 36, 5, hg(x - 11, x + 11, mezcla(M[4], "#000000", .25), M[3], M[3], M[4]), 1.8); c.fillStyle = vg(604, 626, "#0d231c00", "#0d231c99"); c.fillRect(x - 10, 604, 20, 22); for (let q = 0; q < 9; q++) el(x - 9 + r() * 18, 612 + r() * 11, 1 + r(), .9 + r() * .7, "#cfc9b6", 0, .4); el(x, 626, 15, 4, "#e6bf78", 0, 0); if (n > 0) for (let i = 0; i < 3; i++) limb([x - 11, 604 + i * 4, x + 11, 605 + i * 4], 2, "#f1dcab"); });
    caja(6, y0 + 6, W - 12, y1 - y0 + 16, 9, vg(560, 600, M[3], M[4]), 2.2); if (n >= 3) { limb([14, 591, W - 14, 591], 2.4, n === 4 ? "#ffd34d" : "#ffffff"); } else limb([14, 588, W - 14, 588], 1.2, "#ffffff33");
    c.save(); c.beginPath(); c.roundRect(6, y0, W - 12, y1 - y0, 9); c.clip();
    if (A.lista) { // madera pintada; el color cambia con cada muelle
      const T = A.img.tablas, al = T.width * (y1 - y0) / (W - 12); c.drawImage(T, 0, (T.height - al) / 2, T.width, al, 6, y0, W - 12, y1 - y0);
      if (n === 0) { c.globalCompositeOperation = "saturation"; c.fillStyle = "#8d857a"; c.globalAlpha = .62; c.fillRect(6, y0, W, y1 - y0); c.globalCompositeOperation = "source-over"; c.fillStyle = "#cbbba022"; c.globalAlpha = 1; c.fillRect(6, y0, W, y1 - y0); }
      else { c.globalCompositeOperation = "soft-light"; c.fillStyle = ["", "#fff0d0", "#fff6e2", "#ffffff", "#ffe2a0"][n]; c.globalAlpha = [0, .22, .45, .7, .85][n]; c.fillRect(6, y0, W, y1 - y0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; }
      if (PT) MB.tinta(PT, 6, y0, W, y1 - y0);
      c.fillStyle = vg(y0, y1, "#fff1cf22", "#fff1cf00", "#2a120426"); c.fillRect(6, y0, W, y1 - y0); [y0 + 9, y1 - 9].forEach(y => { for (let i = 0; i < 11; i++) el(6 + (i + .5) * (W - 12) / 11, y, 2, 2, n === 4 ? "#ffd34d" : "#6b6764", 0, .7); });
    } else for (let i = 0, x = 6; x < W - 6; i++, x += 32.4) {
      const k = M[i * 7 % 3]; c.fillStyle = vg(y0, y1, mezcla(k, "#ffffff", .13), k, mezcla(k, "#4a2a10", .2)); c.fillRect(x, y0, 32.4, y1 - y0);
      c.lineWidth = .9; for (let j = 0; j < 4; j++) { const gx = x + 4 + j * 7.6 + r() * 3; c.strokeStyle = r() < .5 ? "#6b3f1a44" : "#fff0cf33"; c.beginPath(); c.moveTo(gx, y0); c.bezierCurveTo(gx + 3 - r() * 6, y0 + 90, gx - 3 + r() * 6, y0 + 170, gx + r() * 3, y1); c.stroke(); }
      if (r() < .75) { const nx = x + 9 + r() * 14, ny = y0 + 30 + r() * 210; for (let q = 4; q > 0; q--) el(nx, ny, 1 + q * 1.05, 2 + q * 2.2, null, 0, 0), c.lineWidth = .55, c.strokeStyle = "#4a280e" + ["88", "66", "44", "33"][q - 1], c.stroke(); el(nx, ny, 1.3, 2.5, "#3f210b99", 0, 0); }
      const tono = r(); c.fillStyle = tono < .5 ? `rgba(60,28,8,${(tono * .22).toFixed(3)})` : `rgba(255,236,200,${((tono - .5) * .26).toFixed(3)})`; c.fillRect(x, y0, 32.4, y1 - y0);
      for (let j = 0; j < 17; j++) { const gx = x + 1.5 + r() * 29.5, ga = y0 + r() * 170, gl = 30 + r() * 120; c.lineWidth = .3 + r() * .55; c.strokeStyle = r() < .62 ? "#4a260c4d" : "#fff0cf4d"; c.beginPath(); c.moveTo(gx, ga); c.quadraticCurveTo(gx + r() * 3 - 1.5, ga + gl / 2, gx + r() * 2 - 1, ga + gl); c.stroke(); }
      grano(150, x, y0, 32, y1 - y0, r, "#fff3d62e", "#3a1c0830", .7, 1); { const jy = y0 + 50 + ((i * 83) % 190); c.fillStyle = "#2a140666"; c.fillRect(x, jy, 32.4, 1.3); c.fillStyle = "#fff3d655"; c.fillRect(x, jy + 1.4, 32.4, .8); [9, 24].forEach(q => { el(x + q, jy - 5, 1.2, 1.2, "#5a5552", 0, .4); el(x + q, jy + 7, 1.2, 1.2, "#5a5552", 0, .4); }); }
      c.fillStyle = hg(x - 3.4, x + 3.4, "#1c0c0300", "#1c0c03aa", "#1c0c0300"); c.fillRect(x - 3.4, y0, 6.8, y1 - y0); c.fillStyle = "#1c0c03aa"; c.fillRect(x - .7, y0, 1.4, y1 - y0); c.fillStyle = "#fff3d644"; c.fillRect(x + 1, y0, 1.1, y1 - y0);
      [y0 + 9, y1 - 9].forEach(y => { if (n < 3) [9, 24].forEach(q => { c.fillStyle = vg(y, y + 13, "#7a3a1066", "#7a3a1000"); c.fillRect(x + q - .9, y, 1.8, 13); }); el(x + 9, y, 1.7, 1.7, n === 4 ? "#ffd34d" : "#4f4a48", 0, .6); el(x + 24, y, 1.7, 1.7, n === 4 ? "#ffd34d" : "#4f4a48", 0, .6); });
    }
    if (n === 0) { [[150, 400], [262, 520], [366, 510]].forEach(([x, y]) => { shape(`M${x} ${y} l5 14 l-4 9 l6 12`, null, 1.8, "#4d3828"); }); shape("M200 470 l24 -4 l3 18 l-25 4 z", "#c9ab86", 1.4); [[203, 474], [221, 471], [205, 484], [223, 481]].forEach(([x, y]) => el(x, y, 1.2, 1.2, "#4d3828", 0, 0)); c.fillStyle = "#6d8a5a33"; c.fillRect(6, y1 - 24, W, 24); }
    c.fillStyle = vg(y0, y0 + 20, "#2a160666", "#2a160600"); c.fillRect(6, y0, W, 20); c.restore();
  }
  function remates(n, M, r) {
    const BX = T() ? MB.C.M : 0; en(BX, T() ? ALTO - 312 : 0, () => {
    // barandilla
    const PO = [128, 186, 264, 328, 388]; c.lineCap = "round"; for (const [w, k] of [[6, INK], [3.4, n === 4 ? "#ffe39a" : "#f1dcab"]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); PO.forEach((x, i) => { if (!i || obras && i === 4) return; const a = PO[i - 1]; c.moveTo(a, 301); c.quadraticCurveTo((a + x) / 2, 316 + (n ? 0 : 4), x, 301); }); c.stroke(); }
    PO.forEach((x, i) => { softShadow(x + 5, 322, 11, 4, .35); caja(x - 5, 294, 10, 28, 3, hg(x - 5, x + 5, M[1], M[3]), 1.7); caja(x - 6.4, 291, 12.8, 6, 2.5, n >= 3 ? (n === 4 ? "#ffd34d" : "#ffffff") : M[0], 1.6); }); }); en(BX, T() ? 294 - 582 : 0, () => {
    if (n >= 1) [[20, 556], [380, 556]].forEach(([x, y]) => maceta(x, y, n)); else { barril(208, 556); }
    if (n >= 1) { barril(206, 548); if (A.hay("soga")) { softShadow(232, 566, 17, 5, .4); A.pon("soga", 232, 570, 32, .5, 1); } else { c.save(); c.translate(226, 560); shape("M-11 -8 h22 v15 h-22 z", vg(-8, 7, "#d9a35b", "#97642c"), 1.6); shape("M-11 -1 h22", null, 1.2); c.restore(); } } });
    // cajas con las mejoras
    for (const m of MB.tienda()) { softShadow(m.x + 3, m.y + 28, 34, 9, .42); caja(m.x - 28, m.y + 6, 56, 23, 4, vg(m.y, m.y + 29, M[3], M[4]), 1.9); caja(m.x - 28, m.y - 27, 56, 40, 6, vg(m.y - 27, m.y + 13, "#fffaf0", "#f0ddb8"), 1.9); caja(m.x - 24.5, m.y - 23.5, 49, 33, 4, vg(m.y - 24, m.y + 10, "#a9d6dc", "#e6f6ef"), 0); c.fillStyle = vg(m.y - 24, m.y - 16, "#1b2a4144", "#1b2a4100"); c.fillRect(m.x - 24.5, m.y - 23.5, 49, 8); for (let q = 0; q < 4; q++) shape(`M${m.x - 26} ${m.y + 16 + q * 3.4} q18 ${(r() * 2 - 1).toFixed(1)} 52 0`, null, .45, "#00000040"); }
    c.globalCompositeOperation = "source-atop"; luzFija(); c.globalCompositeOperation = "source-over";
  }
  // Huellas de cada bota: polvo, agua o brillo
  let GRANDE = 1.28; // tamaño del pescador en el muelle
  function huellas() { for (const h of p.huellas) { const a = 1 - h.t / 2.4; c.globalAlpha = a * [.3, .42, .34, .3, .34, .75, .42, .6, .85, .85][h.n]; el(h.x + h.d * 3, h.y, 5.4, 2, ["#3b2010", "#1d3b4a", "#1d3b4a", "#2a1410", "#3b1010", "#ffe27a", "#1d3b4a", "#7dffb0", "#6fd4ff", "#7af0e0"][h.n], 0, 0); el(h.x - h.d * 4.4, h.y + .2, 2.8, 1.6, ["#3b2010", "#1d3b4a", "#1d3b4a", "#2a1410", "#3b1010", "#fff3bd", "#1d3b4a", "#d8ffe8", "#dff6ff", "#ffe98f"][h.n], 0, 0); if (h.n === 1 || h.n === 2 || h.n === 6) { c.globalAlpha = a * .5; el(h.x + h.d * 4, h.y - .6, 2.4, .5, "#e8fbff", 0, 0); } } c.globalAlpha = 1; }
  function maceta(x, y, n) { if (A.hay("maceta")) { softShadow(x + 2, y + 14, 17, 6, .45); A.pon("maceta", x, y + 18, 36, .5, 1); return; } softShadow(x + 2, y + 13, 15, 5, .4); for (let i = -2; i < 3; i++) shape(`M${x} ${y} Q${x + i * 5} ${y - 12} ${x + i * 7} ${y - 19 + Math.abs(i) * 3}`, null, 3, "#2f8f55"); [[-10, -14], [0, -21], [9, -15], [-4, -11], [5, -9]].forEach(([a, b], i) => { for (let q = 0; q < 5; q++) el(x + a + Math.cos(q * 1.257) * 2.8, y + b + Math.sin(q * 1.257) * 2.8, 2.2, 2.2, ["#ff6f7d", "#ffd34d", "#ffffff"][(i + n) % 3], 0, .7); el(x + a, y + b, 1.6, 1.6, "#f29a1f", 0, 0); }); shape(`M${x - 10} ${y - 2} h20 l-3 15 h-14 z`, hg(x - 10, x + 10, "#e87a4f", "#b34a2c"), 1.7); caja(x - 11.5, y - 5, 23, 5, 2, "#f08e62", 1.5); }
  function barril(x, y) { if (A.hay("barril")) { softShadow(x + 2, y + 16, 19, 6, .45); A.pon("barril", x, y + 20, 34, .5, 1); return; } softShadow(x + 2, y + 15, 17, 6, .42); shape(`M${x - 11} ${y - 14} Q${x - 16} ${y} ${x - 11} ${y + 14} Q${x} ${y + 18} ${x + 11} ${y + 14} Q${x + 16} ${y} ${x + 11} ${y - 14} Z`, hg(x - 15, x + 15, "#8a5426", "#d2914f", "#8a5426"), 1.8); shape(`M${x - 13} ${y - 6} q13 5 26 0 M${x - 13} ${y + 7} q13 5 26 0`, null, 2.6, "#5e6b78"); el(x, y - 14, 11, 4.4, "#2f8fae", 0, 1.6); pez(x - 1, y - 17, .62, 1, 1, 0, -.9); pez(x + 4, y - 16, .55, 0, 1, 0, -1.4); }

  // ---- Puestos (se mueven un poco al usarlos)
  const rebote = k => p.suave ? 0 : Math.sin(p.saltos[k] * Math.PI) * p.saltos[k];
  function conRebote(k, x, y, f) { const b = rebote(k); c.save(); c.translate(x, y); c.scale(1 + b * .05, 1 - b * .08); c.translate(-x, -y); f(); c.restore(); }
  function manivela(t) {
    const { x, y } = POS.red, r = p.red, gira = r.est === "recoge" ? -t * 15 : r.est === "vuela" ? t * 22 : 0; softShadow(x + 3, y + 21, 34, 9, .45);
    conRebote("red", x, y + 20, () => {
      if (A.hay("manivela")) {
        A.pon("manivela", x - 2, y + 22, 66, .5, 1); c.save(); c.translate(x - 25, y - 3); c.rotate(gira || .5); limb([0, 0, 0, 13], 3.6, "#7d8894", 2); el(0, 14, 4, 4, rg(-1, 12.6, 5, "#ff9c86", "#e5432d", "#8f1d12"), 0, 1.2); el(0, 0, 3, 3, "#c9d2da", 0, 1.1); c.restore();
        if (r.est === "lista") { c.save(); c.translate(x + 8, y - 15); O.red(0, 0, 21, MB.look(p.mejoras.red), { plano: .62, giro: .3 }); c.restore(); }
        caja(x - 30, y + 19, 62, 15, 5, "#fff3d6", 1.6); letra("MANIVELA", x + 1, y + 30.6, 11.5, INK, 0); return;
      }
      caja(x - 27, y + 6, 54, 14, 4, vg(y + 6, y + 20, "#b87b40", "#6d421d"), 1.9); [-20, 20].forEach(d => caja(x + d - 4, y - 19, 8, 30, 3, hg(x + d - 4, x + d + 4, "#c98d4e", "#7c4b20"), 1.7));
      caja(x - 17, y - 14, 34, 18, 5, vg(y - 14, y + 4, "#fff0c4", "#d6b375", "#a07f45"), 1.7); for (let i = -13; i < 16; i += 5) shape(`M${x + i} ${y - 13} q2.5 8 0 16`, null, 1.1, "#8a6a35");
      c.save(); c.translate(x - 26, y - 5); el(0, 0, 9, 9, "#8fa1b3", 0, 1.7); el(0, 0, 5.6, 5.6, "#cfdae4", 0, 1); c.rotate(gira); limb([0, 0, 0, -13], 3.4, "#5d6b7a", 2); el(0, -14, 3.6, 3.6, "#e5432d", 0, 1.4); c.restore();
      caja(x - 29, y + 19, 60, 14, 4, "#fff3d6", 1.5); letra("MANIVELA", x + 1, y + 30, 11, INK, 0);
      if (r.est === "lista") { c.save(); c.translate(x + 3, y - 23); c.globalAlpha = .98; O.red(0, 0, 15, MB.look(p.mejoras.red), { plano: .42 }); c.restore(); }
    });
  }
  function mesa(t) {
    const { x, y } = POS.mesa; softShadow(x + 4, y + 26, 50, 10, .45);
    conRebote("mesa", x, y + 24, () => {
      if (A.hay("mesa")) {
        A.pon("mesa", x, y + 28, 102, .5, 1); if (p.corte.length) { pez(x - 22, y - 17, .8, p.corte[0], 1, t); const s = Math.abs(Math.sin(t * 20)) * 9; c.save(); c.translate(x - 14, y - 23 - s); shape("M-1 0 h13 v8 q-10 1 -13 -2 z", hg(0, 12, "#ffffff", "#a9bbca"), 1.4); caja(11, 0, 9, 4, 1.6, "#5b3418", 1.2); c.restore(); }
        p.mesa.forEach((n, i) => { if (n) pila(x + 1 + i * 13.4, y - 13 - i % 2 * 5, n, 12, 3.7, Array(n).fill(i), .62); }); letra("MESA", x, y + 13, 12.5, "#fff6df", 3.4); return;
      }
      [-36, 36].forEach(d => caja(x + d - 4, y + 6, 8, 20, 2, "#7c4b20", 1.6)); caja(x - 44, y + 4, 88, 15, 4, vg(y + 4, y + 19, "#c78a4b", "#80501f"), 1.8); caja(x - 46, y - 18, 92, 25, 7, vg(y - 18, y + 7, "#fff1cf", "#e8c88e"), 1.9); caja(x - 41, y - 14, 38, 17, 3, vg(y - 14, y + 3, "#ffffff", "#dbe8ee"), 1.3);
      if (p.corte.length) { pez(x - 22, y - 7, .95, 1, 1, t); const s = Math.abs(Math.sin(t * 20)) * 9; c.save(); c.translate(x - 13, y - 13 - s); shape("M-1 0 h13 v8 q-10 1 -13 -2 z", hg(0, 12, "#ffffff", "#a9bbca"), 1.4); caja(11, 0, 9, 4, 1.6, "#5b3418", 1.2); c.restore(); } else { shape(`M${x - 35} ${y - 7} h14 v5 q-10 1 -14 -1.6 z`, hg(x - 35, x - 21, "#ffffff", "#a9bbca"), 1.3); caja(x - 21, y - 7.4, 10, 3.6, 1.6, "#5b3418", 1.1); }
      c.save(); c.translate(x, y); hoja("mesa", 48, 20, 96, 42, 5, () => { const r = azar(61); for (let i = 0; i < 12; i++) shape(`M-44 ${(-16 + i * 1.9).toFixed(1)} q30 ${(r() * 2 - 1).toFixed(1)} 88 0`, null, .4, "#9b6b2e4d"); for (let i = 0; i < 9; i++) shape(`M-42 ${(6 + i * 1.5).toFixed(1)} q30 ${(r() * 1.6 - .8).toFixed(1)} 84 0`, null, .4, i % 2 ? "#ffe2b855" : "#3a1c0855"); shape("M-38 -10 l20 4 M-34 -5 l22 2 M-30 -12 l12 6", null, .5, "#8fa3b266"); }); c.restore();
      p.mesa.forEach((n, i) => { if (n) pila(x + 2 + i * 13, y - 4 - i % 2 * 4 + 4, n, 12, 3.7, Array(n).fill(i), .6); });
      letra("MESA", x, y + 16, 11.5, "#fff6df", 3);
    });
  }
  function puesto(k, texto, colores, w) {
    const { x, y } = POS[k]; softShadow(x + 4, y + 30, w / 2 + 12, 10, .45);
    conRebote(k, x, y + 28, () => {
      if (A.hay(k)) { A.pon(k, x, y + 32, k === "caja" ? 100 : 114, .5, 1); letra(texto, x, y + 16, 18, "#fff", 4.6); return; }
      caja(x - w / 2, y - 4, w, 34, 5, vg(y - 4, y + 30, colores[0], colores[1]), 2); for (let i = 1; i < w / 18; i++) limb([x - w / 2 + i * 18, y + 2, x - w / 2 + i * 18, y + 28], 1.1, "#00000026"); caja(x - w / 2 - 5, y - 17, w + 10, 18, 6, vg(y - 17, y + 1, "#fff6e0", "#ecd1a0"), 2); limb([x - w / 2 + 2, y - 13.4, x + w / 2 - 2, y - 13.4], 1.6, "#ffffffcc");
      c.save(); c.translate(x, y); hoja("puesto" + k, w / 2 + 6, 18, w + 12, 50, 5, () => { const r = azar(w); c.beginPath(); c.roundRect(-w / 2, -4, w, 34, 5); c.save(); c.clip(); for (let i = 0; i < 60; i++) { const gx = -w / 2 + r() * w; shape(`M${gx.toFixed(1)} 1 q${(r() * 2 - 1).toFixed(1)} 14 0 29`, null, .4, r() < .6 ? "#00000033" : "#ffffff33"); } grano(260, -w / 2, 0, w, 30, r, "#ffffff22", "#00000022", .8); c.fillStyle = vg(1, 9, "#00000066", "#00000000"); c.fillRect(-w / 2, 0, w, 9); c.restore(); for (let i = 0; i < 9; i++) shape(`M${-w / 2 - 2} ${(-15 + i * 1.7).toFixed(1)} q${w / 3} ${(r() * 2 - 1).toFixed(1)} ${w + 4} 0`, null, .4, "#9b6b2e55"); }); c.restore();
      letra(texto, x, y + 22, 18, "#fff", 4.4);
    });
  }
  function servir() { puesto("servir", "SERVIR", ["#35c3b4", "#12786f"], 104); const { x, y } = POS.servir; if (A.hay("servir")) return; el(x - 40, y - 8, 7.6, 2.6, "#b98a2a", 0, 1.2); shape(`M${x - 46.5} ${y - 9} a6.5 6.5 0 0 1 13 0 z`, hg(x - 47, x - 33, "#ffe79a", "#d8a022"), 1.4); el(x - 40, y - 16.4, 1.7, 1.7, "#fff0b0", 0, 1); }
  function cajaDinero(t) {
    puesto("caja", "CAJA", ["#ff9238", "#c2500b"], 86); const { x, y } = POS.caja; if (!A.hay("caja")) conRebote("caja", x, y, () => { caja(x - 38, y - 30, 28, 20, 4, vg(y - 30, y - 10, "#5d7690", "#2c3e55"), 1.7); caja(x - 34, y - 27, 20, 7, 2, "#c9f7cf", 1.1); for (let i = 0; i < 6; i++) el(x - 32 + i % 3 * 8, y - 16.6 + (i / 3 | 0) * 4, 1.7, 1.3, "#f4e6c2", 0, 0); });
    if (A.hay("billetes")) { if (p.caja > 0) { const n = Math.min(5, Math.ceil(p.caja / 22)); for (let i = 0; i < n; i++) A.pon("billetes", x + 4, y - 12 - i * 5, 30, .5, .7); if (p.caja > 70) A.pon("monedas_torre", x + 33, y - 2, 24 + Math.min(8, p.caja / 40), .5, 1); else A.pon("monedas", x + 33, y - 3, 18 + Math.min(12, p.caja / 6), .5, 1); letra(`$${p.caja}`, x + 14, y - 30 - n * 5, 16, "#d8ffc9", 4.4); } return; }
    if (p.caja > 0) { const n = Math.min(9, Math.ceil(p.caja / 12)); for (let i = 0; i < n; i++) { caja(x - 4, y - 14 - i * 4.4, 28, 8, 2, vg(y - 14 - i * 4.4, y - 6 - i * 4.4, "#8fe0a5", "#3f9f66"), 1.4); el(x + 10, y - 10 - i * 4.4, 3, 2.2, "#e4ffe6", 0, .8); } for (let i = 0; i < Math.min(5, n); i++) el(x + 32, y - 9 - i * 3, 6, 3, "#ffd34d", 0, 1.3); letra(`$${p.caja}`, x + 10, y - 22 - n * 4.4, 15, "#d8ffc9", 4); }
  }
  function tienda(t) {
    const sin = p.juego === "calma" || p.juego === "aves" || p.juego === "reto" || p.juego === "torneo"; // en estos modos se ven, pero no se compran
    for (const m of MB.tienda()) {
      const k = m.clave, n = p.mejoras[k], lleno = n >= m.max, coste = MB.coste(m), puede = !sin && !lleno && p.banco >= coste, carga = p.compra.clave === k ? p.compra.t / (p.compra.seguidas ? .42 : 1) : 0;
      if (puede) { const b = .5 + Math.sin(t * 4) * .5; caja(m.x - 30, m.y - 29, 60, 60, 8, null, 2.6 + b * 1.4, "#ffd34d"); }
      c.save(); c.translate(m.x, m.y - 7 - (puede && !p.suave ? Math.abs(Math.sin(t * 3 + m.x)) * 2.4 : 0)); c.scale(.84, .84); c.globalAlpha = lleno || puede || sin && n ? 1 : sin ? .3 : .72; O.icono(k, MB.look(lleno || sin ? n : n + 1), t); c.restore();
      if (!sin) {
      caja(m.x - 25, m.y + 11, 50, 16, 5, lleno ? "#35b46e" : puede ? "#ffd34d" : "#fff3d6", 1.6); if (carga > 0) { c.save(); c.beginPath(); c.roundRect(m.x - 25, m.y + 11, 50, 16, 5); c.clip(); c.fillStyle = "#35b46e"; c.fillRect(m.x - 25, m.y + 11, 50 * Math.min(1, carga), 16); c.restore(); caja(m.x - 25, m.y + 11, 50, 16, 5, null, 1.6); }
      letra(lleno ? "MÁX" : `$${MB.mil(coste)}`, m.x, m.y + 24, 13, lleno ? "#fff" : INK, 0); }
      else { const usa = n && (k !== "ayudante" || p.juego === "reto"); caja(m.x - 25, m.y + 11, 50, 16, 5, usa ? "#cdeee0" : "#e6dcc4", 1.6); letra(usa ? "EN USO" : n ? "DESCANSA" : "LUEGO", m.x, m.y + 23, usa || !n ? 11 : 8.6, INK, 0); }
      caja(m.x - 25, m.y - 38, 50, 16, 7, "#1b2a41", 0); if (n && !lleno) { caja(m.x - 21, m.y - 25.4, 42, 2.4, 1.2, "#5b6b84", 0); if (n % 10) caja(m.x - 21, m.y - 25.4, 4.2 * (n % 10), 2.4, 1.2, "#ffd34d", 0); } letra(n ? `Nv ${n}` : "NUEVO", m.x, m.y - (n && !lleno ? 27.6 : 26), 11, n ? "#ffe58a" : "#9dffbf", 0); // nivel que tienes y cuánto falta para el dibujo nuevo
    }
  }
  // Cartel al acercarse a una mejora
  function cartel() {
    const m = MB.cercaMejora(); if (!m) return; const n = p.mejoras[m.clave], lleno = n >= m.max, falta = lleno ? 0 : MB.coste(m) - p.banco, d = lleno ? [] : m.datos(n + 1), a = m.datos(n);
    const w = 226, x = T() ? (m.y < 150 ? 359 : 423) : Math.min(W - w - 6, Math.max(6, m.x - w / 2)), y = T() ? m.y - 30 : 226; caja(x, y + 3, w, 62, 11, "#1b2a4155", 0); if (!T()) shape(`M${m.x - 8} ${y + 60} L${m.x} ${y + 72} L${m.x + 8} ${y + 60} Z`, "#fff8e6", 2); else if (m.x - x - w < 50) shape(`M${x + w - 2} ${y + 22} L${x + w + 10} ${y + 30} L${x + w - 2} ${y + 38} Z`, "#fff8e6", 2); caja(x, y, w, 62, 11, "#fff8e6", 2.2);
    const sig = MB.look(n + 1) > MB.look(n) || !n; letra(lleno ? m.niveles[9] : !n ? m.niveles[0] : sig ? `¡${m.niveles[MB.look(n + 1)]}!` : `${m.niveles[MB.look(n)]}`, x + w / 2, y + 18, 15, sig ? "#c2380f" : INK, 0); c.font = "800 12.5px ui-rounded, system-ui, sans-serif"; c.textAlign = "center"; c.fillStyle = "#3c4d66";
    const dif = lleno ? -1 : Math.max(0, d.findIndex((q, i) => q[1] !== a[i][1])); c.fillText(lleno ? "Ya tienes la mejor" : !n ? m.notas[0] : `Nivel ${n} → ${n + 1}. ${d[dif][0]}: ${a[dif][1]} → ${d[dif][1]}${d[dif][3]}`.replace(/(\d)\.(\d)/g, "$1,$2"), x + w / 2, y + 35, w - 14); c.fillStyle = falta > 0 ? "#b3261e" : "#17693f"; c.fillText(lleno ? "Nivel máximo" : falta > 0 ? `Te faltan $${MB.mil(falta)}` : p.compra.hecho === m.clave ? "Sal y vuelve para seguir" : "Quédate aquí para subir", x + w / 2, y + 52);
  }

  // ---- Mar vivo
  function mar(t) {
    const { x0, x1 } = V, A = x1 - x0; c.save(); c.beginPath(); c.rect(x0, HZ, A, ORILLA - HZ + 4); c.clip();
    if (!enc.pat) enc.pat = c.createPattern(cau, "repeat"); c.fillStyle = enc.pat;
    for (const [s, vx, vy, a] of MB.arte.lista ? [[1.15, 7, 3, .13], [.72, -9, 2, .07]] : [[1.15, 7, 3, .2], [.72, -9, 2, .13]]) { c.save(); c.globalAlpha = a; const dx = (t * vx) % (128 * s), dy = (t * vy) % (128 * s); c.translate(dx, dy); c.scale(s, s); c.fillRect((x0 - dx) / s, (112 - dy) / s, A / s, (ORILLA - 108) / s); c.restore(); }
    for (let i = 0; i < 26; i++) { const k = i / 26, y = HZ + 5 + k * k * 215, w = 5 + k * 20, x = (((i * 97.3 + t * (3 + k * 9) - (V.cam || 0)) % (A + 60)) + A + 60) % (A + 60) + x0 - 30; c.globalAlpha = (.28 + .3 * Math.sin(t * 1.6 + i * 2)) * (MB.arte.lista ? .55 : 1); if (c.globalAlpha <= .05) continue; c.lineWidth = .8 + k * 1.3; c.strokeStyle = "#ffffff"; c.lineCap = "round"; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w / 2, y - 2 - k * 2.4, x, y); c.quadraticCurveTo(x + w / 2, y + 1.6 + k * 1.6, x + w, y); c.stroke(); }
    for (let i = 0; i < 13; i++) { const y = HZ + 3 + i * 6.2, b = Math.sin(t * 3 + i * 1.9); if (b > 0) { c.globalAlpha = b * .7 * (1 - i / 15); el(SOL() + Math.sin(i * 5.1 + t * .6) * (5 + i * 2.6), y, 3 + i * .9, .9 + i * .06, "#fffbe0", 0, 0); } }
    c.globalAlpha = 1; c.restore();
  }
  // En pantalla ancha, dos filas de boyas marcan hasta dónde llega la red
  function boyas(t) {
    if (V.x0 > -60) return; for (const x of [-16, W + 16]) { c.lineWidth = 1.4; c.strokeStyle = "#fff6df99"; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x + Math.sin(t + i) * 1.5, 92 + i * 23); c.stroke(); for (let i = 0; i < 9; i++) { const y = 92 + i * 23 + Math.sin(t * 1.6 + i) * 1.2, r = 3 + i * .32, X = x + Math.sin(t + i) * 1.5; c.globalAlpha = .3; el(X, y + r, r * 1.5, r * .5, "#06303f", 0, 0); c.globalAlpha = 1; el(X, y, r, r, i % 2 ? "#fffaf0" : "#e8502c", 0, 1.1); } }
  }
  function orilla(t) {
    const { x0, x1 } = V; for (const [d, k, a, v] of A.lista ? [[5, "#8a6a3c", .28, .9], [3, "#dff6f4", .4, 1.1], [0, "#ffffff", .62, 1.1]] : [[7, "#d8b77a", .5, .9], [3, "#ffffff", .5, 1.1], [0, "#ffffff", .95, 1.1]]) { const s = Math.sin(t * v) * 3 + d; c.globalAlpha = a; c.fillStyle = k; c.beginPath(); c.moveTo(x0, ORILLA - 5 + s); for (let x = x0; x <= x1 + 24; x += 24) c.quadraticCurveTo(x + 12, ORILLA + 7 + s + Math.sin(x * .05 + t * 1.3) * 3, x + 24, ORILLA - 1 + s + Math.sin((x + 24) * .09 + t) * 2.4); c.lineTo(x1 + 24, ORILLA - 12 + s * .3); for (let x = x1 + 24; x >= x0; x -= 24) c.quadraticCurveTo(x - 12, ORILLA - 5 + s * .5 + Math.sin(x * .07 + t) * 2, x - 24, ORILLA - 9 + s * .5); c.closePath(); c.fill(); } c.globalAlpha = 1;
  }
  function ondas() { for (const o of p.ondas) { const k = o.t, r = o.r * (.35 + k * 1.15); c.globalAlpha = (1 - k) * .8; c.lineWidth = 2.6 * (1 - k) + .5; c.strokeStyle = "#f2fdff"; c.beginPath(); c.ellipse(o.x, o.y, r, r * .55, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }

  // Corona de agua cuando la red cae: espuma en el centro y columnas que suben y caen
  function coronas(delante) { for (const o of p.coronas) {
    const k = o.t, sube = Math.sin(Math.min(1, k * 1.15) * Math.PI), N = 22, R = o.r * (.72 + k * .5); if (!delante) { c.globalAlpha = (1 - k) * .75; el(o.x, o.y, o.r * (.6 + k * .7), o.r * (.38 + k * .4), rg(o.x, o.y, o.r * (.6 + k * .7), "#ffffff", "#e6fbffaa", "#e6fbff00"), 0, 0); c.globalAlpha = 1; }
    for (let i = 0; i < N; i++) { const a = i / N * TAU + Math.sin(i * 5.1) * .1, s = Math.sin(a), z = Math.abs(Math.sin(i * 7.3)), h = o.r * o.k * (.3 + .62 * z) * sube; if (s > 0 !== delante || h < 2) continue; const x = o.x + Math.cos(a) * R, y = o.y + s * R * .6, w = o.r * (.1 + .09 * z), inc = Math.cos(a) * h * .42, px = x + inc, py = y - h, q = w * (.22 + k * .2);
      c.globalAlpha = Math.min(1, (1 - k) * 1.5) * .82; c.beginPath(); c.moveTo(x - w * 1.5, y + 2); c.bezierCurveTo(x - w * .3, y - h * .12, px - q * 2, py + h * .4, px - q, py); c.arc(px, py, q, Math.PI, 0); c.bezierCurveTo(px + q * .6, py + h * .45, x + w * .5, y - h * .1, x + w * 1.5, y + 2); c.closePath(); c.fillStyle = vg(y - h, y + 2, "#ffffff", "#e9fbffdd", "#9fe3ee66"); c.fill();
      for (let u = 1; u < 4; u++) { const g = k * (1 + u * .5) + z * .3, v = u * 2.1 + i; el(px + Math.cos(a) * o.r * .3 * g + Math.sin(v) * 3, py - h * .25 * u * (1 - k) + k * k * 22, 1.1 + (3 - u) * .55, 1.3 + (3 - u) * .6, o.n > 1 && (i + u) % 3 === 0 ? MB.BRILLO.red[o.n] : "#ffffff", 0, 0); } }
    if (delante) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; c.globalAlpha = (1 - k) * .85; el(o.x + Math.cos(a) * R * 1.04, o.y + Math.sin(a) * R * .62, 3.2 + 2.6 * Math.abs(Math.sin(i * 3.7)), 2 + 1.5 * Math.abs(Math.sin(i * 3.7)), "#ffffff", 0, 0); }
    c.globalAlpha = 1; } }

  // ---- Lanzamiento
  function cuerda(x0, y0, x1, y1, comba, tiembla) { c.lineCap = "round"; for (const [w, k] of [[5, INK], [2.8, "#f6e3b4"]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + tiembla, (y0 + y1) / 2 + comba, x1, y1); c.stroke(); } }
  // Plomos: cuelgan del borde, van un poco por detrás del giro y tiran de la red hacia abajo
  const PLOMO = [["#c3c9cf", "#6c757e", "#2f353b"], ["#fff2b0", "#e0a526", "#7d4f07"], ["#ffffff", "#e6e0ea", "#8f8496"], ["#c8ffdc", "#2f9f68", "#0f4a2f"], ["#e6f8ff", "#3fa9ea", "#114a7d"], ["#fff6c8", "#efb62f", "#8a5a08"]];
  function plomos(x, y, R, F, giro, cae, n) {
    const N = 14, m = PLOMO[Math.max(0, n - 4)]; for (let i = 0; i < N; i++) { const a = giro + i / N * TAU, b = a - .16 * cae, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R * F, X2 = x + Math.cos(b) * R * (1 + .1 * cae), Y2 = y + Math.sin(b) * R * F * (1 + .1 * cae) + 5 + cae * 7; c.lineWidth = 1.4; c.strokeStyle = "#3a2a1acc"; c.beginPath(); c.moveTo(X, Y); c.lineTo(X2, Y2); c.stroke(); el(X2, Y2, 3.3, 3.9, rg(X2 - 1, Y2 - 1.6, 4.6, ...m), 0, .9); }
  }
  const presos = (R, F, t, fuera) => { const r = p.red; r.presos.forEach((f, i) => { const v = fuera ? 23 : 17, s = Math.sin(t * v + i * 2.3), g = fuera ? 5 : 2, k = R / MB.radioRed(); pez((f.rx || 0) * MB.radioRed() * k * .84, (f.ry || 0) * MB.radioRed() * k * .7 + Math.abs(s) * g, f.tam * .92, f.tipo, i % 2 ? -1 : 1, t * 2.4, s * (fuera ? .8 : .5)); }); if (r.raro >= 0) { const q = A.mar("raro" + r.raro); c.save(); c.globalCompositeOperation = "lighter"; c.drawImage(halo, -34, -34, 68, 68); c.restore(); if (A.hay(q)) { c.save(); c.rotate(Math.sin(t * 9) * .16); A.pon(q, 0, 0, 52); c.restore(); } } };
  function red(t) {
    const r = p.red, n = MB.look(p.mejoras.red), R = MB.radioRed(), W0 = POS.red; if (r.est === "lista" || r.est === "rota") return; const ang = Math.atan2(W0.y - r.y, W0.x - r.x);
    if (r.est === "vuela") { // sale recogida, gira, los plomos la abren de golpe y cae plana
      const en = k => { const u = Math.max(0, Math.min(1, (k - .2) / .5)); return { ab: .24 + .76 * (1 - Math.pow(1 - u, 2.6)) * (1 + .07 * Math.sin(u * Math.PI)), giro: 9 * (1 - Math.pow(1 - k, 1.7)), plano: .42 + .42 * k, u }; }, k = Math.min(1, r.t / MB.VUELO), e = en(k), sx = W0.x, sy = W0.y;
      c.globalAlpha = .14 + .18 * k; el(r.x, r.y, R * e.ab, R * e.ab * .6, "#0b3850", 0, 0); c.globalAlpha = 1;
      if (!p.suave) for (const d of [.13, .07]) { const q = Math.max(0, k - d), g = en(q); if (q <= 0) continue; c.globalAlpha = .2 - d; O.red(sx + (r.tx - sx) * q, sy + (r.ty - sy) * q - Math.sin(Math.pow(q, .8) * Math.PI) * 78, R, n, { abierta: g.ab, giro: g.giro, plano: g.plano }); c.globalAlpha = 1; } // estela
      cuerda(W0.x, W0.y - 12, r.x, r.y - r.alto + R * e.ab * e.plano * .8, -34 * (1 - k), Math.sin(t * 22) * 12 * (1 - k)); O.red(r.x, r.y - r.alto, R, n, { abierta: e.ab, giro: e.giro, plano: e.plano }); plomos(r.x, r.y - r.alto, R * e.ab * 1.02, e.plano, e.giro, e.u, n);
      if (n > 4) { c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) { const a = e.giro * 1.2 + i * .7, q = R * e.ab * 1.08; c.globalAlpha = .5 + .5 * Math.sin(t * 20 + i); el(r.x + Math.cos(a) * q, r.y - r.alto + Math.sin(a) * q * e.plano, 2.6, 2.6, MB.BRILLO.red[n], 0, 0); } c.restore(); }
    } else if (r.est === "hunde") { // se hunde: el borde baja primero y el centro hace una cúpula
      const k = Math.min(1, r.t / MB.HUNDE), cie = 1 - k * .1; c.globalAlpha = .5; el(r.x, r.y + 5, R * 1.02, R * .8, "#0a3a55", 0, 0); c.globalAlpha = 1; for (let i = 0; i < 2; i++) { const q = (k + i * .5) % 1; c.globalAlpha = (1 - q) * .7; c.lineWidth = 3 * (1 - q) + .6; c.strokeStyle = "#f2fdff"; c.beginPath(); c.ellipse(r.x, r.y, R * (1 + q * .3), R * (.84 + q * .24), 0, 0, TAU); c.stroke(); }
      c.globalAlpha = 1; cuerda(W0.x, W0.y - 12, r.x + Math.cos(ang) * R * .8, r.y + Math.sin(ang) * R * .6, 30 * (1 - k), 0); O.red(r.x, r.y + k * 5, R, n, { abierta: cie, giro: 9, plano: .84, saco: 3 + k * 11, agua: true, dentro: (a, F) => presos(a, F, t, false) }); c.globalAlpha = .34 * k; el(r.x, r.y + k * 5, R * cie * 1.05, R * cie * .88, "#1c86a8", 0, 0); c.globalAlpha = 1;
    } else { // vuelve pesada, a tirones, con los peces moviéndose dentro
      const k = Math.min(1, r.t / MEJORAS.red.recogida(p.mejoras.red)), cie = .9 - Math.min(1, k / .5) * .3, peso = r.presos.length / MB.maxRed(), agua = MB.esMar(r.x, r.y), tiron = p.suave ? 0 : Math.sin(t * 15), mov = p.suave ? 0 : Math.sin(t * 34) * peso * 1.8, x = r.x + Math.cos(ang) * tiron * (1 + peso * 3) + mov, y = r.y + Math.sin(ang) * tiron * (1 + peso * 3), q = R * cie;
      if (agua) { c.lineCap = "round"; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.globalAlpha = .55 - i * .15; c.lineWidth = 4 - i; c.strokeStyle = "#f2fdff"; const a = ang + Math.PI + s * (.42 + i * .13), l = q * (1.5 + peso * .6 + i * .35); c.beginPath(); c.moveTo(x + Math.cos(ang + s * 1.7) * q * .9, y + Math.sin(ang + s * 1.7) * q * .7); c.quadraticCurveTo(x + Math.cos(a) * l * .6, y + Math.sin(a) * l * .5 + Math.sin(t * 9 + i) * 2, x + Math.cos(a) * l, y + Math.sin(a) * l * .8); c.stroke(); } for (let i = 0; i < 12; i++) { const a = ang + (i / 11 - .5) * 2.2; c.globalAlpha = .75; el(x + Math.cos(a) * q * 1.04, y + Math.sin(a) * q * .8, 3 + 2.4 * Math.abs(Math.sin(t * 9 + i * 2)), 2 + Math.abs(Math.sin(t * 9 + i * 2)), "#ffffff", 0, 0); } c.globalAlpha = 1; }
      else { softShadow(x, y + q * .8, q, 12, .42); for (let i = 0; i < 8; i++) { const g = (t * 2.2 + i * .37) % 1; c.globalAlpha = 1 - g; el(x + Math.sin(i * 2.4) * q * .8, y + q * .5 + g * 26, 1.5, 2.6, "#d9f6ff", 0, 0); } c.globalAlpha = 1; } // chorrea
      cuerda(W0.x, W0.y - 12, x + Math.cos(ang) * q * .9, y + Math.sin(ang) * q * .7, 2 + (1 - k) * 4, Math.sin(t * 60) * peso * 2.4);
      O.red(x, y, R, n, { abierta: cie, giro: 9, saco: 12 + peso * 18 + (agua ? 0 : 4), agua, estira: .1 + peso * .14 + tiron * .03, angulo: ang, dentro: (a, F) => presos(a, F, t, !agua) }); plomos(x, y + 5 + peso * 6, q * .98, .84, 9, .35, n);
    }
    if (n >= 8 && r.est !== "vuela" && !p.suave) { c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 3; i++) { const a = Math.floor(t * 14 + i * 5) * 2.1, x = r.x + Math.cos(a) * R * .8, y = r.y + Math.sin(a) * R * .6; shape(`M${x.toFixed(1)} ${y.toFixed(1)} l7 -6 l-1 7 l8 -5`, null, 2, MB.BRILLO.red[n]); } c.restore(); }
  }
  function cuantos() { const r = p.red; if (r.est !== "recoge" || !r.presos.length) return; const n = r.presos.length, m = MB.maxRed(), y = r.y - MB.radioRed() * .62 - 12, x = Math.max(34, r.x); caja(x - 27, y - 13, 54, 21, 10.5, n >= m ? "#ffd34d" : "#fff8e6", 1.9); letra(`${n}/${m}`, x, y + 3.6, 15, INK, 0); }
  function roto(t) { const r = p.red; if (r.est !== "rota") return; const { x, y } = POS.red, k = 1 - r.rota / (r.dura || 4); caja(x - 26, y - 47, 56, 20, 9, "#b3261e", 1.8); caja(x - 21, y - 34, 46, 4, 2, "#00000044", 0); caja(x - 21, y - 34, 46 * k, 4, 2, "#ffe58a", 0); letra(`¡ROTA! ${Math.ceil(r.rota)}`, x + 2, y - 36.5, 11, "#fff", 0); }
  function mira(t) {
    const d0 = p.apuntando; if (!d0) return; const s0 = MB.soplo(), a = s0 ? { x: MB.agua(d0.x + s0, d0.y).x, y: d0.y } : d0; if (s0) { c.lineWidth = 4; c.lineCap = "round"; c.strokeStyle = "#bff3ff"; const u = s0 > 0 ? 1 : -1; c.beginPath(); c.moveTo(d0.x, d0.y); c.lineTo(a.x - u * 6, a.y); c.moveTo(a.x - u * 13, a.y - 6); c.lineTo(a.x - u * 6, a.y); c.lineTo(a.x - u * 13, a.y + 6); c.stroke(); } const R = MB.radioRed(), o = POS.red, d = 1 + Math.sin(t * 9) * .025; c.setLineDash([3, 8]); c.lineDashOffset = -t * 26; c.lineWidth = 3; c.strokeStyle = "#ffffffdd"; c.beginPath(); c.moveTo(o.x, o.y - 14); c.quadraticCurveTo((o.x + a.x) / 2, Math.min(o.y, a.y) - 46, a.x, a.y); c.stroke(); c.setLineDash([12, 7]); c.lineWidth = 3.4; c.beginPath(); c.ellipse(a.x, a.y, R * d, R * d * .84, 0, 0, TAU); c.fillStyle = "#ffffff22"; c.fill(); c.stroke(); c.setLineDash([]); el(a.x, a.y, 3.4, 3.4, "#ffd34d", 0, 1.4);
    const pide = MB.piden(), dentro = p.peces.filter(f => MB.dist(f, a) < R), n = Math.min(MB.maxRed(), dentro.length); dentro.forEach(f => { if (pide[f.tipo] > MB.hay(f.tipo)) { c.lineWidth = 2.4; c.strokeStyle = "#5dff9b"; c.beginPath(); c.ellipse(f.x, f.y, 19, 13, 0, 0, TAU); c.stroke(); } }); letra(n, a.x, a.y - R * .84 - 9, 20, n >= MB.maxRed() ? "#ffe58a" : "#fff", 4.6);
  }

  function guia(t) { // dónde ir ahora
    const s = MB.parada(), S = SITIO[s.clave], ok = MB.dist(p.jug, s.p) < s.r, x = S.x, y = S.y + 32; if (ok) { c.globalAlpha = .6; c.lineWidth = 3.6; c.strokeStyle = "#5dff9b"; c.beginPath(); c.ellipse(p.jug.x, p.jug.y + 32, 27, 11, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; return; }
    const ax = p.jug.x, ay = p.jug.y + 32, d = Math.hypot(x - ax, y - ay); for (let i = (t * 44) % 19 + 22; i < d - 12; i += 19) { const X = ax + (x - ax) * i / d, Y = ay + (y - ay) * i / d; el(X, Y, 4.2, 2.8, "#fffdf0", 0, 1.3); } c.globalAlpha = .9; c.lineWidth = 3.6; c.strokeStyle = "#ffd34d"; c.beginPath(); const q = 1 + Math.sin(t * 6) * .07; c.ellipse(x, y, 27 * q, 11 * q, 0, 0, TAU); c.stroke(); c.globalAlpha = 1;
  }
  function guiaTexto(t) {
    if (!T() && p.textos.some(u => u.fijo && u.y > 262)) return; // en pantallas bajas, espera a que se vaya el aviso del día
    const s = MB.parada(), ok = MB.dist(p.jug, s.p) < s.r, w = c.font = `900 14px ${MB.LETRA}`, an = c.measureText(s.nombre).width + (ok ? 34 : 24); let x = SITIO[s.clave].x, y = MB.C.guia[s.clave] + (p.suave ? 0 : Math.sin(t * 6) * 3); if (s.clave === "mesa") { x = MB.C.guiaMesa; y -= Math.max(0, Math.max(...p.mesa) * 3.7 - 14); } else if (s.clave === "red" && MB.C.guiaRed) x = MB.C.guiaRed;
    if (ok) { x = p.jug.x; y = p.jug.y - (A.lista ? 104 : 98); } if (T()) y = Math.max(y, MB.techo); x = MB.clamp(x, an / 2 + 6 + (V.gran || T() ? V.x0 : 0), (V.gran || T() ? V.x1 : W) - an / 2 - 6); caja(x - an / 2, y - 13, an, 23, 11, ok ? "#1f9d59" : "#ffd34d", 2.1); if (!ok) shape(`M${Math.round(x) - 7} ${Math.round(y) + 9} h14 l-7 9 z`, "#ffd34d", 1.8); if (ok) shape(`M${Math.round(x - an / 2 + 9)} ${Math.round(y) - 1} l4 4 l7 -8`, null, 3, "#ffffff"); letra(s.nombre, x + (ok ? 8 : 0), y + 4, 14, ok ? "#fff" : INK, 0);
  }

  function banderines(t) { // cuerda de luces y banderines del muelle mejorado
    if (nivel < 1) return; const PO = [128, 186, 264, 328, 388], noche = 1 - Math.min(1, Math.max(0, p.tiempo) / 60);
    if (nivel >= 2) [128, 388].forEach(x => { caja(x - 2, 252, 4, 42, 1.5, "#5b3a1d", 1.4); caja(x - 6, 238, 12, 16, 3, "#ffefb0", 1.7); shape(`M${x - 8} 239 L${x} 230 L${x + 8} 239 Z`, "#2c3e55", 1.6); c.globalCompositeOperation = "lighter"; c.globalAlpha = .28 + noche * .6; c.drawImage(halo, x - 34, 212, 68, 68); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; });
    if (nivel >= 2) { const X0 = 128, X1 = 388, f = k => 254 + Math.sin(k * Math.PI) * 18 + Math.sin(t * 1.4 + k * 6) * .8; c.lineWidth = 1.6; c.strokeStyle = INK; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(X0 + (X1 - X0) * i / 20, f(i / 20)); c.stroke(); for (let i = 1; i < 14; i++) { const k = i / 14, x = X0 + (X1 - X0) * k, y = f(k) + 4; if (nivel >= 3 && i % 2) { shape(`M${Math.round(x) - 6} ${Math.round(y) - 4} h12 l-6 12 z`, ["#ff6f61", "#ffd34d", "#38c0c9", "#ffffff"][i % 4], 1.2); } else { el(x, y, 2.9, 3.7, "#fff0a8", 0, 1); c.globalAlpha = .25 + noche * .5; c.globalCompositeOperation = "lighter"; c.drawImage(halo, x - 11, y - 11, 22, 22); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; } } }
    else PO.slice(0, 4).forEach((a, i) => { const b = PO[i + 1]; for (let q = 1; q < 4; q++) { const k = q / 4, x = Math.round(a + (b - a) * k), y = Math.round(302 + Math.sin(k * Math.PI) * 7); shape(`M${x - 5} ${y} h10 l-5 ${10} z`, ["#ff6f61", "#ffd34d", "#38c0c9"][(i + q) % 3], 1.1); } });
  }
  function barca(t) { MB.adornosLejos(t); MB.obrasLejos(obras, t); if (nivel < 3 || obras >= 6) return; const y = 96 + Math.sin(t * 1.1) * 1.6; c.save(); c.translate(230, y); c.rotate(Math.sin(t * .9) * .03); c.scale(.7, .7); el(0, 13, 34, 4, "#0f5f7a55", 0, 0); shape("M2 -36 L2 0 M2 -36 Q24 -22 24 -5 L2 -5 Z", nivel === 4 ? "#ffd34d" : "#fff8ea", 1.7); shape("M0 -32 Q-14 -18 -15 -5 L0 -5 Z", "#ff6f61", 1.6); shape("M-32 0 H34 Q28 13 18 13 H-18 Q-28 12 -32 0 Z", vg(0, 13, "#ffffff", "#5b93c4"), 1.9); limb([-29, 3.4, 30, 3.4], 2.4, "#e5432d"); c.restore(); }

  function racha(t) { // racha de redes buenas: multiplica los puntos
    const m = MB.multi(); if (m < 2) return; const b = 1 + (p.brinco || 0) * .3 + Math.sin(t * 7) * .03; c.save(); c.translate(MB.C.fuego.x, MB.C.fuego.y); c.scale(b, b); shape("M0 -25 Q3 -15 11 -12 Q20 -6 17 6 Q13 17 0 17 Q-14 17 -17 6 Q-19 -4 -10 -11 Q-10 -5 -6 -4 Q-8 -16 0 -25 Z", vg(-25, 17, "#ffd34d", "#ff7a2e", "#e5321f"), 2.2); shape("M0 -9 Q7 -3 8 4 Q7 12 0 12 Q-8 12 -8 4 Q-6 -2 0 -9 Z", "#ffe58a", 0); letra("×" + m, 0, 9, 17, "#fff", 4.4); c.restore();
  }
  function particulas() {
    for (const a of p.particulas) {
      c.globalAlpha = Math.min(1, a.vida * 2.6);
      if (a.tipo === "gota") { const v = Math.hypot(a.vx, a.vy), k = Math.min(2.2, 1 + v / 190); el(a.x, a.y, a.r * k * .8, a.r * .75, a.color, Math.atan2(a.vy, a.vx), 0); }
      else if (a.tipo === "polvo") el(a.x, a.y, a.r * (2.2 - a.vida * 1.6), a.r * (1.6 - a.vida), a.color, 0, 0);
      else { c.save(); c.translate(a.x, a.y); c.rotate(a.giro * (a.tipo === "corazon" ? 0 : .7));
        if (a.tipo === "moneda" && A.hay("moneda")) { const v = Math.cos(a.giro * 1.6); if (Math.abs(v) < .72) { c.scale(v < 0 ? -1 : 1, 1); A.pon("moneda_lado", 0, 0, 12 * (.45 + Math.abs(v) * .8)); } else A.pon("moneda", 0, 0, 17); if (Math.sin(a.giro * 3) > .8) { c.globalCompositeOperation = "lighter"; el(-3, -4, 4, 4, rg(-3, -4, 4, "#ffffff", "#fff3b800"), 0, 0); c.globalCompositeOperation = "source-over"; } } else if (a.tipo === "corazon" && A.hay("corazon")) A.pon("corazon", 0, 0, 13); else if (a.tipo === "estrella") { c.scale(a.r / 3, a.r / 3); shape("M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4 Z", a.color, 0); } else if (a.tipo === "moneda") { el(0, 0, 5 * Math.abs(Math.cos(a.giro * 1.6)) + .8, 5, "#ffd34d", 0, 1.3); } else if (a.tipo === "corazon") shape("M0 5 Q-8 -1 -4.4 -5 Q-1.4 -7 0 -3 Q1.4 -7 4.4 -5 Q8 -1 0 5Z", a.color, 1.1); else if (a.tipo === "pluma") shape("M-6 0 Q0 -4 7 0 Q0 4 -6 0Z M-6 0 H5", a.color, .9); else shape("M-6 0 q3 -4 6 0 t6 0", null, 2, a.color); c.restore(); }
    } c.globalAlpha = 1;
  }
  function textos() { for (const a of p.textos) { const m0 = String(a.t).length * a.tam * .285, cabe = Math.min(1, (V.x1 - V.x0 - 12) / (2 * m0)), m = m0 * cabe, X = T() ? MB.clamp(a.x, V.x0 + m + 8, V.x1 - m - 8) : m ? MB.clamp(a.x, Math.min(200, V.x0 + m + 6), Math.max(200, V.x1 - m - 6)) : a.x, e = a.max - a.vida, s = p.suave ? 1 : e < .16 ? .5 + e / .16 * .68 : e < .28 ? 1.18 - (e - .16) / .12 * .18 : 1; c.globalAlpha = Math.min(1, a.vida * 2.4); c.save(); c.translate(X, a.y); c.scale(s * cabe, s * cabe); letra(a.t, 0, 0, a.tam, a.color, 5); c.restore(); } c.globalAlpha = 1; }
  function luces(t) { // los faroles alumbran la madera y dejan un reflejo roto en el agua
    if (nivel < 2) return; const a = .16 + (1 - Math.min(1, Math.max(0, p.tiempo) / 60)) * .5; c.save(); c.globalCompositeOperation = "lighter";
    if (T()) c.translate(MB.C.M, ALTO - 312); [128, 388].forEach((x, i) => { c.globalAlpha = a * .55; c.drawImage(halo, x - 85, 300, 170, 92); if (!T()) for (let k = 0; k < 6; k++) { const y = 288 - k * 11, s = Math.sin(t * 2.6 + k * 1.7 + i) * (2 + k * .7); c.globalAlpha = a * (.8 - k * .11); el(x + s, y, 13 - k * 1.3, 1.9, "#ffd98a", 0, 0); } });
    if (nivel >= 3) for (let i = 1; i < 7; i++) { c.globalAlpha = a * .22; c.drawImage(halo, 128 + i * 37 - 26, 306, 52, 34); } c.restore();
  }
  function luzDelDia() { // de la mañana al atardecer
    const k = 1 - Math.max(0, p.tiempo) / MB.DIA; if (k < .45 || p.modo === "inicio") return; const a = (k - .45) / .55; c.globalAlpha = a * .27; c.fillStyle = vg(V.y0, V.y1, "#ff7d5c", "#ff9a4d", "#7a4aa8"); c.globalCompositeOperation = "soft-light"; c.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0); c.globalCompositeOperation = "source-over"; c.globalAlpha = a * .13; c.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0); c.globalAlpha = 1;
  }

  // Portada: la animada está en portada.js. Aquí solo la imagen fija, por si el móvil no puede con la otra
  function portada() {
    if (MB.portada.pinta(p.suave)) return; B.usar(L); const I = A.img.portada, k = Math.max(V.w / I.width, V.h / I.height), w = I.width * k, h = I.height * k; L.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); L.drawImage(I, (V.w - w) / 2, (V.h - h) * .5, w, h);
  }
  MB.pintar = t => {
    if (p.modo === "inicio" && A.lista) { portada(); return; } MB.portada.esconde();
    if (V.gran !== !!p.puerto) encuadra(); grande = V.gran; camara(t);
    const k0 = MB.mar().clave + A.mar("faro") + (T() ? "-t" : ""); if (k0 !== marVisto) { marVisto = k0; fondo = capa(pintarFondo); }
    const n = MB.nivelMuelle(p.mejoras), o0 = MB.obras(), c0 = `${n}-${o0}-${k0}-${MB.pinturaPuesta()}`; if (c0 !== clave) { clave = c0; nivel = n; obras = o0; muelle = capa(pintarMuelle); }
    B.usar(L); L.setTransform(1, 0, 0, 1, 0, 0); const k = p.modo === "juega" ? p.temblor * p.temblor : 0, sx = Math.sin(t * 51) * 11 * k, sy = Math.sin(t * 69) * 8 * k, pint = i => { L.setTransform(1, 0, 0, 1, sx * V.dpr, sy * V.dpr); lamina(i); mundo(); }, lamina = i => { if (!V.estrecho) { L.drawImage(i, 0, 0, lienzo.width, lienzo.height); return; } const E = V.capa, s = V.dpr * V.esc * E.q; L.drawImage(i, E.q === 1 ? Math.round((V.x0 - E.x0) * s) : (V.x0 - E.x0) * s, 0, lienzo.width * E.q, i.height, 0, 0, lienzo.width, lienzo.height); }, mundo = () => L.setTransform(V.dpr * V.esc, 0, 0, V.dpr * V.esc, (V.ox + sx) * V.dpr, (V.oy + sy) * V.dpr);
    if (k > 0) lamina(fondo); pint(fondo); mar(t); barca(t);
    for (const f of p.peces) { if (f.x < V.x0 - 30 || f.x > V.x1 + 30) continue; const z = (f.y - 82) / 190, s = f.tam * (.68 + z * .42); if (f.oro && Math.sin(t * 5 + f.f) > .1) { c.globalAlpha = .6; c.drawImage(halo, f.x - 20, f.y - 20, 40, 40); c.globalAlpha = 1; } pez(f.x, f.y, s, f.tipo, f.vx > 0 ? 1 : -1, t + f.f, Math.sin(t * 1.4 + f.f) * .07, (.7 + z * .3) * (f.nace === undefined ? 1 : Math.min(1, f.nace))); } boyas(t);
    [...p.tibs].sort((a, b) => a.y - b.y).forEach(q => { MB.personajes.tiburon(t, q); MB.pintaHielo(q); if (q.aviso > 0) { const b = 1 + Math.sin(t * 18) * .1; c.save(); c.translate(q.x, q.y - 54); c.scale(b, b); shape("M0 -15 L15 11 H-15 Z", "#e5432d", 2.4); letra("!", 0, 8.4, 19, "#fff", 0); c.restore(); } else if (p.modo === "juega" && !q.loco) { const f = q.furia, w = 34; caja(q.x - w / 2, q.y - 41, w, 7, 3.5, "#14233acc", 0); caja(q.x - w / 2 + 1.2, q.y - 39.8, Math.max(4, (w - 2.4) * f), 4.6, 2.3, f > .75 ? "#ff3b24" : f > .45 ? "#ff9a2e" : "#ffd34d", 0); } }); // barra de enfado
    MB.pintaBarriles(t); if (V.gran) MB.alasMar(t); MB.pintaNiebla(t); ondas(); orilla(t); coronas(false); if (p.red.est === "hunde" || p.red.est === "recoge" && MB.esMar(p.red.x, p.red.y)) red(t); coronas(true); pint(muelle); MB.obrasVivas(obras, t, 1 - Math.min(1, Math.max(0, p.tiempo) / 45)); if (V.gran) MB.alasVivas(t); luces(t); racha(t); tienda(t); huellas(); guia(t);
    // delante o detrás según la altura
    const j = p.jug, tira = p.red.est === "recoge" && MB.cerca("red", 62) && !p.red.ayuda, cosas = [[POS.red.y + 24, () => manivela(t)], [POS.mesa.y + 26, () => mesa(t)], [POS.servir.y + 30, servir], [POS.caja.y + 30, () => cajaDinero(t)], ...(MB.nivel() >= 100 || MB.ensayo && MB.verEstatua ? [[MB.C.estatua.y, () => MB.pintaEstatua(MB.C.estatua.x, MB.C.estatua.y, t)]] : []), [j.y + 32, () => { c.save(); c.translate(j.x, j.y + 33); c.scale(GRANDE, GRANDE); c.translate(-j.x, -j.y - 33); O.pescador({ ...j, tira, botas: MB.look(p.mejoras.botas), bandeja: MB.look(p.mejoras.bandeja), traje: p.traje, dir: tira ? -1 : j.dir }, t); c.restore(); }]];
    if (p.mejoras.ayudante && p.juego !== "calma" && p.juego !== "aves" && p.juego !== "torneo") cosas.push([p.nico.y + 28, () => MB.personajes.ayudante(t)]); if (V.gran) MB.alasCosas(cosas, t); p.animales.forEach(a => cosas.push([a.y + (a.salto > 0 ? 30 : 0), () => MB.personajes.animal(a, t)])); cosas.sort((a, b) => a[0] - b[0]).forEach(x => x[1]()); if (MB.globoNico) { MB.globoNico(); MB.globoNico = null; }
    if (p.red.est === "vuela" || p.red.est === "recoge" && !MB.esMar(p.red.x, p.red.y)) red(t); cuantos(); roto(t); en(T() ? MB.C.M : 0, T() ? ALTO - 312 : 0, () => banderines(t));
    for (const v of p.vuelos) if (v.t > 0) { const q = v.t, x = v.x0 + (v.x1 - v.x0) * q, y = v.y0 + (v.y1 - v.y0) * q - Math.sin(q * Math.PI) * v.alto; pez(x, y, 1.05, v.f.tipo, 1, t * 3, q * 7); }
    if (V.gran) MB.pedidoBarco(t); MB.pintaGuirnalda(t); MB.adornosPlaya(t); MB.personajes.clientes(t); for (const m of new Set(p.aves.filter(b => b.est === "pica").map(b => b.meta))) { c.lineWidth = 4; c.strokeStyle = "#e5432d"; c.setLineDash([9, 6]); c.lineDashOffset = t * 40; c.beginPath(); c.ellipse(m.x, m.y, 54, 30, 0, 0, TAU); c.stroke(); c.setLineDash([]); } [...p.aves].sort((a, b) => a.y - b.y).forEach(b => MB.personajes.ave(b, t));
    if (p.jug.carga > 0) letra(p.jug.carga, j.x + (tira ? -1 : j.dir) * 28 * GRANDE, j.y + 33 - (47 + Math.min(5, p.jug.carga > 4 ? Math.ceil(p.jug.carga / 2) : p.jug.carga) * 4.6) * GRANDE, 16, "#fff", 4);
    luzDelDia(); MB.pintaClima(t); MB.personajes.jefe(t); MB.pintaAyudas(); mira(t); particulas(); if (p.modo === "juega") { guiaTexto(t); cartel(); MB.pintaMano(t); } if (V.gran) { MB.pintaFlechas(t); MB.mapita(); } textos(); if (V.gran) MB.tituloVuelo(t);
  };
  // Vista de todo el puerto en pequeño, para las tarjetas. Usa los mismos dibujos que la partida
  const vistas = {};
  MB.panorama = (g, w, h, t) => MB.dePie(() => {
    const G = MB.GRAN, e = w / (G.x1 - G.x0), y0 = 40, cl = `${MB.mar().clave}-${MB.pinturaPuesta()}-${w}-${h}`, antes = [V.x0, V.x1, V.y0, V.y1, nivel, obras, grande]; V.x0 = G.x0; V.x1 = G.x1; V.y0 = y0; V.y1 = y0 + h / e; nivel = Math.max(3, MB.nivelMuelle(p.mejoras)); obras = MB.OBRAS.length - 1; grande = true;
    if (!vistas[cl]) { const q = 3, k = nuevo(w * q, h * q), u = k.getContext("2d"); u.setTransform(e * q, 0, 0, e * q, -G.x0 * e * q, -y0 * e * q); B.con(u, () => { pintarFondo(); pintarMuelle(); }); vistas[cl] = k; }
    g.drawImage(vistas[cl], 0, 0, w, h); g.save(); g.scale(e, e); g.translate(-G.x0, -y0); const s = p.puerto, m = p.modo; p.puerto = false; p.modo = "postal"; MB.obrasLejos(obras, t); MB.alasMar(t); MB.obrasVivas(obras, t, .25); MB.alasVivas(t); const cosas = [[374, () => manivela(t)], [474, () => mesa(t)], [578, servir], [578, () => cajaDinero(t)], [500, () => MB.pintaEstatua(210, 500, t)]]; MB.alasCosas(cosas, t); cosas.sort((a, b) => a[0] - b[0]).forEach(x => x[1]()); p.puerto = s; p.modo = m; g.restore();
    [V.x0, V.x1, V.y0, V.y1, nivel, obras, grande] = antes;
  });
})();

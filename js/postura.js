"use strict";
// PANTALLA: automática, vertical u horizontal. Decide la postura, gira el dibujo cuando el móvil no quiere girar
// y pasa los dedos a las medidas del juego. La opción se guarda aparte, sin tocar la partida guardada.
(() => {
  const CLAVE = "muelle_bravo_pantalla", OPCIONES = ["automatica", "vertical", "horizontal"], $ = id => document.getElementById(id); let opcion = OPCIONES[0], giro = 0, tam = { w: 0, h: 0 };
  try { const q = localStorage.getItem(CLAVE); if (OPCIONES.includes(q)) opcion = q; } catch (e) {}
  const tactil = () => !!window.matchMedia && matchMedia("(pointer:coarse)").matches;
  // Con el móvil tumbado, ¿su parte de arriba queda a la derecha?
  const alReves = () => { const o = window.screen && screen.orientation; return o && o.type ? o.type === "landscape-secondary" : window.orientation === -90; };
  const S = k => `var(--safe-area-inset-${k},env(safe-area-inset-${k},0px))`;
  // Qué lado de la pantalla queda arriba, a la derecha, abajo y a la izquierda del juego
  const LADOS = { 0: ["top", "right", "bottom", "left"], 1: ["right", "bottom", "left", "top"], "-1": ["left", "top", "right", "bottom"] };

  // Mide el hueco y coloca el marco. Devuelve las medidas del juego, si va tumbado y si algo ha cambiado de postura
  function mide() {
    const m = $("marco"), W = $("hueco").clientWidth, H = $("hueco").clientHeight; if (!W || !H) return null;
    const ancho = W / H > 1.05, tumbado = opcion === "automatica" ? ancho : opcion === "horizontal", g = tactil() && tumbado !== ancho ? (tumbado || alReves() ? 1 : -1) : 0, w = g ? H : W, h = g ? W : H, cambia = tumbado !== MB.C.tumbado || g !== giro; giro = g; tam = { w: W, h: H };
    m.classList.toggle("tum", tumbado); m.classList.toggle("girado", !!g); m.style.width = g ? w + "px" : ""; m.style.height = g ? h + "px" : ""; m.style.transform = g > 0 ? `translateX(${W}px) rotate(90deg)` : g < 0 ? `translateY(${H}px) rotate(-90deg)` : "";
    ["sa", "sr", "sb", "sl"].forEach((k, i) => m.style.setProperty("--" + k, S(LADOS[g][i]))); m.style.setProperty("--alto", h + "px"); m.classList.toggle("bajo", h <= 760); m.classList.toggle("raso", tumbado && h <= 340); m.classList.toggle("estrecho", tumbado && w <= 760); m.classList.toggle("fino", w <= 380); m.classList.toggle("finisimo", w <= 360);
    const e = getComputedStyle($("seguro")), n = k => parseFloat(e[k]) || 0; return { w, h, tumbado, giro: g, cambia, seg: { t: n("paddingTop"), r: n("paddingRight"), b: n("paddingBottom"), l: n("paddingLeft") } };
  }
  // De la pantalla del móvil al juego
  const pasa = (X, Y) => { if (giro > 0) return { x: Y, y: tam.w - X }; if (giro < 0) return { x: tam.h - Y, y: X }; const r = $("marco").getBoundingClientRect(); return { x: X - r.left, y: Y - r.top }; };
  const rect = k => { const r = k.getBoundingClientRect(), a = pasa(r.left, r.top), b = pasa(r.right, r.bottom); return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: giro ? r.height : r.width, h: giro ? r.width : r.height }; };
  MB.postura = {
    OPCIONES, NOMBRES: { automatica: "AUTOMÁTICA", vertical: "VERTICAL", horizontal: "HORIZONTAL" }, get opcion() { return opcion; }, get giro() { return giro; },
    elige(k) { if (!OPCIONES.includes(k)) return; opcion = k; try { localStorage.setItem(CLAVE, k); } catch (e) {} }, mide, rect, punto: e => pasa(e.clientX, e.clientY),
    en: (k, e) => { const r = rect(k), q = pasa(e.clientX, e.clientY); return [(q.x - r.x) / r.w, (q.y - r.y) / r.h]; } // de 0 a 1 dentro de un dibujo
  };
})();

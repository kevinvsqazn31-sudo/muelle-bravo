"use strict";
// Solo en la versión app: guarda el juego para jugar sin internet y explica cómo ponerlo en la pantalla de inicio
(() => {
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then(async () => { // guarda también las letras
    for (let i = 0; i < 40 && !navigator.serviceWorker.controller; i++) await new Promise(s => setTimeout(s, 250)); const l = document.querySelector('link[href*="fonts.googleapis"]'), t = await (await fetch(l.href)).text(); await Promise.all((t.match(/https:[^)]+/g) || []).map(u => fetch(u))); document.documentElement.dataset.guardado = "1";
  }).catch(() => {}));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // pide al móvil que no borre la partida
  const dentro = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches; if (dentro) return;
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1, android = /Android/.test(ua); let aviso = null, hoja = null;
  const comp = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.500 12 2.500l4 4M7 10H5v11h14V10h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const pasos = () => aviso ? "<p>Toca el botón y tendrás el juego en tu móvil, con su icono.</p>" : ios ? `<ol><li>Toca <b>Compartir</b> ${comp}. Si no lo ves, toca antes los tres puntos.</li><li>Baja y toca <b>Añadir a pantalla de inicio</b>.</li><li>Toca <b>Añadir</b> y abre el juego desde su icono.</li></ol>` : "<ol><li>Toca los <b>tres puntos</b> del navegador.</li><li>Toca <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</li><li>Abre el juego desde su icono.</li></ol>";
  const cerrar = () => { if (hoja) hoja.remove(); hoja = null; };
  function pinta() {
    if (!hoja) { hoja = document.createElement("div"); hoja.id = "instalar"; hoja.setAttribute("role", "dialog"); hoja.setAttribute("aria-label", "Instalar Muelle Bravo"); document.body.append(hoja); }
    hoja.innerHTML = `<div><img src="iconos/icono-192.png" alt="" width="84" height="84"><h2>Instala Muelle Bravo</h2>${pasos()}${aviso ? '<button class="si">Instalar</button>' : ""}<button class="no">${aviso ? "Ahora no" : "Jugar sin instalar"}</button><small>Mejor instálalo antes de empezar: la partida se guarda dentro de la app.</small></div>`;
    const si = hoja.querySelector(".si"); if (si) si.onclick = async () => { const a = aviso; aviso = null; a.prompt(); await a.userChoice.catch(() => {}); cerrar(); }; hoja.querySelector(".no").onclick = cerrar;
  }
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); aviso = e; if (android || hoja) pinta(); }); addEventListener("appinstalled", cerrar);
  if (ios || android) pinta();
})();

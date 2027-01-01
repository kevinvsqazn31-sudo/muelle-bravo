"use strict";
// Lo que dura entre partidas: XP, nivel de jugador, misiones, cofres, colección y retos del día. No dibuja nada.
(() => {
  const Math = MB.mates; // azar y cuentas que se pueden repetir (azar.js)
  const p = MB.p, toca = MB.sonido.toca;
  const mil = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".");
  MB.mil = mil;
  // Azar fijo: el mismo día sale lo mismo para todos
  const semilla = t => { let h = 2166136261; for (const l of t) h = Math.imul(h ^ l.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
  MB.hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const jugando = () => p.modo === "juega";
  MB.nivel = () => MB.nivelDe(p.xp).n;

  // ---- XP y nivel de jugador
  MB.ganaXP = (n, x = 200, y = 300) => {
    if (MB.ensayo || !(n > 0)) return 0; n = Math.round(n); const antes = MB.nivel(); p.xp += n; if (jugando()) MB.texto(x, y, `+${n} XP`, "#d9c4ff", 17);
    for (let q = antes + 1; q <= MB.nivel(); q++) { const m = MB.monedasDeNivel(q); p.banco += m; for (const k in MB.TRAJES) if (MB.TRAJES[k].nivel === q && !p.trajes.includes(k)) p.trajes.push(k); p.subidas.push({ n: q, monedas: m, premio: MB.PREMIOS[q] && !Object.values(MB.MARES).some(m => m.nivel === q && p.obras[m.desde || "caribe"] >= m.tras) ? MB.PREMIOS[q] : "" }); if (jugando()) { MB.texto(200, 256, `¡NIVEL ${q}! +$${m}`, "#d9c4ff", 30); toca.mejora(); MB.chispas(200, 270, "#d9c4ff", 24, { tipo: "estrella", a0: 0, a1: 6.3, g: 60, v1: 200, vida: 1.2 }); } }
    return n;
  };
  MB.xpDeMejora = n => 8 + Math.floor(n / 4) + (n % 10 === 0 ? 40 : 0);

  // ---- Misiones del día
  MB.misiones = () => {
    const h = MB.hoy(); if (p.misiones && p.misiones.fecha === h) return p.misiones; return MB.ponMisiones(1); };
  MB.TANDAS = 3; // cuántos grupos de tres misiones hay cada día
  MB.ponMisiones = tanda => {
    const h = MB.hoy(), r = semilla("mision" + h + (tanda > 1 ? tanda : "")), L = Object.keys(MB.MISIONES), lista = []; while (lista.length < 3) { const id = L[Math.floor(r() * L.length)]; if (!lista.some(m => m.id === id)) lista.push({ id, meta: Math.round(MB.MISIONES[id].meta(p.dia) * (1 + (tanda - 1) * .5)), van: 0, ya: false }); }
    return p.misiones = { fecha: h, tanda, lista };
  };
  MB.masMisiones = () => { const m = MB.misiones(); return m.lista.every(k => k.ya) && (m.tanda || 1) < MB.TANDAS; };
  MB.premioMision = () => ({ monedas: 40 + 8 * MB.nivel(), xp: 40 + 5 * MB.nivel() });
  MB.cuenta = (id, n = 1) => {
    if (MB.ensayo) return; p.cuentas[id] = (p.cuentas[id] || 0) + n; for (const m of MB.misiones().lista) if (m.id === id && !m.ya) {
      m.van = Math.min(m.meta, m.van + n); if (m.van < m.meta) continue; m.ya = true; p.cuentas.misiones = (p.cuentas.misiones || 0) + 1; const q = MB.premioMision(); p.banco += q.monedas; if (jugando()) { MB.texto(200, 226, "¡Misión cumplida!", "#b6ff9e", 24); toca.gracias(); } MB.ganaXP(q.xp, 200, 200);
      if (p.misiones.lista.every(k => k.ya)) { p.cofres++; if (jugando()) MB.texto(200, 176, "¡Las tres! +1 cofre", "#ffe58a", 22); }
    } if (id !== "puntos") MB.miraLogros();
  };

  // ---- Cofres: uno cada tres días ganados. Nunca se compran con dinero real
  MB.sumaCofre = () => { p.paraCofre++; if (p.paraCofre >= MB.CADA_COFRE) { p.paraCofre = 0; p.cofres++; return true; } return false; };
  MB.abrirCofre = (r = Math.random) => {
    if (p.cofres < 1) return null; p.cofres--; MB.cuenta("cofres"); const q = r(), n = MB.nivel(), por = n >= 90 ? 3 : n >= 50 ? 2 : 1; let t;
    if (q < .1 && !p.trajes.includes("marinero")) { p.trajes.push("marinero"); t = { tipo: "traje", clave: "marinero", texto: "Traje de marinero" }; }
    else if (q < .4) { const x = Math.round((50 + 8 * n) * (.8 + r() * .6)) * por; t = { tipo: "xp", n: x, texto: `${x} XP` }; MB.ganaXP(x); }
    else { const x = Math.round((90 + 14 * n) * (.8 + r() * .7) / 5) * 5 * por; t = { tipo: "monedas", n: x, texto: `${mil(x)} monedas` }; p.banco += x; }
    MB.guardar(); return t;
  };

  // ---- Colección: cuatro páginas. Al completar una, hay premio
  MB.apunta = (tipo, clave, n = 1) => { if (MB.ensayo) return false; const c = p.coleccion[tipo], antes = c[clave] || 0; c[clave] = antes + n; return !antes; };
  MB.pagina = k => k === "aves" ? [...MB.AVES.map(a => ({ tipo: "ave", clave: a.clave, nombre: a.nombre, n: p.coleccion.aves[a.clave] || 0 })), { tipo: "jefe", clave: "tiburon", nombre: "Tiburón gigante", n: p.coleccion.jefes.tiburon || 0 }, { tipo: "jefe", clave: "reina", nombre: "Reina de las aves", n: p.coleccion.jefes.reina || 0 }]
    : k === "animales" ? Object.keys(MB.ANIMALES).map(a => ({ tipo: "animal", clave: a, nombre: MB.ANIMALES[a].nombre, n: p.mejoras[a] }))
    : [...MB.MARES[k].peces.map((f, i) => ({ tipo: "pez", mar: k, clave: i, nombre: f.nombre, n: p.albumes[k][i] })), ...MB.MARES[k].raros.map((f, i) => ({ tipo: "raro", mar: k, clave: i, nombre: f.nombre, n: p.coleccion.raros[k + i] || 0 }))];
  MB.PREMIO_PAGINA = { monedas: 400, xp: 300 };
  MB.paginaLista = k => MB.pagina(k).every(q => q.n > 0) && !p.coleccion.cobradas[k];
  MB.cobrarPagina = k => { if (!MB.paginaLista(k)) return false; p.coleccion.cobradas[k] = 1; p.banco += MB.PREMIO_PAGINA.monedas; MB.ganaXP(MB.PREMIO_PAGINA.xp); MB.guardar(); return true; };
  // Pez raro: qué sale, con preferencia por los que faltan
  MB.tocaRaro = () => { const k = MB.mar().clave, faltan = [0, 1, 2, 3].filter(i => !p.coleccion.raros[k + i]), l = faltan.length && Math.random() < .7 ? faltan : [0, 1, 2, 3]; return l[Math.floor(Math.random() * l.length)]; };

  // ---- Reto del día: una regla especial, igual para todos. Da premio una vez al día
  MB.retoDiario = () => { const r = semilla("reto" + MB.hoy()); return MB.RETOS_DIARIOS[Math.floor(r() * MB.RETOS_DIARIOS.length)]; };
  // Adornos: 1 = comprado y puesto, 2 = comprado y guardado
  MB.compraAdorno = k => { const D = MB.ADORNOS[k]; if (!D || p.adornos[k] || p.banco < D.precio) return false; p.banco -= D.precio; p.adornos[k] = 2; MB.poneAdorno(k); return true; };
  MB.poneAdorno = k => { if (!p.adornos[k]) return; const pon = p.adornos[k] === 2; if (pon && MB.ADORNOS[k].pinta) for (const q in p.adornos) if (MB.ADORNOS[q].pinta) p.adornos[q] = 2; p.adornos[k] = pon ? 1 : 2; MB.guardar(); };
  MB.premioReto = () => ({ monedas: 80 + 12 * MB.nivel(), xp: 80 + 8 * MB.nivel() });
  MB.abreModo = k => MB.nivel() >= MB.MODOS[k].abre;

  // ---- Equipo de animales
  MB.puedeAnimal = k => MB.nivel() >= MB.ANIMALES[k].abre;
  MB.elegirAnimal = k => { if (!p.mejoras[k]) return; const i = p.equipo.indexOf(k); if (i >= 0) { if (p.equipo.length > 1) p.equipo.splice(i, 1); } else { p.equipo.unshift(k); p.equipo.length = Math.min(p.equipo.length, MB.caben(MB.nivel())); } MB.guardar(); };
  // Comprar desde el menú (varios niveles de una vez)
  MB.precioDe = (k, cuantos) => { const m = MB.MEJORAS[k]; let n = p.mejoras[k], t = 0; for (let i = 0; i < cuantos && n < m.max; i++) t += MB.costeDe(m, n++); return t; };
  MB.subir = (k, cuantos = 1) => { const m = MB.MEJORAS[k], antes = p.mejoras[k]; for (let i = 0; i < cuantos && p.mejoras[k] < m.max; i++) { const c = MB.costeDe(m, p.mejoras[k]); if (p.banco < c) break; MB.unNivel(m, c); } if (p.mejoras[k] > antes) MB.guardar(); return p.mejoras[k] - antes; };
})();

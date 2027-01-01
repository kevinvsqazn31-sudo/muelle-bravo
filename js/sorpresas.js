"use strict";
// Lo que cambia cada día y da más juego: barriles con sorpresa, el tiempo que hace, el torneo de jefes, las medallas y la primera lección.
// Solo reglas. El dibujo está en clima.js.
(() => {
  const Math = MB.mates; // azar y cuentas que se pueden repetir (azar.js)
  const p = MB.p, { W, rnd, clamp, dist, chispas, texto } = MB, toca = MB.sonido.toca;

  // ---- Barriles: flotan en el mar y se pescan con la red. Cada uno da una ayuda corta
  const conBarriles = () => (p.juego === "normal" || p.juego === "sinfin" || p.juego === "torneo") && (MB.ensayo || MB.nivel() >= MB.BARRILES.iman.nivel);
  MB.barrilesAbiertos = () => Object.keys(MB.BARRILES).filter(k => (MB.ensayo || MB.nivel() >= MB.BARRILES[k].nivel) && !(p.juego === "torneo" && ["monedas", "doble", "calma"].includes(k)));
  MB.activo = k => (p.efectos[k] || 0) > 0;
  MB.sueltaBarril = (tipo, x) => { const L = MB.barrilesAbiertos(), dir = Math.random() < .5 ? 1 : -1; p.barriles.push({ tipo: tipo || L[Math.floor(Math.random() * L.length)], x: x ?? (dir > 0 ? -24 : W + 24), y: rnd(120, 236), vx: dir * rnd(17, 25), f: rnd(0, 6), t: 0 }); };
  MB.moverSorpresas = dt => {
    for (const k in p.efectos) if (p.efectos[k] > 0 && (p.efectos[k] -= dt) <= 0) p.efectos[k] = 0;
    if (conBarriles() && (p.barrilT -= dt) <= 0) { p.barrilT = p.juego === "torneo" ? rnd(9, 13) : rnd(17, 25); if (p.barriles.length < 2) { MB.sueltaBarril(); if (!p.visto.barril && !MB.ensayo) { p.visto.barril = 1; texto(200, 236, "¡Un barril! Píllalo con la red", "#ffe58a", 19); } } }
    p.barriles = p.barriles.filter(b => { if (b.red) return true; b.t += dt; b.x += b.vx * dt; b.y += Math.sin(p.reloj * 1.3 + b.f) * 5 * dt; return b.x > -34 && b.x < W + 34; });
    if (p.juego === "torneo") torneo(dt);
  };
  // La red cae: coge el barril que esté dentro
  MB.pillaBarril = (r, R) => { const b = p.barriles.find(b => !b.red && dist(b, r) < R + 8); if (b) { b.red = true; r.barril = b; toca.pez(5); } };
  MB.sueltaDeRed = r => { if (r.barril) { r.barril.red = false; r.barril.x = r.x; r.barril.y = clamp(r.y, 120, 236); r.barril = null; } };
  MB.abreBarril = (tipo, x, y) => {
    const B = MB.BARRILES[tipo]; MB.cuenta("barriles"); texto(200, 268, B.dice, B.color, 23); toca.dorado(); chispas(x, y - 20, B.color, 20, { tipo: "estrella", a0: 0, a1: 6.3, g: 70, v1: 200, vida: 1.1, r0: 2, r1: 4.6 });
    if (B.dura) p.efectos[tipo] = Math.max(p.efectos[tipo] || 0, B.dura);
    if (tipo === "calma") p.clientes.forEach(c => { c.patience = c.maxPatience; c.bote = 1; });
    if (tipo === "monedas") { const m = Math.round((20 + Math.min(100, p.dia * 2)) / 5) * 5; p.caja += m; p.ventas += m; texto(MB.POS.caja.x, MB.POS.caja.y - 62, `+$${m}`, "#b6ff9e", 20); }
  };

  // ---- El tiempo que hace. Se repite cada once días; los días de jefe hace sol
  MB.climaDelDia = d => { const r = MB.retoDelDia(d); return d < 4 || r === "tiburon" || r === "reina" || r === "ambos" ? "sol" : ["lluvia", "sol", "viento", "sol", "noche", "sol", "sol", "niebla", "fiesta", "sol", "sol"][(d - 4) % 11]; };
  MB.climaEn = k => ({ ...(MB.CLIMAS[k] || MB.CLIMAS.sol), ...((MB.mar().climas || {})[k] || {}) }); // en un mar frío la lluvia es nieve
  MB.clima = () => MB.climaEn(p.clima);

  // ---- Torneo: un jefe detrás de otro contra el reloj. Vencer a uno da más tiempo
  MB.jefeTorneo = n => { const tipo = n % 2 ? "reina" : "tiburon", v = (tipo === "reina" ? 9 : 6) + Math.min(20, Math.floor(n * 1.5)); p.jefe = { tipo, vida: v, max: v, fin: false, t: 0, pausa: 0 }; p.aves = []; p.ola = { espera: 1, n: 0 }; const s = p.tib; Object.assign(s, { jefe: tipo === "tiburon", huye: 0, x: 320, y: 160, descanso: 1.5, aviso: 0, loco: 0, furia: Math.min(.8, .1 + n * .08) }); };
  function torneo(dt) {
    const j = p.jefe; if (!j || !j.fin) return; j.pausa += dt; if (j.pausa < 2.2) return;
    MB.jefeTorneo(p.vencidos); texto(200, 190, p.jefe.tipo === "reina" ? "¡Llega la reina!" : "¡Vuelve el gigante!", "#ff8a6b", 28); toca.furia();
  }

  // ---- Medallas: miran cuentas que nunca bajan. Se dan solas al llegar
  const suma = o => Object.values(o).reduce((a, b) => a + b, 0), C = k => p.cuentas[k] || 0;
  MB.valorLogro = k => ({ nivel: () => MB.nivel(), taller: () => suma(p.mejoras) - 3, raros: () => Object.keys(p.coleccion.raros).length, record: () => p.record, aguante: () => Math.floor(p.records.sinfin), mesa: () => p.records.aves, torneo: () => p.records.torneo, muelle: () => suma(p.obras), sabe: () => suma(p.sabe) }[k] || (() => C(k)))();
  MB.siembraCuentas = () => { const c = p.cuentas; c.peces = c.peces || Object.values(p.albumes).flat().reduce((a, b) => a + b, 0); c.aves = c.aves || suma(p.coleccion.aves); c.jefes = c.jefes || suma(p.coleccion.jefes); }; // para quien ya jugaba
  MB.miraLogros = () => {
    if (MB.ensayo) return; for (const k in MB.LOGROS) { const L = MB.LOGROS[k], v = MB.valorLogro(k); let n = p.medallas[k] || 0;
      while (n < 3 && v >= L.metas[n]) { n++; p.medallas[k] = n; const q = MB.PREMIO_MEDALLA[n - 1]; p.banco += q.monedas; p.porVer.medallas.push({ k, n }); if (p.modo === "juega") { texto(200, 204, `¡Medalla de ${q.nombre}! ${L.nombre}`, q.color, 20); toca.gracias(); } MB.ganaXP(q.xp, 200, 180); } }
  };
  MB.medallas = () => suma(p.medallas); MB.totalMedallas = () => Object.keys(MB.LOGROS).length * 3;

  // ---- Primera lección: cinco pasos que se hacen jugando. El reloj espera
  MB.LECCION = [
    { txt: "Arrastra el dedo por el muelle y ve a la manivela", ya: () => MB.cerca("red", 60) },
    { txt: "Mantén el dedo en el mar, apunta y suelta", ya: () => p.red.est !== "lista" && !p.red.ayuda },
    { txt: "Espera un momento: la red trae el pescado", ya: () => p.raciones > 0 && !p.corte.length && !p.vuelos.length },
    { txt: "Ve a la mesa. Coges lo que piden tú solo", ya: () => p.jug.carga > 0 },
    { txt: "Llévalo a SERVIR, debajo de la mesa", ya: () => p.caja > 0 },
    { txt: "Ahora ve a la CAJA y cobra", ya: () => p.banco > 0 && !p.caja }];
  MB.moverLeccion = () => {
    const l = p.leccion; if (l < 0) return false; if (MB.LECCION[l].ya()) { p.leccion++; toca.gracias(); chispas(p.jug.x, p.jug.y - 50, "#b6ff9e", 10, { tipo: "estrella", a0: 0, a1: 6.3, g: 60, v1: 140 }); }
    else if (l > 1 && l < 3 && p.red.est === "lista" && !p.raciones && !p.corte.length && !p.vuelos.length) p.leccion = 1; // la red salió vacía: otra vez
    else if (l === 3 && !MB.piden().some((n, i) => n > 0 && p.mesa[i] > 0)) p.leccion = 1; // no pescó lo que piden
    else if (l === 4 && !p.jug.carga && !p.caja) p.leccion = MB.piden().some((n, i) => n > 0 && p.mesa[i] > 0) ? 3 : 1; // dio lo que llevaba, pero falta más
    if (p.leccion >= MB.LECCION.length) { p.leccion = -1; p.visto.leccion = 1; texto(200, 200, "¡Muy bien! Ahora corre el reloj", "#b6ff9e", 23); MB.guardar(); }
    return p.leccion >= 0;
  };
})();

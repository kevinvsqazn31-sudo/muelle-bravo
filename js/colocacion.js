"use strict";
// Las dos colocaciones del juego: de pie (el diseño original) y tumbado. Las reglas son las mismas; solo cambian los sitios.
// De pie, el mar está arriba y el muelle debajo. Tumbado, el mar queda a la izquierda, en las mismas medidas, y el muelle a su derecha.
// MB.C es la colocación de ahora. MB.ponPostura la cambia en mitad de una partida sin perder nada.
(() => {
  const { POS, SITIO, GRAN: G, W, ORILLA, MUELLE_FIN } = MB, entre = (v, a, b) => Math.max(a, Math.min(b, v)), copia = o => JSON.parse(JSON.stringify(o));
  const CARTAS = Object.keys(MB.MEJORAS), sitiosDe = () => Object.fromEntries(CARTAS.map(k => [k, { x: MB.MEJORAS[k].x, y: MB.MEJORAS[k].y }]));
  const pu = () => MB.p && MB.p.puerto;

  // ---- De pie: los números de siempre
  const PIE = {
    tumbado: false, pos: copia(POS), sitio: copia(SITIO), cartas: sitiosDe(), gran: { x0: G.x0, x1: G.x1, gx: G.gancho.x, gy: G.gancho.y },
    inicio: { x: 170, y: 440 }, px: [26, W - 26], salto: [20, W - 20],
    nico: { pesca: { x: 22, y: 404 }, corta: { x: 26, y: 452 }, mesa: { x: 126, y: 470 }, sirve: { x: 62, y: 522 }, cobra: { x: 352, y: 522 } },
    pasea: [30, 246, 484, 502, 150, 206, 404, 560], paseaG: [30, 160, 484, 502, 150, 206, 404, 440], perro: [36, 364, 484, 502], sale: { x: 205, xg: 155, y: 500 },
    ave: { x: 200, y: 200 }, aguila: 420, racha: { x: 96, y: 330 }, vip: { x: 200, y: 636 }, fuego: { x: 154, y: 340 }, estatua: { x: 210, y: 500 }, guia: { red: 296, mesa: 396, servir: 470, caja: 470, barco: 300, grua: 320 }, guiaMesa: 76, mano: { x: 215, y: 530, dx: 60, dy: 90 }, guirnalda: 600,
    obraD: 0, obraI: 0, limite: (x, y) => ({ x: entre(x, pu() ? G.x0 + 40 : 26, pu() ? G.x1 - 40 : W - 26), y: entre(y, 336, MUELLE_FIN - 36) }),
    agua: (x, y) => { const o = MB.obras(), d = o >= 4 && y > 128 ? 292 : o >= 2 && y > 176 ? 300 : o >= 1 && y > 190 ? 326 : 370, i = o >= 8 && y > 150 ? 104 : o >= 7 && y > 200 ? 84 : 30; return { x: Math.max(i, Math.min(d, x)), y: Math.max(96, Math.min(ORILLA - 36, y)) }; },
    viaje: (x, k) => k, tope: W - 60, retira: (lado, i) => [lado ? 335 : 65, 125 + i * 25], esMar: (x, y) => y < ORILLA, cliente: c => c, entra: () => MB.campo.x1 + 30, bordes: () => MB.campo, texto: () => pu() ? [G.x0 + 100, G.x1 - 100] : [100, W - 100],
    campo: () => { const g = pu(); MB.campo.x0 = Math.min(0, MB.visto.x0, g ? G.x0 : 0); MB.campo.x1 = Math.max(W, MB.visto.x1, g ? G.x1 : 0); }
  };
  // ---- Tumbado. El muelle empieza en 401 y el agua mide lo mismo que de pie. Las pasarelas cambian de lado para dejar libre el camino de la red
  const M = 395, DER = M + W - 5, ALA = 224; // DER: borde derecho del muelle normal. ALA: desde qué altura se pisa en el puerto gigante
  const TUM = {
    tumbado: true, M, DER, ALA,
    pos: { red: { x: 451, y: 130 }, mesa: { x: 575, y: 190 }, servir: { x: 505, y: 260 }, caja: { x: 708, y: 260 }, barco: { x: 1060, y: 250 }, grua: { x: 832, y: 250 } },
    sitio: { red: { x: 500, y: 150 }, mesa: { x: 567, y: 226 }, servir: { x: 505, y: 226 }, caja: { x: 720, y: 226 }, barco: { x: 1060, y: 254 }, grua: { x: 832, y: 250 } },
    // Las cartas van algo más separadas, para que quien espera en la CAJA quede entre dos y no compre sin querer
    cartas: Object.fromEntries(CARTAS.map(k => { const q = MB.MEJORAS[k]; return [k, { x: 684 + (q.x - 296) * 72 / 64, y: q.y - (q.y < 400 ? 250 : 254) }]; })),
    gran: { x0: 0, x1: 1560, gx: 824, gy: 176 },
    inicio: { x: 600, y: 200 }, px: [421, 769], salto: [415, 775],
    nico: { pesca: { x: 423, y: 184 }, corta: { x: 529, y: 194 }, mesa: { x: 629, y: 212 }, sirve: { x: 457, y: 234 }, cobra: { x: 747, y: 234 } },
    pasea: [425, 641, 216, 230, 632, 656, 160, 230], paseaG: [425, 555, 216, 230, 632, 656, 160, 196], perro: [431, 759, 214, 230], sale: { x: 600, xg: 550, y: 226 },
    ave: { x: 300, y: 150 }, aguila: 320, racha: { x: 491, y: 110 }, vip: { x: 430, y: 318 }, fuego: { x: 545, y: 98 }, estatua: { x: 636, y: 214 }, guiaRed: 556, guia: { red: 120, mesa: 138, servir: 182, caja: 182, barco: 150, grua: 150 }, guiaMesa: 579, mano: { x: 650, y: 292, dx: 40, dy: 74 }, guirnalda: 306, castillo: { x: 150, y: 328 },
    obraD: -300, obraI: 316, limite: (x, y) => { x = entre(x, 421, pu() ? G.x1 - 40 : 769); return { x, y: entre(y, x > DER - 8 ? ALA : 140, 276) }; },
    agua: (x, y) => { const o = MB.obras(), i = o >= 4 && y > 128 ? 108 : o >= 2 && y > 176 ? 100 : o >= 1 && y > 190 ? 74 : 30, d = o >= 8 && y > 150 ? 296 : o >= 7 && y > 200 ? 316 : 370; return { x: Math.max(i, Math.min(d, x)), y: Math.max(96, Math.min(ORILLA - 36, y)) }; }, // los mismos topes que de pie, en espejo
    // Al recoger, la red pasa dentro del agua el mismo tiempo que de pie: el camino es más largo, así que va más deprisa por el mar y más despacio al subir
    viaje: (x, k) => { const f = (M + 4 - x) / (451 - x), d = 36 + (M + 4 - x - 29) * .4, u = d / (d + 50); return k < u ? k / u * f : f + (k - u) / (1 - u) * (1 - f); },
    // Los sitios del tiburón, igual de lejos del camino de la red que de pie: al retirarse y al cruzar no se queda delante de la manivela
    tope: 319, retira: (lado, i) => lado ? [250, 256 - i * 20] : [65, 125 + i * 25], cruza: t => [130 + Math.sin(t * .8) * 34, 180 + Math.cos(t * .55) * 75],
    esMar: (x, y) => x < M + 4 && y < ORILLA, cliente: c => ({ x: 205 + (c.x - 70) * (pu() ? 99 : 112) / 68, y: 357 }), entra: () => 70 + (MB.visto.x1 + 40 - 205) * 68 / 112, bordes: () => MB.visto, texto: () => [100, pu() ? G.x1 - 100 : DER - 90],
    campo: () => { const g = pu(); MB.campo.x0 = Math.min(0, MB.visto.x0, g ? PIE.gran.x0 : 0); MB.campo.x1 = g ? PIE.gran.x1 : W; } // los mismos peces que de pie
  };

  const pon = c => { MB.C = c; for (const k in POS) { Object.assign(POS[k], c.pos[k]); Object.assign(SITIO[k], c.sitio[k]); } for (const k of CARTAS) Object.assign(MB.MEJORAS[k], c.cartas[k]); G.x0 = c.gran.x0; G.x1 = c.gran.x1; G.gancho.x = c.gran.gx; G.gancho.y = c.gran.gy; };
  MB.viaje = (x, k) => MB.C.viaje(x, k); MB.C = PIE; MB.agua = (x, y) => MB.C.agua(x, y); MB.ponCampo = () => MB.C.campo(); MB.esMar = (x, y) => MB.C.esMar(x, y); MB.limite = (x, y) => MB.C.limite(x, y);
  // Dibuja algo con la colocación de pie aunque se juegue tumbado: las postales de las tarjetas
  MB.dePie = f => { const a = MB.C; if (a === PIE) return f(); pon(PIE); try { return f(); } finally { pon(a); } };

  // ---- Cambiar en mitad de la partida. Cada cosa pasa a su sitio equivalente
  const anclas = (c, nico) => [...Object.keys(c.pos).filter(k => pu() || k !== "barco" && k !== "grua").map(k => [c.pos[k], { red: 62, barco: 58, grua: 46 }[k] || 52]), ...CARTAS.map(k => [{ x: c.cartas[k].x, y: c.cartas[k].y + MB.FRENTE }, 32]), ...(nico ? Object.values(c.nico).map(q => [q, 12]) : [])];
  // Junto a un puesto, queda junto al mismo puesto y a la misma distancia. Entre puestos, en una mezcla de los más cercanos
  function lleva(q, A, B) {
    let sx = 0, sy = 0, s = 0, cerca = null, m = 1; for (let i = 0; i < A.length; i++) { const [a, r] = A[i], b = B[i][0], d = Math.hypot(q.x - a.x, q.y - a.y); if (d / r < m) { m = d / r; cerca = [b.x - a.x, b.y - a.y]; } const u = 1 / Math.pow(d + 4, 4); sx += (b.x - a.x) * u; sy += (b.y - a.y) * u; s += u; }
    return cerca ? { x: q.x + cerca[0], y: q.y + cerca[1] } : { x: q.x + sx / s, y: q.y + sy / s };
  }
  MB.ponPostura = tumbado => {
    const a = MB.C, b = tumbado ? TUM : PIE; if (a === b) return false; const p = MB.p, A = anclas(a), Z = anclas(b); pon(b); MB.ponCampo(); if (!p || !p.red) return true;
    const mueve = (o, L = A, N = Z) => { const q = lleva(o, L, N); o.x = q.x; o.y = q.y; }, dv = { x: b.ave.x - a.ave.x, y: b.ave.y - a.ave.y }, dm = { x: b.pos.mesa.x - a.pos.mesa.x, y: b.pos.mesa.y - a.pos.mesa.y }, dr = { x: b.pos.red.x - a.pos.red.x, y: b.pos.red.y - a.pos.red.y };
    const j = p.jug; mueve(j); Object.assign(j, MB.limite(j.x, j.y)); j.xa = j.x; j.va = 0; j.anda = false; p.destino = null; p.apuntando = null;
    if (p.nico) { mueve(p.nico, anclas(a, true), anclas(b, true)); const q = MB.limite(p.nico.x, p.nico.y); p.nico.y = q.y; p.nico.x = entre(p.nico.x, b.nico.pesca.x, q.x); }
    for (const o of p.animales) { mueve(o); const q = MB.limite(o.x, o.y - 33); o.x = entre(o.x, ...b.perro.slice(0, 2)); o.y = q.y + 33; o.meta = null; if (o.est === "anda") { o.est = "quieto"; o.t = .4; } }
    for (const o of p.aves) { o.x += dv.x; o.y += dv.y; if (o.sx !== undefined) { o.sx += dv.x; o.sy += dv.y; } }
    const r = p.red; if (r.est === "vuela" || r.est === "hunde" || r.est === "recoge") { const q = MB.agua(r.tx, r.ty), k = r.est === "vuela" ? Math.min(1, r.t / MB.VUELO) : r.est === "hunde" ? 1 : 1 - MB.viaje(q.x, Math.min(1, r.t / MB.MEJORAS.red.recogida(p.mejoras.red))); r.tx = q.x; r.ty = q.y; r.x = b.pos.red.x + (q.x - b.pos.red.x) * k; r.y = b.pos.red.y + (q.y - b.pos.red.y) * k; }
    // Los tiburones siguen en el agua, y ninguno queda encima de la red: el cambio no la puede romper
    for (const s of p.tibs) { s.descanso = Math.max(s.descanso, 1.4); s.aviso = 0; if (r.est !== "lista" && r.est !== "rota" && Math.hypot(s.x - r.x, s.y - r.y) < 130) s.x = r.x < 200 ? 340 : 60; s.x = MB.agua(s.x, s.y).x; s.vx = s.vy = 0; }
    for (const o of p.barriles || []) if (!o.red && !p.puerto) o.x = entre(o.x, -33, W + 33);
    for (const v of p.vuelos) if (v.vuelve) { v.x0 += dm.x; v.y0 += dm.y; } else { v.x0 += dr.x; v.y0 += dr.y; v.x1 += dm.x; v.y1 += dm.y; }
    for (const q of p.lanzadas || []) mueve(q);
    p.huellas = []; p.particulas = []; p.textos = p.textos.filter(q => q.fijo); return true;
  };
})();

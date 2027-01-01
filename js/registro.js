"use strict";
// Registro de la partida: apunta lo que hace el jugador, cuenta los fallos y guarda lo justo para repetir la partida igual.
// No cambia las reglas. Todo se queda en el móvil: solo sale si el jugador toca "Copiar informe" y lo pega él.
(() => {
  const p = MB.p, N = MB.mates, { POS, W } = MB, CLAVE = "muelle_bravo_registro", FPS = 240, TOPE = 400000, TRAMO = 30;
  MB.VERSION = "2027.01.01-dos-posturas";
  const ent = Math.round, seg = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`, un = v => String(ent(v * 10) / 10).replace(".", ","), tam = o => JSON.parse(JSON.stringify(o));
  let ini = null, R = null, dentro = false, listas = [], resto = 0, errores = [];

  // ---- Compresor sencillo (LZW) para que el informe quepa en un mensaje
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function encoge(t) {
    t = t.replace(/[^ -~]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")); let D = new Map(), w = "", sal = "", b = 0, nb = 0, sig = 129, bits = 8; const pon = c => { b = b << bits | c; nb += bits; while (nb >= 6) { nb -= 6; sal += ABC[b >> nb & 63]; } b &= (1 << nb) - 1; }, cod = s => s.length === 1 ? s.charCodeAt(0) : D.get(s);
    for (const c of t) { const s = w + c; if (s.length === 1 || D.has(s)) { w = s; continue; } pon(cod(w)); D.set(s, sig++); if (sig > 1 << bits) bits++; if (sig > 65000) { D = new Map(); sig = 129; bits = 8; } w = c; }
    if (w) pon(cod(w)); sig++; if (sig > 1 << bits) bits++; pon(128); if (nb) sal += ABC[b << 6 - nb & 63]; return sal;
  }
  function estira(t) {
    let D = [], sig = 129, bits = 8, b = 0, nb = 0, i = 0, antes = null, sal = []; const lee = () => { while (nb < bits) { if (i >= t.length) return 128; b = b << 6 | ABC.indexOf(t[i++]); nb += 6; } nb -= bits; const c = b >> nb & (1 << bits) - 1; b &= (1 << nb) - 1; return c; };
    for (;;) { const c = lee(); if (c === 128) break; const s = c < 128 ? String.fromCharCode(c) : D[c] !== undefined ? D[c] : antes + antes[0]; sal.push(s); if (antes !== null) D[sig - 1] = antes + s[0]; antes = s; sig++; if (sig > 1 << bits) bits++; if (sig > 65000) { D = []; sig = 129; bits = 8; antes = null; } }
    return sal.join("");
  }

  // ---- Huella: un número que resume cómo está la partida. Si dos huellas son iguales, las partidas van iguales
  const F = new Float64Array(1), U = new Uint32Array(F.buffer);
  const huella = () => { let h = 2166136261; const m = v => { F[0] = +v || 0; h = Math.imul(h ^ U[0], 16777619); h = Math.imul(h ^ U[1], 16777619); h ^= h >>> 13; }; [p.seg, p.reloj, p.tiempo, p.ventas, p.caja, p.puntos, p.banco, p.xp, p.enfados, p.jug.x, p.jug.y, p.red.x, p.red.y, p.red.t, p.nico.x, p.nico.y, p.peces.length, p.particulas.length, ...p.mesa, ...p.bandeja].forEach(m); p.tibs.forEach(s => { m(s.x); m(s.y); m(s.furia); }); p.peces.forEach(f => { m(f.x); m(f.y); m(f.tipo); }); p.clientes.forEach(c => { m(c.x); m(c.patience); m(c.wants - c.served); }); p.aves.forEach(a => { m(a.x); m(a.y); }); p.animales.forEach(a => { m(a.x); m(a.y); }); return (h >>> 0).toString(36); };
  const resultado = () => ({ seg: ent(p.seg * 100) / 100, ventas: p.ventas, meta: p.meta, puntos: p.puntos, enfados: p.enfados, banco: p.banco, xp: p.xp, huella: huella() });

  // ---- Principio de la partida. Todo lo que influye queda apuntado en "ini"
  const nuevoDia = MB.nuevoDia, actualizar = MB.actualizar, lanzar = MB.lanzar, espantar = MB.espantar, terminarYa = MB.terminarYa;
  const conAzar = (serie, f) => { N.azar = serie; dentro = true; try { return f(); } finally { N.azar = null; dentro = false; } };
  let serie = null, base = null;
  const arranca = () => { serie = N.serie(ini.sem); conAzar(serie, nuevoDia); };
  MB.nuevoDia = () => {
    if (R) cierra("sin terminar");
    ini = { foto: MB.foto(), ens: MB.ensayo ? 1 : 0, juego: MB.juegoFijo, reto: MB.retoFijo, clima: MB.climaFijo, puerto: MB.puertoFijo, ayuda: MB.ayudaFija, hoy: MB.hoy(), ayudante: p.ayudanteOn, suave: p.suave, pu: !!p.puerto, visto: { ...MB.visto }, tum: MB.C.tumbado ? 1 : 0, sem: Math.random() * 4294967296 >>> 0 };
    arranca(); base = { ban: p.banco, xp: p.xp, cx0: MB.campo.x0, cx1: MB.campo.x1, vx0: MB.visto.x0, vx1: MB.visto.x1 };
  };

  // ---- Lo que hace el jugador, en orden. Las letras: M ir a un sitio, m moverse un poco, N quieto, L lanzar, E espantar un ave, V saltar la vista del puerto,
  // A Nico, S menos movimiento, C cambia el ancho de la pantalla, B cambia el dinero desde un menú, F terminar, O gira la pantalla (1 tumbada, 0 de pie), P pausa (centésimas). Las minúsculas de la a a la l son imágenes del juego
  const letra = n => String.fromCharCode(n + 75), cabe = n => n >= -35 && n <= 35;
  const anota = t => { suelta(); R.acc.push(t); }, suelta = () => { if (R.rep) R.acc.push(String.fromCharCode(96 + R.u) + (R.rep > 1 ? R.rep : "")); R.rep = 0; };
  const dMar = (x, y) => `${ent(x)} de ancho, ${ent(y)} de alto`;
  const SITIOS = { red: "la manivela", mesa: "la mesa", servir: "servir", caja: "la caja", barco: "el barco", grua: "la grúa" };
  const donde = () => { const k = Object.keys(SITIOS).find(k => (k !== "barco" && k !== "grua" || p.puerto) && Math.hypot(p.jug.x - POS[k].x, p.jug.y - POS[k].y) < (k === "red" ? 62 : 52)); return k || (p.jug.anda ? "camino" : "quieto"); };
  const nombreSitio = k => SITIOS[k] || (k === "camino" ? "por el camino" : "parado");
  const fallo = (tipo, texto) => { R.cuenta[tipo] = (R.cuenta[tipo] || 0) + 1; R.tramos[R.tramos.length - 1].fallos++; if (R.fallos.length < 60) R.fallos.push([ent(p.seg * 10) / 10, tipo, texto]); };
  const especie = i => MB.ESPECIES[i].nombre;

  function abre() {
    resto = 0; R = { acc: [], u: 0, rep: 0, n: 0, fallos: [], cuenta: {}, tramos: [], sitios: {}, pausas: 0, pausado: 0, compras: 0, lanz: 0, ok: 0, toques: 0, primera: null, sinPescar: 0, lento: [], huellas: [], cuadros: 0, prox: 5, cuando: new Date(), leccion: p.leccion, vuelo: p.vuelo, dia: p.dia, mar: MB.mar().nombre, nivel: MB.nivel(), juego: p.juego, clima: MB.clima().nombre, reto: p.reto || "", };
    Object.assign(R, { destino: null, ultDest: null, ayu: ini.ayudante, sua: ini.suave, vue: p.vuelo }, base);
  }
  const fuera = () => { R.destino = p.destino; R.ayu = p.ayudanteOn; R.sua = p.suave; R.vue = p.vuelo; R.ban = p.banco; R.xp = p.xp; R.cx0 = MB.campo.x0; R.cx1 = MB.campo.x1; R.vx0 = MB.visto.x0; R.vx1 = MB.visto.x1; };
  // Antes de cada imagen: qué ha cambiado el jugador desde la anterior
  function mira() {
    if (R.parado) { const s = (performance.now() - R.parado) / 1000; R.parado = 0; R.pausas++; R.pausado += s; anota("P" + ent(s * 100) + ";"); }
    if (p.destino !== R.destino) {
      const a = R.ultDest, d = p.destino; if (!d) { anota("N"); R.ultDest = null; } else { const x = ent(d.x), y = ent(d.y), dx = a ? x - a.x : 99, dy = a ? y - a.y : 99; p.destino = { x, y }; if (dx || dy || !R.destino) { anota(cabe(dx) && cabe(dy) ? "m" + letra(dx) + letra(dy) : `M${x},${y};`); R.ultDest = { x, y }; } else if (R.destino) p.destino = R.destino; }
    }
    if (p.ayudanteOn !== R.ayu) anota("A" + +p.ayudanteOn); if (p.suave !== R.sua) anota("S" + +p.suave); if (p.vuelo !== R.vue) anota("V");
    if (p.banco !== R.ban || p.xp !== R.xp) anota(`B${p.banco},${p.xp};`); if (MB.campo.x0 !== R.cx0 || MB.campo.x1 !== R.cx1 || MB.C.tumbado && (MB.visto.x0 !== R.vx0 || MB.visto.x1 !== R.vx1)) anota(`C${MB.visto.x0},${MB.visto.x1};`);
  }
  // Un paso del juego mientras se graba: mira cómo estaba todo, deja que el juego avance y apunta lo que ha salido mal
  function paso(dt) {
    const u = Math.max(1, Math.min(12, ent(dt * FPS))); mira(); if (u !== R.u) { suelta(); R.u = u; } R.rep++; R.n++; dt = u / FPS;
    while (R.tramos.length <= Math.floor(p.seg / TRAMO)) R.tramos.push({ ventas: 0, fallos: 0, lanz: 0 });
    const enf = p.enfados, est = p.red.est, presos = p.red.presos, n = presos.length, ayuda = p.red.ayuda, algo = p.red.barril || p.red.raro >= 0, rx = p.red.x, ry = p.red.y, cl = enf < 3 && p.clientes.slice(), av = p.aves.map(b => [b, b.est]), ven = p.ventas, pa = p.seg, com = p.cuentas.mejoras, niv = Object.values(p.mejoras).reduce((a, b) => a + b, 0), bar = p.barco && p.barco.est, sit = donde();
    conAzar(serie, () => actualizar(dt)); const d = p.seg - pa; R.sitios[sit] = (R.sitios[sit] || 0) + d; R.tramos[R.tramos.length - 1].ventas += p.ventas - ven;
    if (p.red.est === "lista" && p.modo === "juega" && MB.falta() >= 0) R.sinPescar += d;
    if (p.enfados > enf && cl) for (const c of cl) if (c.patience <= 0 && !p.clientes.includes(c)) fallo("cliente enfadado", `quería ${c.wants} de ${especie(c.especie)}, le diste ${c.served}; su paciencia era de ${ent(c.maxPatience)} s; en la mesa había ${p.mesa[c.especie]} y en la bandeja ${p.bandeja[c.especie]}; estabas en ${nombreSitio(sit)}`);
    if (est === "recoge" && p.red.est === "rota") fallo("red rota", `el tiburón la rompió en ${dMar(rx, ry)}, con ${n} peces${ayuda ? "; la lanzó Nico" : ""}`);
    if (est === "recoge" && p.red.est === "lista") { if (!n && !algo) fallo("red vacía", `cayó en ${dMar(p.red.tx, p.red.ty)}${ayuda ? "; la lanzó Nico" : ""}`); else if (!ayuda) R.ok++; }
    for (const [b, e] of av) if (e === "pica" && (b.roba && b.est === "fuera" && !b.contada || b.reina && b.est === "vueltas" && b.t < 0)) { if (!b.reina) b.contada = true; fallo("robo de un ave", `se llevó de ${b.meta === POS.caja ? "la caja" : "la mesa"}; estabas en ${nombreSitio(sit)}`); }
    if (bar === "puerto" && p.barco.est === "zarpa" && !p.barco.lleno) fallo("barco a medias", `estabas en ${nombreSitio(sit)}`);
    { const q = Object.values(p.mejoras).reduce((a, b) => a + b, 0) - niv; if (q > 0) { R.compras += q; } }
    if (p.seg >= R.prox) { R.prox += 5; R.huellas.push(huella()); } fuera();
    if (p.modo === "fin") cierra(p.resumen.gana ? "ganada" : p.enfados >= 3 ? "perdida: se enfadaron tres clientes" : p.juego === "normal" || p.juego === "reto" ? "perdida: faltó dinero" : "terminada"); else if (p.modo === "pausa") R.parado = performance.now(); else if (R.n > TOPE) cierra("demasiado larga, grabada hasta aquí");
  }
  MB.actualizar = dt => {
    if (repitiendo) return; if (p.modo !== "juega" || !ini) { if (R && p.modo === "pausa" && !R.parado) R.parado = performance.now(); return actualizar(dt); }
    if (!R && !ini.hecha) { ini.hecha = true; abre(); } if (!R) return conAzar(serie, () => actualizar(dt)); paso(dt);
  };
  MB.lanzar = (x, y, ayuda) => {
    if (dentro || ayuda || !R || p.modo !== "juega") return lanzar(x, y, ayuda); mira(); fuera(); x = ent(x); y = ent(y); const va = conAzar(serie, () => lanzar(x, y)); R.lanzo = va ? 1 : 2; if (!va) return va;
    { const u = R.fallos[R.fallos.length - 1], T = "lanzar con la red ocupada"; if (u && u[1] === T && p.seg - u[0] < .45 && u[2].endsWith("volviendo")) { R.fallos.pop(); R.tramos[R.tramos.length - 1].fallos--; if (!--R.cuenta[T]) delete R.cuenta[T]; } } // el juego guardó ese toque y lanza ahora: no era un fallo
    R.lanz++; if (R.primera === null) R.primera = p.seg; if (R.tramos.length) R.tramos[R.tramos.length - 1].lanz++; anota(`L${x},${y};`); return va;
  };
  MB.espantar = (b, t, quien) => { if (dentro || quien || !R || p.modo !== "juega" || !b) return espantar(b, t, quien); R.espanto = 1; mira(); fuera(); anota(`E${p.aves.indexOf(b)};`); return conAzar(serie, () => espantar(b, t)); };
  MB.terminarYa = () => { if (!R) return terminarYa(); mira(); anota("F"); conAzar(serie, terminarYa); cierra("terminada por el jugador"); };

  // Girar la pantalla mueve a todos de sitio: también se apunta. Antes de empezar a jugar va con el principio de la partida
  const ponPostura = MB.ponPostura;
  MB.ponPostura = tum => {
    if (!R) { const va = ponPostura(tum); if (va && ini && !ini.hecha) (ini.giros = ini.giros || []).push(tum ? 1 : 0); return va; } if (!!tum === MB.C.tumbado) return false;
    const quieta = p.modo === "pausa"; mira(); ponPostura(tum); anota("O" + (tum ? 1 : 0)); R.ultDest = null; fuera(); if (quieta) R.parado = performance.now(); R.giros = (R.giros || 0) + 1; return true;
  };

  // ---- Final: guarda las tres últimas
  const empaca = como => {
    suelta(); const t = R.lento.slice().sort((a, b) => a - b), I = { ...ini, leccion: R.leccion, vuelo: R.vuelo }; delete I.hecha;
    return { v: MB.VERSION, cuando: R.cuando.toISOString(), como, dia: R.dia, mar: R.mar, nivel: R.nivel, juego: R.juego, clima: R.clima, reto: R.reto, prueba: I.ens, res: resultado(), pantalla: R.pantalla || pantalla(), fallos: R.fallos.slice(), cuenta: { ...R.cuenta }, tramos: tam(R.tramos), sitios: { ...R.sitios }, pausas: R.pausas, pausado: R.pausado, compras: R.compras, giros: R.giros || 0, lanz: R.lanz, ok: R.ok, toques: R.toques, primera: R.primera, sinPescar: R.sinPescar, cuadro: t.length ? [t[t.length >> 1], t[Math.floor(t.length * .95)]] : null,
      jugada: encoge(JSON.stringify({ ini: I, acc: R.acc.join(""), huellas: R.huellas, n: R.n })) };
  };
  const graba = actual => { try { localStorage.setItem(CLAVE, JSON.stringify({ listas, actual })); } catch (e) { try { localStorage.setItem(CLAVE, JSON.stringify({ listas: listas.slice(0, 1) })); } catch (e) {} } };
  function cierra(como) { const q = empaca(como); R = null; if (q.res.seg < 1) return; listas.unshift(q); listas.length = Math.min(3, listas.length); graba(); }
  const partidas = () => { const l = R ? [empaca("en marcha, en pausa")].concat(listas) : listas; return l.filter(q => q.res.seg >= 1).slice(0, 3); };
  try { const d = JSON.parse(localStorage.getItem(CLAVE) || "null"); if (d && Array.isArray(d.listas)) { listas = d.listas.filter(q => q && q.res && q.jugada); if (d.actual && d.actual.jugada) { d.actual.como = "se cerró el juego a medias"; listas.unshift(d.actual); } listas.length = Math.min(3, listas.length); } } catch (e) {}

  // ---- Informe
  const pantalla = () => typeof innerWidth === "number" ? `${innerWidth} x ${innerHeight}, ${innerWidth > innerHeight ? "tumbada" : "de pie"}${MB.postura ? `, juego ${MB.C.tumbado ? "tumbado" : "de pie"}${MB.postura.giro ? " y girado" : ""}, opción ${MB.postura.NOMBRES[MB.postura.opcion].toLowerCase()}` : ""}, densidad ${un(window.devicePixelRatio || 1)}${MB.campo.x1 - MB.campo.x0 > W ? ", mar ancho" : ""}` : "sin pantalla";
  function cuenta1(q, i) {
    const C = Object.entries(q.cuenta), tot = C.reduce((a, [, n]) => a + n, 0), m = MB.MODOS && MB.MODOS[q.juego], meta = q.juego === "normal" || q.juego === "reto";
    return [`PARTIDA ${i + 1}${i ? "" : " (la última)"}: ${q.juego === "normal" ? `día ${q.dia}` : `modo ${m && m.nombre || q.juego}`}, ${q.mar}, nivel ${q.nivel}${q.prueba ? ", de prueba" : ""}`, `Fecha: ${new Date(q.cuando).toLocaleString("es-ES")}. Versión: ${q.v}. Pantalla: ${q.pantalla}`, `Final: ${q.como}. ${meta ? `Vendido $${q.res.ventas} de $${q.res.meta}. ` : ""}Puntos ${q.res.puntos}. Clientes enfadados ${q.res.enfados}`,
      `Tiempo: ${seg(q.res.seg)} jugando${q.pausas ? `, ${q.pausas} ${q.pausas === 1 ? "pausa" : "pausas"} (${seg(q.pausado)})` : ""}${q.giros ? `, pantalla girada ${q.giros} ${q.giros === 1 ? "vez" : "veces"}` : ""}. Tiempo que hacía: ${q.clima}${q.reto ? `. Reto: ${q.reto}` : ""}`, `Redes: ${q.lanz} lanzadas, ${q.ok} con pesca${q.primera === null ? "" : `, la primera a los ${un(q.primera)} s`}. Red libre mientras faltaba pescado: ${ent(q.sinPescar)} s. Mejoras compradas: ${q.compras}. Toques en la pantalla: ${q.toques}`,
      `Dónde estuvo: ${Object.entries(q.sitios).filter(([, s]) => s >= .5).sort((a, b) => b[1] - a[1]).map(([k, s]) => `${nombreSitio(k)} ${ent(s)} s`).join(", ")}`, `Por tramos de ${TRAMO} s: ${q.tramos.map((t, k) => `${seg(k * TRAMO)} ventas $${t.ventas}, redes ${t.lanz}, fallos ${t.fallos}`).join(" | ")}`, ...(q.cuadro ? [`Fluidez: una imagen cada ${ent(q.cuadro[0])} ms (las lentas, ${ent(q.cuadro[1])} ms)`] : []),
      `Fallos: ${tot}${tot ? ` (${C.sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ")})` : ""}`, ...q.fallos.map(f => `  ${seg(f[0])} ${f[1]}: ${f[2]}`)].join("\n");
  }
  function informe() {
    const l = partidas(); if (!l.length) return "INFORME DE MUELLE BRAVO\nTodavía no hay ninguna partida guardada.";
    return [`INFORME DE MUELLE BRAVO`, `Versión del juego: ${MB.VERSION}`, `Pantalla: ${pantalla()}`, ...(typeof navigator === "object" && navigator.userAgent ? [`Navegador: ${navigator.userAgent}`] : []), ...(errores.length ? [`Errores del programa: ${errores.join(" | ")}`] : []), "", ...l.flatMap((q, i) => [cuenta1(q, i), ""]), "PARA REPETIR LAS PARTIDAS (no hace falta leerlo, pero pégalo también)", ...l.map((q, i) => `#${i + 1} ${JSON.stringify(q.res)}\n${q.jugada}#`), "FIN DEL INFORME"].join("\n");
  }
  const lee = t => [...t.matchAll(/#(\d)\s+(\{[^}]*\})\s*([\w\-\s]+)#/g)].map(m => ({ num: +m[1], res: JSON.parse(m[2]), jugada: m[3].replace(/\s/g, "") }));

  // ---- Repetir una partida guardada, sin pantalla. Usa el juego entero: solo para las pruebas, nunca con la partida de alguien abierta
  let repitiendo = false;
  function repite(q, alPaso) {
    const J = JSON.parse(estira(q.jugada)), I = J.ini, A = J.acc, G = { mejorar: MB.alMejorar, terminar: MB.alTerminar, guardar: MB.guardar, hoy: MB.hoy }, h = [], antes = MB.C.tumbado; let i = 0, n = 0, prox = 5, ult = null, mal = ""; R = null; repitiendo = true; ponPostura(!!I.tum);
    MB.alMejorar = () => { p.modo = "pausa"; }; MB.alTerminar = MB.guardar = () => {}; MB.hoy = () => I.hoy; const num = () => { let s = ""; while (i < A.length && A[i] !== ";") s += A[i++]; i++; return s.split(",").map(Number); };
    try {
      MB.ensayo = I.ens ? {} : null; MB.juegoFijo = I.juego; MB.retoFijo = I.reto; MB.climaFijo = I.clima; MB.puertoFijo = I.puerto; MB.ayudaFija = I.ayuda; Object.assign(p, tam(I.foto)); p.subidas = []; p.ayudanteOn = I.ayudante; p.suave = I.suave; p.puerto = I.pu; Object.assign(MB.visto, I.visto); MB.ponCampo();
      ini = I; arranca(); (I.giros || []).forEach(g => ponPostura(!!g)); p.leccion = I.leccion; p.vuelo = I.vuelo; p.modo = "juega";
      while (i < A.length && p.modo !== "fin") {
        const c = A[i++];
        if (c >= "a" && c <= "l") { let r = ""; while (A[i] >= "0" && A[i] <= "9") r += A[i++]; const dt = (c.charCodeAt(0) - 96) / FPS; for (let k = +r || 1; k > 0 && p.modo !== "fin"; k--) { p.modo = "juega"; conAzar(serie, () => actualizar(dt)); n++; if (p.seg >= prox) { prox += 5; h.push(huella()); } if (p.modo === "juega") MB.efectos(dt); if (alPaso) alPaso(dt); } continue; }
        if (c === "M") { const [x, y] = num(); ult = { x, y }; p.destino = { x, y }; } else if (c === "m") { const x = (ult || p.destino).x + A.charCodeAt(i++) - 75, y = (ult || p.destino).y + A.charCodeAt(i++) - 75; ult = { x, y }; p.destino = { x, y }; } else if (c === "N") { p.destino = null; ult = null; }
        else if (c === "L") { const [x, y] = num(); conAzar(serie, () => lanzar(x, y)); } else if (c === "E") { const [k] = num(); if (p.aves[k]) conAzar(serie, () => espantar(p.aves[k], "¡Fuera!")); } else if (c === "V") p.vuelo = 0; else if (c === "A") p.ayudanteOn = A[i++] === "1"; else if (c === "S") p.suave = A[i++] === "1";
        else if (c === "C") { [MB.visto.x0, MB.visto.x1] = num(); MB.ponCampo(); } else if (c === "O") { ponPostura(A[i++] === "1"); ult = null; } else if (c === "B") { [p.banco, p.xp] = num(); } else if (c === "P") num(); else if (c === "F") conAzar(serie, terminarYa); else { mal = `letra rara ${c} en ${i}`; break; }
      }
    } finally { MB.alMejorar = G.mejorar; MB.alTerminar = G.terminar; MB.guardar = G.guardar; MB.hoy = G.hoy; repitiendo = false; }
    const res = resultado(); ponPostura(antes); const d = J.huellas.findIndex((v, k) => v !== h[k]); return { res, igual: !mal && JSON.stringify(res) === JSON.stringify(q.res), desde: d < 0 ? null : d * 5, pasos: n, esperados: J.n, mal };
  }

  // ---- Toques en la pantalla que no sirven de nada. Dicen mucho: el jugador quería algo y el juego no lo hizo
  if (typeof document === "object" && document.getElementById) {
    const cv = document.getElementById("juego"); let ini0 = null; const punto = e => { const q = MB.postura.punto(e), V = MB.vista; return { x: ent((q.x - V.ox) / V.esc), y: ent((q.y - V.oy) / V.esc) }; };
    cv.addEventListener("pointerdown", e => { if (!R || p.modo !== "juega" || ini0) return; R.toques++; R.lanzo = R.espanto = 0; const q = punto(e); ini0 = { q, tum: MB.C.tumbado, id: e.pointerId, roto: p.red.est, aves: p.aves.some(b => b.est !== "fuera" && b.t > -.2 && Math.hypot(b.x - q.x, b.y - q.y) < 120), cerca: MB.cerca("red", 62) }; }, true);
    cv.addEventListener("pointerup", e => { const t = ini0; if (!t || e.pointerId !== t.id) return; ini0 = null; if (t.tum !== MB.C.tumbado) return; setTimeout(() => {
      if (!R) return; const d = `en ${dMar(t.q.x, t.q.y)}; estabas en ${nombreSitio(donde())}`; if (R.espanto) return; if (t.aves) fallo("toque a un ave sin darle", d); else if (R.lanzo === 2) fallo("lanzar con la red ocupada", `${d}; la red estaba ${{ vuela: "volando", hunde: "hundiéndose", recoge: "volviendo", rota: "rota" }[t.roto] || t.roto}`); else if (MB.esMar(t.q.x, t.q.y) && !t.cerca) fallo("tocar el mar lejos de la manivela", d);
    }, 0); }, true);
    cv.addEventListener("pointercancel", () => { ini0 = null; }, true);
    window.addEventListener("error", e => { if (errores.length < 5) errores.push(`${e.message} (${String(e.filename).split("/").pop()}:${e.lineno})`); });
    window.addEventListener("pagehide", () => { if (R && R.n) graba(empaca("en marcha")); });
  }
  MB.registro = {
    // El tiempo entre imágenes, en pasos iguales de 1/240 de segundo. Lo que sobra pasa a la imagen siguiente, así el reloj no se atrasa
    paso: real => { if (R && real > 0 && real < .5 && p.modo === "juega" && R.lento.length < 30000) R.lento.push(ent(real * 1000)); resto += Math.min(.05, real) * FPS; const u = Math.max(0, Math.min(12, ent(resto))); resto = Math.max(-1, Math.min(1, resto - u)); return u / FPS; },
    informe, partidas, lee, repite, encoge, estira, ultima: () => listas[0], inicio: () => ini
  };
})();

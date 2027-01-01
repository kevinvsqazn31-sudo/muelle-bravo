"use strict";
// Reglas del juego. No dibuja nada: solo cambia el estado (MB.p).
(() => {
  const Math = MB.mates; // azar y cuentas que se pueden repetir (azar.js)
  const { W, POS, MEJORAS, ORILLA, MUELLE_FIN, DIA } = MB, toca = MB.sonido.toca;
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  Object.assign(MB, { rnd, clamp, dist });
  const p = MB.p = {
    modo: "inicio", dia: 1, tiempo: DIA, ventas: 0, meta: 130, banco: 0, enfados: 0, reloj: 0, pausa: 0, temblor: 0,
    juego: "normal", seg: 0, eterno: false, regla: "", jefe: null, aves: [], ola: { espera: 12 }, animales: [], equipo: ["gato"], xp: 0, subidas: [], cofres: 0, paraCofre: 0, misiones: null, records: { sinfin: 0, aves: 0, torneo: 0 }, retoHecho: "", espantadas: 0, resumen: null,
    coleccion: { raros: {}, aves: {}, jefes: {}, cobradas: {} }, rarosNuevos: [], barriles: [], barrilT: 9, efectos: {}, clima: "sol", vencidos: 0, leccion: -1, visto: {}, sabe: {}, cuentas: {}, medallas: {}, adornos: {}, porVer: { peces: [], raros: [], medallas: [] },
    coronas: [], nuevas: [], mejoras: MB.SIN_MEJORAS(), traje: "clasico", trajes: ["clasico"], ayudanteOn: true, suave: false,
    jug: { x: 170, y: 440, dir: 1, anda: false, fase: 0, carga: 0, gesto: "", gt: 0 },
    mar: "caribe", obras: Object.fromEntries(Object.keys(MB.MARES).map(k => [k, 0])), albumes: Object.fromEntries(Object.keys(MB.MARES).map(k => [k, [0, 0, 0, 0]])), tibs: [], reto: null, puntos: 0, racha: 0, total: 0, record: 0,
    red: { est: "lista", x: 0, y: 0, tx: 0, ty: 0, t: 0, rota: 0, presos: [], alto: 0, raro: -1 },
    peces: [], clientes: [], vuelos: [], particulas: [], ondas: [], textos: [], raciones: 0, mesa: [0, 0, 0, 0], bandeja: [0, 0, 0, 0], corte: [], caja: 0, destino: null,
    apuntando: null, compra: { clave: null, t: 0 }, saltos: { mesa: 0, servir: 0, caja: 0, red: 0, gato: 0 }, efecto: null, nico: { t: 0, texto: "", visto: 0, x: 22, y: 404, dir: 1, fase: 0, anda: false, tarea: "", carga: [0, 0, 0, 0] }, huellas: []
  };
  MB.BRILLO = { red: ['#fff3d6', '#ffffff', '#8ff0ff', '#eef4f8', '#ff9a86', '#ffe07a', '#ffffff', '#7dffb0', '#6fd4ff', '#ffe98f'], botas: ['#e9d3a4', '#e9d3a4', '#fff3c9', '#ffb199', '#ffd0b0', '#ffe07a', '#cfe4f2', '#8ff0b8', '#7fd8ff', '#ffe98f'] }; // color de las chispas en cada aspecto
  const tiburon = i => ({ i, x: i ? 110 : 320, y: i ? 220 : 160, dir: i ? 1 : -1, jefe: false, vx: 0, vy: 0, aviso: 0, descanso: 2 + i, lado: 1, muerde: 0, furia: 0, loco: 0 }); p.tibs = [tiburon(0)];
  Object.defineProperty(p, "tib", { get: () => p.tibs[0] }); Object.defineProperty(p, "album", { get: () => p.albumes[MB.mar().clave] }); // el álbum es el del mar en el que estás
  let lances = [], corteT = 0, paso = 0, llegaT = 1, ayudaT = 3, ultimo = 0, avisado = false;
  const N = k => p.mejoras[k], L = k => MB.look(N(k)), D = () => p.juego === "sinfin" ? 1 + p.seg / 22 : p.juego === "reto" ? Math.max(4, Math.min(p.dia, 14)) : p.juego === "calma" ? 1 : p.juego === "torneo" ? 6 + p.vencidos * 2 : p.dia <= 100 ? p.dia : 100 + Math.min(20, (p.dia - 100) * .15); // D = dificultad
  MB.dificultad = D;
  MB.radioRed = () => MEJORAS.red.radio(N("red")) * (p.regla === "red" ? .72 : 1) * (p.efectos.iman > 0 ? 1.3 : 1); MB.maxRed = () => MEJORAS.red.peces(N("red"));
  MB.maxBandeja = () => MEJORAS.bandeja.raciones(N("bandeja")); MB.velocidad = () => (p.efectos.botas > 0 ? 1.45 : 1) * MEJORAS.botas.velocidad(N("botas")) * (1 - MEJORAS.botas.peso(N("botas")) * Math.min(1, p.jug.carga / MB.maxBandeja()));
  MB.coste = m => MB.costeDe(m, N(m.clave)); MB.VUELO = .62; MB.HUNDE = .34; // segundos que la red vuela y se hunde

  // ---- Especies: lo que piden, lo que hay y lo que falta
  MB.pidenClientes = () => { const n = [0, 0, 0, 0]; p.clientes.forEach(c => { n[c.especie] += c.wants - c.served; }); return n; };
  MB.piden = () => MB.pidenClientes().map((n, i) => n + MB.pideBarco(i)); // clientes y barco
  MB.hay = i => p.mesa[i] + p.bandeja[i] + p.nico.carga[i] + p.corte.reduce((a, s) => a + (s === i), 0);
  MB.falta = () => { const c = p.clientes.find(c => MB.pidenClientes()[c.especie] > MB.hay(c.especie)); return c ? c.especie : MB.gruaFalta(); };
  const contar = () => { p.raciones = p.mesa.reduce((a, b) => a + b, 0); p.jug.carga = p.bandeja.reduce((a, b) => a + b, 0); };

  // ---- Guardado (también lee la partida de la versión anterior)
  const CLAVE = "muelle_bravo_save_v2";
  const leer = t => { try { const d = JSON.parse(t || "null"); return d && typeof d === "object" && Number.isFinite(d.dia) && d.v <= 4 ? d : null; } catch (e) { return null; } }; // si está rota, se usa la copia
  // Todo lo que se guarda. En las pruebas y los retos se guarda la partida de verdad, que espera en MB.ensayo
  const PERSISTE = ["dia", "banco", "albumes", "mar", "obras", "total", "record", "mejoras", "xp", "equipo", "cofres", "paraCofre", "misiones", "records", "retoHecho", "coleccion", "cuentas", "medallas", "adornos", "visto", "sabe"];
  MB.foto = () => JSON.parse(JSON.stringify(Object.fromEntries(PERSISTE.map(k => [k, p[k]]))));
  let cargado = false; // hasta que no se lee la partida no se guarda nada: si no, salir mientras carga la borraría
  MB.guardar = () => { if (!cargado) return; try { const previa = localStorage.getItem(CLAVE); if (leer(previa)) localStorage.setItem(CLAVE + "_copia", previa); const q = MB.ensayo || p, d = Object.fromEntries(PERSISTE.map(k => [k, q[k]])); localStorage.setItem(CLAVE, JSON.stringify({ v: 4, ...d, banco: q.banco + (MB.ensayo ? 0 : p.caja), traje: MB.probando ? "clasico" : p.traje, trajes: p.trajes, ayudanteOn: p.ayudanteOn, suave: p.suave, musica: MB.sonido.ajustes.musica, efectos: MB.sonido.ajustes.efectos })); } catch (e) {} };
  // Las partidas de antes tenían 5 niveles: pasan a la escala de 100 con el mismo dibujo y, al menos, la misma fuerza
  const ANTES = [1, 12, 22, 33, 50], aCien = (k, n) => k === "ayudante" || k === "gato" ? (n > 0 ? 10 : 0) : ANTES[clamp(n, 0, 4)];
  MB.cargar = () => {
    try {
      const nuevo = leer(localStorage.getItem(CLAVE)) || leer(localStorage.getItem(CLAVE + "_copia")), viejo = nuevo ? null : JSON.parse(localStorage.getItem("muelle_bravo_save_v1") || "null");
      const num = (v, d) => Number.isFinite(v) ? v : d;
      if (nuevo) {
        p.dia = Math.max(1, Math.floor(num(nuevo.dia, 1))); p.banco = Math.max(0, num(nuevo.banco, 0));
        const u = nuevo.mejoras || {}, cien = nuevo.v >= 4, base = MB.SIN_MEJORAS();
        for (const k in MEJORAS) { const n = Math.floor(num(u[k], cien ? base[k] : 0)); p.mejoras[k] = cien ? clamp(n, base[k], MB.MAX) : MEJORAS[k].animal && k !== "gato" ? 0 : aCien(k, n); }
        p.migrada = !cien; p.xp = Math.max(0, num(nuevo.xp, Math.max(0, p.dia - 1) * 60)); p.cofres = Math.max(0, Math.floor(num(nuevo.cofres, 0))); p.paraCofre = clamp(Math.floor(num(nuevo.paraCofre, 0)), 0, 2); p.retoHecho = String(nuevo.retoHecho || "");
        p.equipo = (Array.isArray(nuevo.equipo) ? nuevo.equipo : []).filter((k, i, l) => MB.ANIMALES[k] && p.mejoras[k] > 0 && l.indexOf(k) === i).slice(0, 3); if (!p.equipo.length) p.equipo = ["gato"];
        const mi = nuevo.misiones; p.adornos = {}; for (const k in MB.ADORNOS) { const q = nuevo.adornos && nuevo.adornos[k]; if (q === 1 || q === 2) p.adornos[k] = q; } p.misiones = mi && Array.isArray(mi.lista) && mi.lista.every(m => m && MB.MISIONES[m.id] && Number.isFinite(m.meta) && Number.isFinite(m.van)) ? mi : null; for (const k in p.records) p.records[k] = Math.max(0, num(nuevo.records && nuevo.records[k], 0));
        for (const k in p.coleccion) { p.coleccion[k] = {}; const c = nuevo.coleccion && nuevo.coleccion[k]; if (c && typeof c === "object") for (const q in c) if (Number.isFinite(c[q]) && c[q] > 0) p.coleccion[k][q] = c[q]; }
        for (const [k, tope] of [["cuentas", 1e12], ["medallas", 3], ["visto", 1e6], ["sabe", 1]]) { p[k] = {}; const c = nuevo[k]; if (c && typeof c === "object") for (const q in c) if (Number.isFinite(c[q]) && c[q] > 0 && (k !== "medallas" || MB.LOGROS[q])) p[k][q] = Math.min(tope, c[q]); } if (!nuevo.cuentas) p.sembrar = true; if (p.dia > 1 || p.xp > 0) p.visto.leccion = 1;
        p.trajes = ["clasico", ...(Array.isArray(nuevo.trajes) ? nuevo.trajes.filter(t => t !== "clasico" && MB.TRAJES[t]) : [])]; for (const k in MB.TRAJES) if (MB.TRAJES[k].nivel <= MB.nivelDe(p.xp).n && !p.trajes.includes(k)) p.trajes.push(k);
        p.traje = p.trajes.includes(nuevo.traje) ? nuevo.traje : "clasico"; const al = nuevo.albumes || { caribe: nuevo.album }, ob = nuevo.obras || { caribe: p.dia - 1 }; // las partidas de antes estrenan su muelle según los días ganados
        for (const k in MB.MARES) { p.albumes[k] = [0, 0, 0, 0].map((_, i) => Array.isArray(al[k]) ? Math.max(0, num(al[k][i], 0)) : 0); p.obras[k] = Math.max(0, Math.floor(num(ob[k], 0))); }
        // avisaMar: mares que no existían en su partida y ya le tocan; se avisa al ganar
        p.avisaMar = Object.keys(MB.MARES).filter(k => MB.MARES[k].tras && !(k in ob) && MB.abierto(k)); p.total = Math.max(0, num(nuevo.total, 0)); p.record = Math.max(0, num(nuevo.record, 0)); p.mar = MB.MARES[nuevo.mar] && MB.abierto(nuevo.mar) ? nuevo.mar : "caribe"; p.ayudanteOn = nuevo.ayudanteOn !== false; p.suave = !!nuevo.suave;
        MB.sonido.ajustes.musica = nuevo.musica !== false; MB.sonido.ajustes.efectos = nuevo.efectos !== false;
      } else if (viejo) {
        p.dia = Math.max(1, Math.floor(num(viejo.day, 1))); p.banco = Math.max(0, num(viejo.bank, 0));
        const al = JSON.parse(localStorage.getItem("muelle_bravo_album") || "null"); if (Array.isArray(al)) p.albumes.caribe = p.albumes.caribe.map((_, i) => Math.max(0, num(al[i], 0))); p.obras.caribe = p.dia - 1; const u = viejo.upgrades || {}; p.migrada = true; p.xp = (p.dia - 1) * 60; for (const k in MEJORAS) p.mejoras[k] = MEJORAS[k].animal && k !== "gato" ? 0 : k === "ayudante" || k === "gato" ? aCien(k, num(u[k], 0)) : aCien(k, [0, 1, 3, 4][clamp(num(u[k], 0), 0, 3)]);
      }
    } catch (e) {}
    cargado = true; if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) p.suave = true;
  };

  // ---- Efectos
  // Si dos avisos caen en el mismo sitio, el nuevo busca un hueco encima, y si no cabe, debajo
  const texto = MB.texto = (x, y, t, color = "#fff", tam = 17) => {
    x = clamp(x, ...MB.C.texto()); const an = q => String(q.t).length * q.tam * .29, yo = { t, tam }, choca = y => p.textos.some(o => o.vida > .45 && Math.abs(o.x - x) < an(o) + an(yo) && Math.abs(o.y - y) < (o.tam + tam) * .52);
    let q = y; for (let i = 1; i < 13 && choca(q); i++) q = y + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * tam * .62; if (q < MB.techo) q = Math.max(y, MB.techo); p.textos.push({ x, y: q, t, color, tam, vida: 1.4, max: 1.4 });
    // Como mucho cuatro avisos a la vez: se va antes el más pequeño y más viejo, para que se lea lo importante
    const sobran = p.textos.slice(0, -1).filter(o => !o.fijo && o.vida > .3).sort((a, b) => a.tam - b.tam || a.vida - b.vida); for (let i = 0; i < sobran.length - 3; i++) sobran[i].vida = .3;
  };
  function chispas(x, y, color, n, o = {}) {
    if (p.suave) n = Math.ceil(n / 3);
    for (let i = 0; i < n && p.particulas.length < 220; i++) {
      const a = rnd(o.a0 ?? Math.PI * 1.1, o.a1 ?? Math.PI * 1.9), v = rnd(o.v0 ?? 50, o.v1 ?? 170);
      p.particulas.push({ x: x + rnd(-1, 1) * (o.ancho || 0), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(o.r0 ?? 1.5, o.r1 ?? 3.6), color, tipo: o.tipo || "gota", g: o.g ?? 330, vida: rnd(.4, o.vida ?? .85), giro: rnd(0, 6) });
    }
  }
  MB.chispas = chispas;
  const onda = (x, y, r, d = 1) => { if (p.ondas.length < 30) p.ondas.push({ x, y, r, t: 0, d }); };
  const golpe = (tem, par = 0) => { if (!p.suave) { p.temblor = Math.min(1, p.temblor + tem); p.pausa = Math.max(p.pausa, par); } };
  const salto = k => { p.saltos[k] = 1; };

  // ---- Puntos y racha: cada red buena seguida sube el multiplicador, hasta x5
  const RETO = () => MB.RETOS[p.reto] || { tiburones: 1, furia: 0, puntos: 1 };
  MB.multi = () => Math.min(5, 1 + Math.floor(p.racha / 2));
  const sumar = (n, conRacha) => { const q = Math.round(n * (conRacha ? MB.multi() : 1) * MB.mar().puntos * RETO().puntos * (MB.clima().puntos || 1)); p.puntos += q; p.brinco = 1; return q; };
  const pierdeRacha = () => { if (p.racha >= 2) texto(MB.C.racha.x, MB.C.racha.y, "Racha perdida", "#ffd0c9", 15); p.racha = 0; };

  function pez(borde) {
    let tipo = Math.random() < (MB.clima().oro || .06) ? 3 : Math.floor(rnd(0, 3)); if (borde) { const q = MB.falta(); if (q >= 0 && Math.random() < .4 && p.peces.filter(f => f.tipo === q).length < (q === 3 ? 4 : 16)) tipo = q; } // el mar ayuda con lo que falta
    const oro = tipo === 3, dir = Math.random() < .5 ? -1 : 1, y = rnd(86, ORILLA - 28);
    return { x: borde ? (dir > 0 ? -20 : W + 20) : rnd(10, W - 10), y, vx: dir * (oro ? 46 : rnd(16, 34)), tam: rnd(.85, 1.08), oro, tipo, f: rnd(0, 6), nace: borde ? 0 : undefined };
  }
  const enZona = f => f.x > -30 && f.x < W + 30; // en una tableta hay peces fuera de esta zona, pero no cuentan
  MB.nuevoDia = () => {
    corteT = paso = 0; ultimo = Math.floor(rnd(0, 6)); p.reloj = rnd(0, 900); p.nico.paso = 0; Object.assign(p.jug, { fase: 0, vv: 0, vuelco: 0, va: 0, xa: 170, mezcla: 0, gt: 0, dir: 1 }); p.jug.xa = MB.C.inicio.x; // lo que quedaba de la partida anterior no cuenta
    { const g = !!p.puerto; p.puerto = MB.puerto(); if (g !== p.puerto) MB.ponCampo(); p.vuelo = 0; p.lanzadas = []; }
    p.juego = MB.juegoFijo || "normal"; p.eterno = p.juego === "calma" || p.juego === "sinfin"; p.seg = 0; p.vencidos = 0; p.leccion = -1; p.ayudaHoy = p.juego === "normal" && !MB.ensayo ? MB.ayudaDia() : MB.ensayo && MB.ayudaFija || 0; p.clima = MB.climaFijo || (p.juego === "normal" && !MB.ensayo ? MB.climaDelDia(p.dia) : "sol"); Object.assign(p, { barriles: [], barrilT: p.juego === "torneo" ? 6 : rnd(7, 13), efectos: {}, porVer: { peces: [], raros: [], medallas: [] } }); p.regla = p.juego === "reto" ? MB.retoDiario().clave : "";
    Object.assign(p, { tiempo: p.juego === "aves" || p.juego === "torneo" ? 60 : DIA, ventas: 0, meta: Math.round(MB.metaDelDia(p.juego === "reto" ? D() : p.dia) * (p.juego === "reto" ? .9 : 1) / 10) * 10, espantadas: 0, rarosNuevos: [], aves: [], resumen: null, jefe: null, enfados: 0, temblor: 0, pausa: 0, raciones: 0, mesa: [0, 0, 0, 0], bandeja: [0, 0, 0, 0], corte: [], caja: 0, puntos: 0, racha: 0, reto: MB.retoFijo !== undefined ? MB.retoFijo : p.juego === "normal" ? MB.retoDelDia(p.dia) : p.regla === "dos" ? "dos" : null, destino: null, apuntando: null, clientes: [], vuelos: [], particulas: [], ondas: [], coronas: [], nuevas: [], textos: [], efecto: null });
    Object.assign(p.jug, { x: MB.C.inicio.x, y: MB.C.inicio.y, carga: 0, anda: false, gesto: "" });
    if (p.reto && RETO().meta) p.meta = Math.round(p.meta * (RETO().meta - Math.min(.14, Math.max(0, p.dia - 100) * .002)) / 10) * 10; // de los 100 días en adelante, dos tiburones piden algo menos
    MB.preparaPuerto(); const mas = MB.conPuerto() ? MB.GRAN.tiburones : 0; if (mas) p.meta = Math.round(p.meta * MB.GRAN.meta / 10) * 10; if (p.ayudaHoy) { p.meta = Math.round(p.meta * (1 - p.ayudaHoy) / 10) * 10; if (!MB.climaFijo && (p.clima === "viento" || p.clima === "niebla")) p.clima = "sol"; }
    p.tibs = Array.from({ length: p.juego === "calma" || p.juego === "aves" ? 0 : RETO().tiburones + mas }, (_, i) => Object.assign(tiburon(i), { furia: Math.min(.85, RETO().furia + Math.min(.3, (D() - 1) * .03)) }));
    if (RETO().jefe) { const v = RETO().jefe === "tiburon" ? 9 + Math.min(9, Math.floor(p.dia / 10)) : 10 + Math.min(20, Math.floor(p.dia / 5)); p.jefe = { tipo: RETO().jefe, vida: v, max: v, fin: false, t: 0 }; if (p.jefe.tipo === "tiburon") p.tib.jefe = true; }
    if (p.juego === "torneo") MB.jefeTorneo(0); p.huellas = []; Object.assign(p.red, { est: "lista", x: 0, y: 0, t: 0, tx: 0, ty: 0, ayuda: false, presos: [], raro: -1, barril: null }); p.ola = { espera: p.juego === "aves" ? 2 : rnd(12, 16), n: 0 }; if (p.juego === "aves") { p.mesa = [10, 10, 10, 0]; contar(); } if (MB.prepararEquipo) MB.prepararEquipo(); p.compra = { clave: null, t: 0 };
    lances = []; llegaT = 1; ayudaT = 3; avisado = false; p.peces = Array.from({ length: 52 }, () => pez(false)); { const { x0, x1 } = MB.campo, fuera = Math.round(52 * (x1 - x0 - W) / W); for (let i = 0; i < fuera; i++) { const f = pez(false), q = rnd(0, x1 - x0 - W); f.x = q < -x0 ? x0 + q : W + q + x0; p.peces.push(f); } }
  };

  MB.ayudaDia = () => { const n = (p.cuentas.fallos || 0) - MB.AYUDA.desde + 1; return n > 0 ? Math.min(MB.AYUDA.tope, n * MB.AYUDA.baja) : 0; }; // cuánto baja la meta por las veces que se ha perdido este día

  // ---- Pesca
  MB.lanzar = (x, y, porAyudante) => {
    const r = p.red; if (r.est !== "lista") return false;
    Object.assign(r, { est: "vuela", t: 0, x: POS.red.x, y: POS.red.y, presos: [], raro: -1, barril: null, tx: MB.agua(x + MB.soplo(), y).x, ty: MB.agua(x, y).y, ayuda: !!porAyudante });
    lances.push({ x: r.tx, y: r.ty }); if (lances.length > 5) lances.shift();
    if (!porAyudante) { p.jug.gesto = "lanza"; p.jug.gt = 0; p.jug.dir = r.tx > p.jug.x ? 1 : -1; }
    salto("red"); toca.lanzar(); return true;
  };
  MB.soplo = () => (MB.clima().empuja || 0) * (p.dia % 2 ? 1 : -1); // el viento lleva la red hacia un lado
  function moverRed(dt) {
    const r = p.red, R = MB.radioRed(); r.t += dt;
    if (r.est === "vuela") {
      const k = Math.min(1, r.t / MB.VUELO); r.x = POS.red.x + (r.tx - POS.red.x) * k; r.y = POS.red.y + (r.ty - POS.red.y) * k; r.alto = Math.sin(Math.pow(k, .8) * Math.PI) * 78;
      { const n = L("red"), g = k * 5.2 + rnd(0, 6.28); if (Math.random() < dt * (14 + n * 6)) chispas(r.x + Math.cos(g) * R * .8 * k, r.y - r.alto + Math.sin(g) * R * .6 * k, MB.BRILLO.red[n], n > 2 ? 2 : 1, { tipo: n > 2 ? "estrella" : "gota", v0: 5, v1: 40, g: 90, vida: .7, r0: 1.4, r1: 1.8 + n * .24 }); } // estela de la red
      if (k >= 1) {
        r.alto = 0;
        p.peces = p.peces.filter(f => { if (r.presos.length < MB.maxRed() && dist(f, r) < R) { f.rx = (f.x - r.x) / R * .7; f.ry = (f.y - r.y) / R * .6; r.presos.push(f); return false; } return true; }); MB.pillaBarril(r, R);
        if (!r.ayuda && p.juego !== "aves" && Math.random() < (p.juego === "calma" ? .16 : .03 + L("red") * .004) * (MB.clima().raro || 1)) r.raro = MB.tocaRaro();
        r.est = "hunde"; r.t = 0; const lleno = r.presos.length / MB.maxRed(); toca.agua(.6 + L("red") * .05 + lleno * .3); golpe(.12 + lleno * .3, lleno >= 1 ? .09 : lleno >= .5 ? .045 : 0);
        chispas(r.x, r.y, "#e9fbff", Math.round(10 + L("red") * 2 + lleno * 16), { ancho: R * .8, v1: 190 + L("red") * 8 }); onda(r.x, r.y, R, 1); onda(r.x, r.y, R * .6, .8); onda(r.x, r.y, R * 1.35, 1.3); p.coronas.push({ x: r.x, y: r.y, r: R, n: L("red"), k: .6 + lleno * .45, t: 0 }); if (L("red") > 2) chispas(r.x, r.y - 8, MB.BRILLO.red[L("red")], 10 + lleno * 10, { tipo: "estrella", ancho: R * .8, v0: 90, v1: 230, r0: 2, r1: 4.4 });
        if (r.presos.length >= MB.maxRed()) { texto(r.x, r.y - R - 14, `¡${r.presos.length} PECES!`, "#ffe58a", 32); texto(r.x, r.y - R + 8, "Red llena", "#ffffff", 17); } else if (r.presos.some(f => f.oro)) texto(r.x, r.y - R - 12, `¡${MB.ESPECIES[3].nombre}!`, "#ffe58a", 24); else if (r.presos.length > 2) texto(r.x, r.y - R - 12, `¡${r.presos.length} peces!`, "#ffffff", 22);
      }
    } else if (r.est === "hunde") { // los plomos la llevan al fondo y se cierra sobre los peces
      if (Math.random() < dt * 40) chispas(r.x + rnd(-1, 1) * R * .5, r.y + rnd(-6, 10), "#e9fbff", 1, { a0: 4.3, a1: 5.1, v0: 10, v1: 40, g: -60, vida: .6, r0: 1.4, r1: 3 }); if (r.t >= MB.HUNDE) { r.est = "recoge"; r.t = 0; }
    } else if (r.est === "recoge") {
      const dur = MEJORAS.red.recogida(N("red")), k = Math.min(1, r.t / dur), u = MB.viaje(r.tx, k); r.x = r.tx + (POS.red.x - r.tx) * u; r.y = r.ty + (POS.red.y - r.ty) * u;
      if (MB.esMar(r.x, r.y)) { if (Math.random() < dt * 16) onda(r.x + rnd(-1, 1) * R * .6, r.y + R * .3, 13, .6); }
      else if (Math.random() < dt * 40) chispas(r.x + rnd(-20, 20), r.y + 10, "#c9f3fb", 1, { a0: 1.2, a1: 1.9, v0: 5, v1: 30, vida: .5 });
      const m = MB.esMar(r.x, r.y) && p.tibs.find(s => Math.hypot(s.x - r.x, s.y - r.y) < Math.min(R, 66) * .6 + (s.loco > 0 ? 19 : 14) + (s.jefe ? 6 : 0));
      if (m) {
        r.est = "rota"; r.rota = r.dura = r.ayuda ? 2.5 : 4; p.tibs.forEach(s => { s.descanso = 3.2 + s.i * 1.6; s.aviso = 0; }); m.muerde = .6; m.furia = Math.max(0, m.furia - .45); m.loco = 0; golpe(.8, .1); pierdeRacha();
        chispas(r.x, r.y, "#e9fbff", 30, { ancho: 20, v1: 240 }); chispas(r.x, r.y, "#f0dfae", 14, { tipo: "cuerda", v1: 200, vida: 1.1 }); onda(r.x, r.y, R * 1.2);
        r.raro = -1; MB.sueltaDeRed(r); texto(r.x, r.y - 30, MB.mar().rompe || "¡El tiburón rompió la red!", "#ffd0c9"); toca.tiburon();
        r.presos.forEach(f => { f.x = r.x + rnd(-20, 20); f.y = clamp(r.y + rnd(-20, 20), 86, ORILLA - 28); f.vx = (Math.random() < .5 ? -1 : 1) * 90; p.peces.push(f); }); r.presos = [];
      } else if (k >= 1) {
        const n = r.presos.length, cuenta = [0, 0, 0, 0]; if (r.barril) { const b = r.barril; r.barril = null; p.barriles = p.barriles.filter(q => q !== b); MB.abreBarril(b.tipo, POS.red.x + 20, POS.red.y - 20); } r.presos.forEach(f => { if (!p.album[f.tipo] && !MB.ensayo) p.nuevas.push(f.tipo); cuenta[f.tipo]++; p.album[f.tipo]++; });
        r.presos.forEach((f, i) => p.vuelos.push({ f, t: -i * .035, i, x0: r.x + (f.rx || 0) * 24, y0: r.y - 6, x1: POS.mesa.x + rnd(-22, 22), y1: POS.mesa.y - 8, alto: rnd(34, 62) }));
        const susto = p.tibs.filter(s => s.aviso > .3); MB.cuenta("peces", n); if (cuenta[3]) MB.cuenta("raro", cuenta[3]); if (n >= MB.maxRed()) MB.cuenta("llena"); if (susto.length && n) MB.cuenta("escapes");
        if (p.jefe && p.jefe.tipo === "tiburon" && n) MB.danoJefe((n >= MB.maxRed() ? 2 : 1) + (susto.length ? 1 : 0), p.tib);
        if (r.raro >= 0) { const i = r.raro, f = MB.mar().raros[i]; r.raro = -1; texto(200, 150, `¡Pez raro! ${f.nombre}`, "#ffe58a", 26); sumar(300); toca.dorado(); if (MB.apunta("raros", MB.mar().clave + i)) p.rarosNuevos.push(i); MB.ganaXP(40, 200, 180); }
        if (n) { p.racha++; let l = 0, g = sumar(r.presos.reduce((a, f) => a + (f.oro ? 60 : 10), 0) + (n >= MB.maxRed() ? 100 : 0), true); if (susto.length) { const e = sumar(susto.some(s => s.loco > 0) ? 150 : 50); g += e; texto(200, 286, "¡Escapas del tiburón!", "#b6ff9e", 18); }
          texto(POS.red.x + 54, POS.red.y - 68, `+${g} puntos${MB.multi() > 1 ? ` ×${MB.multi()}` : ""}`, "#ffe58a", 18); susto.forEach(s => enfadar(s, .05 + Math.min(6, D()) * .025)); cuenta.forEach((q, i) => { if (q) texto(POS.red.x + 54, POS.red.y - 90 - l++ * 19, `+${q} ${MB.ESPECIES[i].nombre}`, MB.ESPECIES[i].claro, 16); }); golpe(.12); } else if (p.juego !== "calma") { texto(POS.red.x + 44, POS.red.y - 96, "¡Vacía!"); toca.vacia(); pierdeRacha(); }
        salto("red"); r.presos = []; r.est = "lista";
      }
    } else if (r.est === "rota") { r.rota -= dt; if (r.rota <= 0) { r.est = "lista"; salto("red"); } }
    const vuelven = [];
    p.vuelos = p.vuelos.filter(v => {
      v.t += dt / .42; if (v.t < 1) return true;
      if (v.vuelve) { onda(v.x1, v.y1, 16, .8); v.f.x = v.x1; v.f.y = clamp(v.y1, 86, ORILLA - 28); p.peces.push(v.f); return false; }
      if (MB.hay(v.f.tipo) >= MB.TOPE) { vuelven.push({ f: v.f, t: 0, i: v.i, vuelve: true, x0: v.x1, y0: v.y1, x1: rnd(150, 340), y1: rnd(200, 260), alto: 70 }); if (!p.textos.some(a => a.sobra)) { texto(POS.mesa.x + 60, POS.mesa.y - 60, `Sobra ${MB.ESPECIES[v.f.tipo].nombre}: al mar`, "#d8f6ff", 15); p.textos[p.textos.length - 1].sobra = true; } return false; }
      if (p.juego === "calma") { p.nico.nada = 0; vuelven.push({ f: v.f, t: 0, i: v.i, vuelve: true, x0: v.x1, y0: v.y1, x1: rnd(150, 340), y1: rnd(200, 260), alto: 70 }); toca.pez(v.i); return false; }
      for (let q = 0; q < MB.ESPECIES[v.f.tipo].raciones; q++) p.corte.push(v.f.tipo); salto("mesa"); v.f.oro ? toca.dorado() : toca.pez(v.i);
      chispas(v.x1, v.y1, v.f.oro ? "#ffe07a" : "#d8f6ff", v.f.oro ? 9 : 3, { v1: 90, tipo: v.f.oro ? "estrella" : "gota", vida: .5 }); return false;
    }); p.vuelos.push(...vuelven);
  }

  // ---- Tiburón: cada día suma un truco; desde el día 6 ya no acelera más. Se enfada cuando la red se le escapa
  function enfadar(s, n) {
    if (s.loco > 0) return; s.furia = Math.min(1, s.furia + n); if (s.furia < 1) return;
    s.loco = 6 + Math.min(4, D() * .4); texto(200, 200, "¡TIBURÓN FURIOSO!", "#ff8a6b", 30); golpe(.4); toca.furia(); chispas(s.x, s.y - 10, "#ff6a3c", 16, { tipo: "gota", v1: 220 });
  }
  function moverTiburon(dt, s) {
    if (s.loco > 0 && (s.loco -= dt) <= 0) { s.loco = 0; s.furia = .2; texto(s.x, s.y - 40, "Ya se calma", "#d8f6ff", 15); }
    const r = p.red, nivel = Math.min(D(), 6 + Math.min(1, Math.max(0, D() - 12) * .012)), dur = MEJORAS.red.recogida(N("red")); let tx, ty, v = 34 + nivel * 6; s.descanso -= dt; s.muerde -= dt;
    const caza = (r.est === "vuela" || r.est === "hunde" || r.est === "recoge") && s.descanso <= 0 && (!s.i || s.aviso > 0 || Math.hypot(r.tx - s.x, r.ty - s.y) < 105); // el segundo solo ataca si la red cae cerca
    if (s.i) v *= .85; if (s.loco > 0) v *= 1.5; if (p.efectos.hielo > 0) { s.aviso = 0; s.descanso = Math.max(s.descanso, .3); v *= .12; }
    if (caza) {
      if (s.aviso === 0) { s.lado = Math.random() < .5 ? -1 : 1; toca.aviso(); }
      s.aviso += dt; const kr = r.t / dur, k = MB.viaje(r.tx, r.est !== "recoge" ? .35 : Math.min(1, kr + (nivel >= 4 ? .4 : .3)));
      tx = r.tx + (POS.red.x - r.tx) * k; ty = Math.min(ORILLA - 30, r.ty + (POS.red.y - r.ty) * k);
      if (nivel >= 2 && r.est === "vuela") tx += s.lado * 70 * (nivel >= 5 && r.t < .3 ? -1 : 1);
      v = s.aviso < Math.max(.3, .55 - nivel * .03) - (s.loco > 0 ? .15 : 0) ? v * .6 : (80 + nivel * 13) * (s.i ? .74 : 1) * (s.loco > 0 ? 1.18 : 1); if (nivel >= 3 && r.est === "recoge" && r.t > .3) v *= 1.3; if (r.est === "hunde") v *= .45;
    } else {
      s.aviso = 0; const n = lances.length, ancho = nivel >= 4 ? 40 : 100;
      tx = (n ? lances.reduce((a, c) => a + c.x, 0) / n : 280) + Math.cos(p.reloj * .8 + s.i * 2.6) * ancho; ty = (n ? lances.reduce((a, c) => a + c.y, 0) / n : 160) + Math.sin(p.reloj * 1.1) * ancho * .45; if (s.i === 1) { tx = 400 - tx; ty = 360 - ty; } else if (s.i > 1) { tx = 200 + Math.cos(p.reloj * .55) * 150; ty = 130 + Math.sin(p.reloj * .8) * 34; if (MB.C.cruza) [tx, ty] = MB.C.cruza(p.reloj); } // el tercero cruza el mar de lado a lado
      if (nivel >= 4 && (p.reloj + s.i * .5) % 9 > 5) { const lejos = n && lances.reduce((q, c) => q + c.x, 0) / n < 200 ? 1 : 0; [tx, ty] = MB.C.retira((lejos + s.i) % 2, s.i); v *= 1.45; } // cada 9 segundos se aleja un rato: es el momento de lanzar
    }
    const a = Math.atan2(ty - s.y, tx - s.x), g = Math.min(1, dt * (2.5 + nivel * .25)); s.vx += (Math.cos(a) * v - s.vx) * g; s.vy += (Math.sin(a) * v - s.vy) * g;
    p.tibs.forEach(o => { if (o === s) return; const d = MB.dist(o, s) || 1; if (d < 90) { s.vx += (s.x - o.x) / d * 260 * dt; s.vy += (s.y - o.y) / d * 260 * dt; } });
    s.x = clamp(s.x + s.vx * dt, 60, MB.C.tope); s.y = clamp(s.y + s.vy * dt, 100, ORILLA - 40); s.x = MB.agua(s.x, s.y).x; if (Math.abs(s.vx) > 8) s.dir = s.vx > 0 ? 1 : -1;
    if (Math.random() < dt * (s.aviso > .3 ? 9 : 2)) onda(s.x - s.dir * 40, s.y + 12, 12, .7);
  }

  function moverClientes(dt) {
    llegaT -= dt;
    if (llegaT <= 0 && p.clientes.length < 5 && p.tiempo > 8 && p.juego !== "calma" && p.juego !== "aves" && p.juego !== "torneo" && !(p.leccion >= 0 && p.clientes.length)) {
      const vip = p.juego !== "reto" && MB.nivel() >= MB.CLIENTE_ORO && Math.random() < .13 && !p.clientes.some(c => c.vip), d = D(), wants = p.leccion >= 0 ? 2 : (2 + Math.floor(rnd(0, Math.min(6 + Math.max(0, d - 8) / 9, 1.5 + d * .8)))) * (p.regla === "pedidos" ? 2 : 1), max = (Math.max(28, 45 - d * 2.2) + Math.max(0, wants - 7) * 1.2) * (p.regla === "prisa" ? .66 : p.regla === "pedidos" ? 1.5 : 1) * (RETO().espera || 1) * (vip ? 1.2 : 1), especie = p.regla === "uno" ? MB.hoy().charCodeAt(9) % 3 : d >= 3 && Math.random() < .15 ? 3 : Math.floor(rnd(0, 3)); ultimo = (ultimo + 1 + Math.floor(rnd(0, 5))) % 6;
      p.clientes.push({ x: MB.C.entra(), y: 684, vip, type: ultimo, served: 0, patience: max, maxPatience: max, bote: 0, especie, wants: especie === 3 ? Math.min(wants, 4 + Math.floor(d / 30)) : wants }); if (vip) texto(MB.C.vip.x, MB.C.vip.y, "¡Cliente de oro! Paga el triple", "#ffe07a", 20);
      llegaT = Math.max(3.6 - Math.min(.9, d * .008), 7 - d * .5) * (p.regla === "pedidos" ? 1.4 : 1);
    }
    p.clientes.forEach((c, i) => { const lejos = c.x > W + 31, v = lejos ? 230 : 160; c.x += clamp(70 + i * 68 - c.x, -v * dt, v * dt); if (p.leccion < 0 && !lejos) c.patience -= dt * (i === 0 ? 1 : i < 3 ? .5 : .2); c.bote = Math.max(0, c.bote - dt * 5); });
    p.clientes = p.clientes.filter(c => { if (c.patience > 0) return true; p.enfados++; golpe(.45); pierdeRacha(); { const s = MB.C.cliente(c); texto(s.x, s.y - 74, "¡Se fue enfadado!", "#ff9c8c"); } toca.enfado(); return false; });
  }

  MB.cerca = (k, r) => dist(p.jug, POS[k]) < r;
  MB.modoAyudante = () => !p.ayudanteOn ? "apagado" : MB.cerca("red", 62) ? "pausa" : "trabaja";
  const nico = t => { p.nico.texto = t; p.nico.t = 2.2; };
  // Una ración para el cliente c. Si queda servido, paga
  MB.servirA = (c, nico) => {
    c.served++; c.bote = 1; salto("servir"); toca.servir(c.served); if (c.served < c.wants) return; const s = MB.C.cliente(c);
    const total = Math.round((c.wants * MB.ESPECIES[c.especie].precio + Math.round(c.wants * 3 * c.patience / c.maxPatience)) * (p.regla === "prisa" ? 1.5 : 1) * (MB.clima().paga || 1) * (c.vip ? 3 : 1) * (p.efectos.doble > 0 ? 2 : 1)); if (c.vip) { MB.cuenta("vip"); chispas(s.x, s.y - 60, "#ffd34d", 22, { tipo: "moneda", v1: 230, vida: 1.1 }); } p.caja += total; p.ventas += total; p.clientes.splice(p.clientes.indexOf(c), 1); MB.cuenta("clientes");
    sumar(40 + 60 * c.patience / c.maxPatience + (c.especie === 3 ? 60 : 0), !nico); texto(POS.servir.x + 30, POS.servir.y - 36, `¡Gracias! +$${total}`, "#fff2a8"); chispas(s.x, s.y - 40, "#ff7a86", 6, { tipo: "corazon", g: -40, v1: 60, vida: 1.1 }); salto("caja"); toca.gracias();
  };
  MB.cobrar = () => { if (!(p.caja > 0)) return; p.banco += p.caja; texto(POS.caja.x, POS.caja.y - 56, `+$${p.caja}`, "#b6ff9e", 24); chispas(POS.caja.x, POS.caja.y - 24, "#ffd34d", Math.min(18, 5 + p.caja / 6), { tipo: "moneda", v1: 210, vida: .9 }); p.caja = 0; salto("caja"); toca.dinero(); MB.guardar(); };
  MB.ritmoCorte = () => .15 / (N("ayudante") >= 15 && p.ayudanteOn ? 1 + N("ayudante") / 60 : 1);
  function trabajar(dt) {
    corteT += dt; paso += dt; const j = p.jug;
    if (p.corte.length && corteT > MB.ritmoCorte()) { corteT = 0; p.mesa[p.corte.shift()]++; contar(); toca.corte(); chispas(POS.mesa.x - 14, POS.mesa.y - 10, "#ffb9a3", 2, { v1: 70, vida: .4 }); }
    if (paso > MEJORAS.bandeja.paso(N("bandeja"))) {
      if (MB.cerca("mesa", 52)) { // solo coge lo que piden; si la bandeja va llena, deja lo que nadie quiere
        const pide = MB.piden().map((n, i) => n - p.nico.carga[i]), s = pide.findIndex((n, i) => n > p.bandeja[i] && p.mesa[i] > 0);
        if (s >= 0 && j.carga < MB.maxBandeja()) { p.mesa[s]--; p.bandeja[s]++; contar(); paso = 0; j.bote = 1; j.vv = (j.vv || 0) + .5 * MEJORAS.bandeja.balanceo(N("bandeja")); toca.recoger(j.carga); if (j.carga === MB.maxBandeja()) texto(j.x, j.y - 74, "¡Bandeja llena!", "#ffe58a", 15); }
        else { const x = p.bandeja.findIndex((n, i) => n > pide[i]); if (x >= 0) { p.bandeja[x]--; p.mesa[x]++; contar(); paso = 0; } }
      } else if (MB.cerca("servir", 52)) {
        const c = p.clientes.find(q => q.x < W - 20 && p.bandeja[q.especie] > 0);
        if (c) { p.bandeja[c.especie]--; contar(); paso = 0; MB.servirA(c, false); }
      }
    }
    if (p.caja > 0 && MB.cerca("caja", 50)) MB.cobrar();
    if (p.juego === "calma" || p.juego === "aves" || p.juego === "reto" || p.juego === "torneo") return; // en estos modos no se compra
    const m = MB.tienda().find(a => N(a.clave) < a.max && Math.abs(j.x - a.x) < 28 && Math.abs(j.y - a.y - MB.FRENTE) < 20), q = p.compra;
    if (!m) { q.clave = q.hecho = null; q.t = 0; return; } if (q.hecho === m.clave) return; // tras un cambio grande hay que salir y volver
    if (q.clave !== m.clave) { q.clave = m.clave; q.t = 0; }
    const coste = MB.coste(m);
    if (p.banco >= coste && (q.t += dt) >= (q.seguidas ? .42 : 1)) MB.comprarMejora(m, coste); // si te quedas, sigue subiendo niveles
  }
  // Sube un nivel, sin pantallas. Devuelve lo que ha cambiado
  MB.unNivel = (m, coste) => {
    const antes = N(m.clave), muelle = MB.nivelMuelle(p.mejoras), n = antes + 1; p.banco -= coste; p.mejoras[m.clave] = n; if (m.animal && !antes) { if (!N(p.equipo[0])) p.equipo = [m.clave]; }
    if (MB.prepararEquipo) MB.prepararEquipo(true); MB.cuenta("mejoras"); const xp = MB.ganaXP(MB.xpDeMejora(n), m.x, m.y - 62), ahora = MB.nivelMuelle(p.mejoras); return { antes, n, xp, muelle: ahora > muelle ? ahora : null, grande: !antes || n % 10 === 0 };
  };
  MB.comprarMejora = (m, coste) => {
    const q = MB.unNivel(m, coste); p.compra = { clave: q.grande ? null : m.clave, t: 0, hecho: q.grande ? m.clave : null, seguidas: q.grande ? 0 : (p.compra.seguidas || 0) + 1 }; if (m.animal) { salto("gato"); toca.gato(); } p.destino = null;
    chispas(m.x, m.y - 10, "#ffe07a", q.grande ? 26 : 12, { tipo: "estrella", a0: 0, a1: 6.3, g: 60, v1: 170, vida: 1.2 }); if (q.grande) toca.mejora(); else { toca.dinero(); texto(m.x, m.y - 42, `¡Nivel ${q.n}!`, "#fff2a8", 20); } MB.guardar();
    if (q.grande && MB.alMejorar) MB.alMejorar(m, q.antes, q.muelle, q.xp);
  };

  MB.cercaMejora = () => { const j = p.jug; return MB.tienda().filter(a => Math.abs(j.x - a.x) < 32 && Math.abs(j.y - a.y - MB.FRENTE) < 28).sort((a, b) => Math.abs(j.x - a.x) - Math.abs(j.x - b.x))[0]; };
  MB.parada = () => {
    if (p.juego === "calma") return { p: POS.red, r: 62, clave: "red", nombre: p.red.est === "lista" ? "PESCA" : "ESPERA" }; if (p.juego === "aves") return { p: POS.mesa, r: 70, clave: "mesa", nombre: "TOCA LAS AVES" }; if (p.juego === "torneo" && p.jefe && p.jefe.tipo === "reina") return { p: p.jug, r: 99, clave: "red", nombre: "¡TOCA A LA REINA!" };
    const pide = MB.piden().map((n, i) => n - p.nico.carga[i]), util = p.clientes.some(c => p.bandeja[c.especie] > 0), coge = pide.some((n, i) => n > p.bandeja[i] && p.mesa[i] > 0) && (p.jug.carga < MB.maxBandeja() || p.bandeja.some((n, i) => n > pide[i]));
    const mesa = { p: POS.mesa, r: 52, clave: "mesa", nombre: "RECOGE" }; if (coge && MB.cerca("mesa", 52)) return mesa;
    const PU = MB.paradaPuerto(); if (PU && (MB.cerca("barco", MB.GRAN.cerca) || !util)) return PU;
    if (util) return { p: POS.servir, r: 52, clave: "servir", nombre: "SIRVE" };
    if (p.caja > 0) return { p: POS.caja, r: 50, clave: "caja", nombre: "COBRA" };
    if (coge) return mesa; { const q = MB.paradaPuerto(true); if (q) return q; } const gr = MB.paradaGrua(); if (gr) return gr; const f = MB.falta();
    return { p: POS.red, r: 62, clave: "red", nombre: p.red.est === "lista" ? (f >= 0 ? `PESCA ${MB.ESPECIES[f].corto}` : "PESCA") : p.red.est === "rota" ? `REPARANDO ${Math.ceil(p.red.rota)}` : "ESPERA" };
  };

  MB.efectos = dt => {
    p.temblor = Math.max(0, p.temblor - dt * 1.9); p.brinco = Math.max(0, (p.brinco || 0) - dt * 3); for (const k in p.saltos) p.saltos[k] = Math.max(0, p.saltos[k] - dt * 4.5);
    p.jug.bote = Math.max(0, (p.jug.bote || 0) - dt * 7); p.ondas = p.ondas.filter(o => (o.t += dt / o.d) < 1); p.coronas = p.coronas.filter(o => (o.t += dt / .75) < 1);
    p.particulas = p.particulas.filter(a => { a.vida -= dt; a.x += a.vx * dt; a.y += a.vy * dt; a.vy += a.g * dt; a.giro += dt * 5; if (a.tipo === "pluma") a.vx *= 1 - dt * 2; return a.vida > 0; });
    p.textos = p.textos.filter(a => { a.vida -= dt; if (!a.fijo) a.y = Math.max(Math.min(a.y, MB.techo), a.y - 26 * dt); return a.vida > 0; });
  };
  MB.actualizar = dt => {
    if (p.modo !== "juega") return;
    if (p.pausa > 0) { p.pausa -= dt; return; }
    if (p.vuelo > 0) { p.vuelo -= dt; return; } // la cámara enseña el puerto: el reloj espera
    p.reloj += dt; p.seg += dt; if (p.eterno) p.tiempo = DIA * .8; else if (!MB.moverLeccion()) p.tiempo -= dt; else p.tibs.forEach(s => { s.descanso = 2; }); const j = p.jug; j.anda = false; j.gt += dt;
    if (j.gesto === "lanza" && j.gt > .45) j.gesto = "";
    if (p.destino) {
      const dx = p.destino.x - j.x, dy = p.destino.y - j.y, d = Math.hypot(dx, dy);
      if (d > .5) {
        const k = Math.min(1, MB.velocidad() * dt / d); j.x += dx * k; j.y += dy * k; if (MB.C.tumbado && p.puerto) j.y = MB.limite(j.x, j.y).y; j.anda = d > 3; const antes = Math.floor(j.fase / Math.PI); j.fase += d * k / MEJORAS.botas.zancada(N("botas")) * Math.PI * 2; const pisa = Math.floor(j.fase / Math.PI) !== antes; if (Math.abs(dx) > 1) j.dir = dx > 0 ? 1 : -1;
        if (j.anda && pisa) { const b = L("botas"); toca.paso(Math.min(4, MB.ORDEN[b])); p.huellas.push({ x: j.x + (Math.floor(j.fase / Math.PI) % 2 ? 5 : -5), y: j.y + 33, d: j.dir, n: b, t: 0 }); if (p.huellas.length > 18) p.huellas.shift(); chispas(j.x - j.dir * 8, j.y + 30, MB.BRILLO.botas[b], b > 4 ? 4 : 2, { tipo: b > 4 ? "estrella" : "polvo", v0: 8, v1: 36, g: -20, vida: .6, r0: 2, r1: 4 }); }
      }
    }
    { const v = (j.x - (j.xa ?? j.x)) / dt, ac = clamp((v - (j.va || 0)) / dt, -4000, 4000), n = Math.max(1, Math.ceil(dt / .009)), h = dt / n; j.xa = j.x; j.va = v; for (let i = 0; i < n; i++) { j.vv = (j.vv || 0) + (-170 * (j.vuelco || 0) - 11 * (j.vv || 0)) * h; j.vuelco = clamp((j.vuelco || 0) + j.vv * h, -.4, .4); } j.vv -= clamp(ac * dt * .011, -3.2, 3.2) * MEJORAS.bandeja.balanceo(N("bandeja")); }
    p.huellas = p.huellas.filter(h => (h.t += dt) < 2.4);
    j.mezcla = clamp((j.mezcla || 0) + (j.anda ? 1 : -1) * dt * 9, 0, 1); p.nico.t = Math.max(0, p.nico.t - dt);
    p.peces.forEach(f => { if (f.nace < 1) f.nace += dt; f.x += f.vx * dt * (p.tibs.some(s => dist(f, s) < 55) ? 2.2 : 1); f.y = clamp(f.y + Math.sin(p.reloj + f.f) * 8 * dt, 82, ORILLA - 28); });
    p.peces = p.peces.filter(f => f.x > MB.campo.x0 - 30 && f.x < MB.campo.x1 + 30); if (p.peces.filter(enZona).length < 52 && Math.random() < dt * 9) p.peces.push(pez(true));
    moverRed(dt); MB.moverSorpresas(dt); MB.moverPuerto(dt); p.tibs.forEach(s => moverTiburon(dt, s)); MB.moverAves(dt); MB.moverAnimales(dt); moverClientes(dt); trabajar(dt); MB.moverNico(dt); if (p.jefe) p.jefe.t += dt;
    if (p.modo !== "juega") return;
    MB.sonido.ajustes.rapido = p.tiempo <= 15; MB.sonido.ajustes.peligro = p.tibs.some(s => s.loco > 0) ? 2 : p.tibs.some(s => s.aviso > .3) ? 1 : 0; if (p.tiempo <= 15 && !p.eterno && !avisado) { avisado = true; texto(200, 230, "¡Últimos 15 segundos!", "#ffe58a", 20); }
    if (p.nuevas.length && (!p.vuelos.length || p.tiempo <= 0 || p.enfados >= 3)) { const n = p.nuevas; p.nuevas = []; p.porVer.peces.push(...n); n.forEach(i => texto(200, 172, `¡Pez nuevo! ${MB.ESPECIES[i].nombre}`, MB.ESPECIES[i].claro, 21)); toca.dorado(); MB.guardar(); } // pez nuevo: avisa sin parar el juego; la ficha sale al acabar el día
    if (p.rarosNuevos.length && !p.nuevas.length) { p.porVer.raros.push(p.rarosNuevos.shift()); MB.guardar(); }
    if (p.juego === "aves" && p.raciones <= 0) { terminar(false); return; }
    if (p.enfados >= 3) terminar(false); else if (p.tiempo <= 0) terminar(p.ventas >= p.meta);
  };
  MB.sumar = sumar; MB.pierdeRacha = pierdeRacha; MB.golpe = golpe; MB.salto = salto; MB.contar = contar; MB.nicoDice = nico;
  function terminar(gana) {
    const d = p.dia, m = p.juego, b0 = p.banco, x0 = p.xp; if (p.nuevas.length) { p.porVer.peces.push(...p.nuevas); p.nuevas = []; } if (p.rarosNuevos.length) { p.porVer.raros.push(...p.rarosNuevos); p.rarosNuevos = []; } p.modo = "fin"; p.banco += p.caja; p.caja = 0; const R = p.resumen = { juego: m, gana, extra: [] };
    if (m === "aves") gana = R.gana = p.raciones > 0; p.marca = p.puntos > p.record && (m === "normal" || m === "reto");
    if (!MB.ensayo) MB.cuenta("puntos", p.puntos);
    if (m === "normal") {
      if (p.barcos.llenos) R.extra.push(`Barcos llenos: ${p.barcos.llenos}. Pagaron $${p.barcos.dinero}`);
      if (!MB.ensayo) { if (gana && MB.estrellas() === 3) MB.cuenta("estrellas"); p.cuentas.racha = gana ? (p.cuentas.racha || 0) + 1 : 0; p.cuentas.fallos = gana ? 0 : (p.cuentas.fallos || 0) + 1; p.cuentas.seguidos = Math.max(p.cuentas.seguidos || 0, p.cuentas.racha); }
      if (gana) { p.dia++; p.obras[p.mar]++; MB.cuenta("dias"); MB.ganaXP(30 + 12 * MB.estrellas() + Math.min(60, d)); if (MB.sumaCofre()) R.cofre = true; } else MB.ganaXP(10);
    } else if (m === "reto") { if (gana && !MB.ensayo && p.retoHecho !== MB.hoy()) { const q = MB.premioReto(); p.retoHecho = MB.hoy(); p.banco += q.monedas; MB.ganaXP(q.xp); R.extra.push(`Premio del reto: +$${q.monedas}`); if (MB.sumaCofre()) R.cofre = true; } }
    else if (m === "sinfin") { const s = Math.floor(p.seg); R.marca = s > p.records.sinfin; if (R.marca) p.records.sinfin = s; MB.ganaXP(Math.min(150, s * .35)); }
    else if (m === "torneo") { gana = R.gana = p.vencidos > 0; R.marca = p.vencidos > p.records.torneo; if (R.marca) p.records.torneo = p.vencidos; const q = p.vencidos * 120; p.banco += q; if (q) R.extra.push(`Jefes: +$${q}`); MB.ganaXP(20 + Math.min(12, p.vencidos) * 45); }
    else if (m === "aves") { R.marca = p.espantadas > p.records.aves; if (R.marca) p.records.aves = p.espantadas; const q = Math.min(150, p.espantadas * 3); p.banco += q; R.extra.push(`Aves: +$${q}`); MB.ganaXP(10 + Math.min(60, p.espantadas)); }
    gana || m === "sinfin" || m === "calma" ? toca.ganar() : toca.perder(); if (m === "normal" || m === "reto") { p.total += p.puntos; p.record = Math.max(p.record, p.puntos); } MB.miraLogros(); R.monedas = p.banco - b0; R.xp = p.xp - x0; MB.guardar(); if (MB.alTerminar) MB.alTerminar(gana, d);
  }
  MB.terminarYa = () => terminar(false); // para los modos sin reloj
  MB.estrellas = () => p.ventas < p.meta ? 0 : p.ventas >= p.meta * 1.45 && !p.enfados ? 3 : p.ventas >= p.meta * 1.2 ? 2 : 1;
  MB.viajar = k => { if (!MB.MARES[k]) return; p.mar = k; MB.guardar(); MB.nuevoDia(); };
})();

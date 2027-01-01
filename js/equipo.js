"use strict";
// Aves que roban, equipo de animales que las espanta y Nico, el ayudante. Solo reglas; se dibuja en fauna.js.
(() => {
  const Math = MB.mates; // azar y cuentas que se pueden repetir (azar.js)
  const p = MB.p, { W, POS, MEJORAS, rnd, clamp, dist, chispas, texto } = MB, toca = MB.sonido.toca, N = k => p.mejoras[k];

  // ---- Aves. Con los días vienen más, más rápidas y a veces en bandada
  MB.tamBandada = d => { if (p.juego === "aves") return Math.min(9, 1 + Math.floor(p.ola.n / 2) + (p.seg > 40 ? 1 : 0)); if (d < 4) return 1; const f = p.regla === "cielo" ? .9 : Math.min(.6, .16 + d * .025); return Math.random() < f ? 2 + Math.floor(rnd(0, 1 + Math.min(6, d / 7))) : 1; };
  MB.soltarAves = (n, reina = false) => {
    const d = MB.dificultad(), lado = Math.random() < .5 ? -1 : 1; p.ola.n++; p.ola.tam = n;
    for (let i = 0; i < n; i++) p.aves.push({ i, x: lado < 0 ? MB.C.bordes().x0 - 40 - i * 26 : MB.C.bordes().x1 + 40 + i * 26, y: MB.C.ave.y - 30 + (i % 3) * 22, est: "vueltas", t: -i * .28, giro: lado, fase: i * .9, meta: null, finta: n === 1 && d > 1 && Math.random() < .4, vida: 1, reina: false, dura: Math.max(1, Math.max(1.3, 2.4 - d * .15) - Math.max(0, d - 20) * .006) * rnd(.95, 1.15), vueltas: Math.max(1.3, 2.2 - Math.max(0, d - 8) * .015) + i * .22 });
    if (reina) { const q = p.aves[p.aves.length - 1]; Object.assign(q, { reina: true, vida: p.jefe.vida, dura: 2.4, vueltas: 3.2, finta: false }); }
    p.animales.forEach(a => { a.cargas = MB.fuerza(a.k, N(a.k)); a.aviso = false; }); // cada bandada, el equipo empieza descansado
    texto(200, 250, reina ? "¡Llega la reina!" : n > 1 ? `¡BANDADA! ${n} aves` : MB.mar().ladronToca, n > 1 ? "#ffb199" : "#fff2a8", n > 1 ? 26 : 17); toca.pelicano();
  };
  // Echar a un ave. quien = animal que lo hace, o nada si la tocas tú
  MB.espantar = (b, t, quien) => {
    if (!b || b.est === "fuera") return; if (b.reina) { MB.danoJefe(quien ? 2 : 1, b); if (p.jefe && !p.jefe.fin) { b.y -= 26; if (b.est === "pica") { b.est = "vueltas"; b.t = 1.4; } return; } }
    b.est = "fuera"; b.t = 0; p.espantadas++; MB.cuenta("aves"); MB.apunta("aves", MB.mar().clave); texto(b.x, b.y - 26, `${t} +${MB.sumar(75)}`, "#fff2a8", p.aves.length > 3 ? 14 : 17); chispas(b.x, b.y, "#fff", p.aves.length > 3 ? 5 : 9, { tipo: "pluma", g: 60, vida: 1.3, v1: 110, a0: 0, a1: 6.3 }); toca.fuera();
  };
  MB.aveEn = q => p.aves.filter(b => b.est !== "fuera" && b.t > -.2 && dist(q, b) < (b.reina ? 72 : 52)).sort((a, b) => dist(q, a) - dist(q, b))[0];
  function robar(b) {
    const v = p.ola.tam > 1 ? .5 : 1, pillo = p.animales.some(a => a.k === "mapache");
    if (b.meta === POS.mesa) { let q = Math.min(b.reina ? 10 : p.juego === "aves" ? 2 : Math.ceil(6 * v), p.raciones); if (b.reina && p.juego === "torneo") { p.tiempo = Math.max(1, p.tiempo - 4); texto(200, 170, "¡Te roba 4 segundos!", "#ff9c8c", 20); } if (pillo && q > 1) { const g = q >> 1; q -= g; texto(b.x, b.y + 22, `Pillo recupera ${g}`, "#b6ff9e", 15); } for (let i = 0; i < q; i++) p.mesa[p.mesa.indexOf(Math.max(...p.mesa))]--; MB.contar(); texto(b.x, b.y, `-${q} raciones`, "#ff9c8c"); }
    else { let q = Math.ceil(p.caja * .6 * v); if (pillo) q = q >> 1; if (q) { p.caja -= q; p.ventas -= q; texto(b.x, b.y, `-$${q}`, "#ff9c8c"); } }
    MB.golpe(b.reina ? .5 : .25); if (b.reina) { b.est = "vueltas"; b.t = -.6; } else { b.est = "fuera"; b.t = 0; b.roba = true; }
  }
  MB.moverAves = dt => {
    const o = p.ola, d = MB.dificultad(); if (p.juego === "calma" || p.leccion >= 0 || p.juego === "torneo" && !(p.jefe && p.jefe.tipo === "reina")) return;
    if (!p.aves.length) {
      o.espera -= dt; const reina = p.jefe && p.jefe.tipo === "reina" && !p.jefe.fin;
      if (o.espera <= 0 && (reina || p.juego === "aves" || p.raciones >= 3 || p.caja >= 15)) MB.soltarAves(reina ? 1 + Math.min(4, Math.floor(p.dia / 20)) : MB.tamBandada(d), reina);
    }
    for (const b of p.aves) {
      b.t += dt; if (b.t < 0) continue;
      if (b.est === "vueltas") {
        const k = Math.min(1, dt * 4), a = b.t * (b.reina ? 1.7 : 2.4) * -b.giro + b.fase; b.x += (MB.C.ave.x + Math.cos(a) * (b.reina ? 110 : 140 - b.i * 7) - b.x) * k; b.y += ((b.reina ? MB.C.ave.y + 15 : MB.C.ave.y) + Math.sin(a) * 55 - b.y) * k; b.dir = Math.sin(a) * b.giro > 0 ? 1 : -1;
        if (b.t > b.vueltas) { b.est = "pica"; b.t = 0; b.sx = b.x; b.sy = b.y; const mesa = p.juego === "aves" || p.raciones * 5 * (dist(p.jug, POS.mesa) + 60) > p.caja * (dist(p.jug, POS.caja) + 60); b.meta = (b.i % 3 === 1 && p.juego !== "aves" && p.caja > 5 && p.raciones > 0 ? !mesa : mesa) ? POS.mesa : POS.caja; toca.pelicano(); }
      } else if (b.est === "pica") {
        const k = Math.min(1, b.t / b.dura), hx = b.meta.x + (b.i ? (b.i % 2 ? 1 : -1) * 13 * Math.ceil(b.i / 2) : 0); b.k = k; b.x = b.sx + (hx - b.sx) * k; b.y = b.sy + (b.meta.y - 30 - b.sy) * k; b.dir = hx >= b.sx ? 1 : -1;
        if (b.finta && k > .5) { b.finta = false; b.meta = b.meta === POS.mesa ? POS.caja : POS.mesa; b.sx = b.x; b.sy = b.y; b.t = 0; texto(b.x, b.y - 24, "¡Era una finta!", "#ffd0c9"); continue; }
        if (!b.reina && k > .5 && dist(p.jug, b.meta) < 50 && !p.aves.some(q => q !== b && q.jug && b.t - q.jug < .5 && q.est === "fuera")) { b.jug = 1; if (p.ola.tam === 1 || b.i === 0) { MB.espantar(b, "¡Fuera!"); continue; } } // con tu cuerpo solo paras a una
        if (k >= 1) robar(b);
      } else { b.x += Math.sin(b.t * 9) * 260 * dt + 90 * dt * (b.dir || 1); b.y -= 190 * dt; }
    }
    const antes = p.aves.length; p.aves = p.aves.filter(b => b.est !== "fuera" || b.t < 1.4);
    if (antes && !p.aves.length) o.espera = p.juego === "aves" ? Math.max(.6, 2 - o.n * .1) : p.jefe && p.jefe.tipo === "reina" && !p.jefe.fin ? 7 : (rnd(10, 15) - Math.min(5, d * .6)) * (p.regla === "cielo" ? .5 : 1);
  };

  // ---- Jefes: vida, golpes y premio
  MB.danoJefe = (n, en) => {
    const j = p.jefe; if (!j || j.fin) return; j.vida = Math.max(0, j.vida - n); j.golpe = 1; MB.golpe(.3); chispas(en.x, en.y, j.tipo === "reina" ? "#c79aff" : "#e9fbff", 14, { tipo: j.tipo === "reina" ? "pluma" : "gota", a0: 0, a1: 6.3, v1: 220 }); if (en.vida !== undefined && en.reina) en.vida = j.vida; texto(en.x, en.y - 44, `-${n}`, "#ffd34d", 26);
    if (j.vida > 0) { toca.pez(4); return; }
    j.fin = true; MB.cuenta("jefes"); if (p.juego === "torneo") { p.vencidos++; const s = Math.max(12, 28 - p.vencidos * 2); p.tiempo += s; MB.sumar(1000); texto(200, 190, "¡JEFE VENCIDO!", "#ffe58a", 32); texto(200, 222, `+${s} segundos`, "#b6ff9e", 24); toca.ganar(); chispas(200, 230, "#ffd34d", 30, { tipo: "estrella", a0: 0, a1: 6.3, v1: 280, vida: 1.3, r0: 2, r1: 5 }); if (j.tipo === "tiburon") p.tibs.forEach(s => { s.huye = 1; s.loco = 0; s.aviso = 0; s.descanso = 999; }); MB.apunta("jefes", j.tipo); return; } const m = 150 + 10 * p.dia; p.caja += 0; p.banco += MB.ensayo ? 0 : m; MB.sumar(1500); texto(200, 190, j.tipo === "reina" ? "¡LA REINA HUYE!" : "¡EL GIGANTE HUYE!", "#ffe58a", 32); texto(200, 220, `+$${m} y un cofre`, "#b6ff9e", 22); if (!MB.ensayo) p.cofres++; MB.apunta("jefes", j.tipo); MB.ganaXP(200, 200, 160); toca.ganar(); chispas(200, 230, "#ffd34d", 40, { tipo: "moneda", a0: 0, a1: 6.3, v1: 300, vida: 1.4 });
    if (j.tipo === "tiburon") p.tibs.forEach(s => { if (s.jefe) { s.huye = 1; s.loco = 0; s.aviso = 0; s.descanso = 999; } });
  };

  // ---- Animales: pasean por todo el muelle y corren a por las aves
  const sitioAnimal = () => { const z = p.puerto ? MB.C.paseaG : MB.C.pasea, i = Math.random() < (p.puerto ? .7 : .6) ? 0 : 4; return { x: rnd(z[i], z[i + 1]), y: rnd(z[i + 2], z[i + 3]) }; }; // por donde se le ve, sin tapar los puestos ni los precios de las mejoras (en el puerto, tampoco la estatua)
  MB.prepararEquipo = seguir => {
    const viejos = p.animales, tope = MB.caben(MB.nivel()), l = p.equipo.filter(k => N(k) > 0).slice(0, MB.ensayo ? 3 : tope);
    p.animales = l.map((k, i) => viejos.find(a => a.k === k && seguir) || { k, x: (p.puerto ? MB.C.sale.xg : MB.C.sale.x) - i * 50, y: MB.C.sale.y, dir: 1, est: "quieto", t: rnd(.4, 1.2), fase: 0, alto: 0, v: 0, cargas: MB.fuerza(k, N(k)), meta: null });
    if (!seguir) { Object.assign(p.nico, { x: MB.C.nico.pesca.x, y: MB.C.nico.pesca.y, anda: false, tarea: "", carga: [0, 0, 0, 0], ayudaT: 3 }); }
  };
  MB.moverAnimales = dt => {
    const vivas = p.aves.filter(b => b.est !== "fuera" && b.t >= 0);
    p.animales.forEach((a, idx) => {
      const A = MB.ANIMALES[a.k], n = N(a.k), vuela = a.k === "aguila", v0 = MB.trote(a.k, n); a.t -= dt; let quiere = null, corre = false;
      if (a.salto > 0) { a.salto -= dt; a.x = clamp(a.x + a.svx * dt, MB.C.tumbado && vuela ? 40 : MB.C.salto[0], MB.C.salto[1]); a.alto = Math.sin(Math.max(0, a.salto) / .45 * Math.PI) * (vuela ? 20 : 34) + (vuela ? 40 : 0); if (a.salto <= 0) { a.alto = vuela ? 34 : 0; a.est = "quieto"; a.t = .25; } return; }
      if (vivas.length && a.cargas > 0) {
        const libres = vivas.filter(b => !p.animales.some((o, j) => j < idx && o.presa === b)), l = libres.length ? libres : vivas, peligro = b => b.est === "pica" ? 2 - (1 - b.k) * b.dura : -1 + b.t * .1, b = l.sort((x, y) => peligro(y) - peligro(x))[0]; a.presa = b; corre = true;
        const m = b.meta || (p.raciones * 5 > p.caja ? POS.mesa : POS.caja); quiere = b.est === "pica" ? { x: clamp((b.x + m.x) / 2 + (m === POS.mesa ? 26 : -26), ...MB.C.px), y: m.y + 26 } : vuela ? { x: b.x, y: MB.C.aguila } : { x: m.x + (m === POS.mesa ? 60 : -50), y: m.y + 34 };
        const alcance = 78 * A.alcance + n * .35, cerca = Math.abs(b.x - a.x) < alcance * .8 && Math.abs(b.y + 30 - (a.y - a.alto)) < alcance + (vuela ? 60 : 18);
        if ((b.est === "pica" ? b.k > .32 : (vuela || a.k === "mono") && b.t > .9) && cerca && !(a.pausa > 0)) {
          a.cargas--; a.pausa = Math.max(.16, .5 - n * .0035); a.salto = .45; a.est = "salta"; a.dir = b.x >= a.x ? 1 : -1; a.svx = clamp((b.x - a.x) / .45, -200, 200); toca.gato(true);
          if (a.k === "mono") chispas(a.x, a.y - 30, "#8a5a2c", 3, { v1: 160 }); MB.espantar(b, a.k === "aguila" && b.reina ? "¡Zas!" : `¡${A.nombre}!`, a.k);
          if (a.k === "perro") { let q = 0; for (const o of vivas) if (o !== b && o.est !== "fuera" && a.cargas > 0 && q < 2 && dist(o, b) < 74) { a.cargas--; q++; MB.espantar(o, "¡Guau!", a.k); } }
          if (a.cargas <= 0 && vivas.filter(o => o.est !== "fuera").length && !a.aviso) { a.aviso = true; texto(a.x, a.y - 58, "¡Son muchas! Toca tú las demás", "#ffe58a", 15); } return;
        }
      } else { a.presa = null; if (vivas.length && a.cargas <= 0) { a.est = "quieto"; a.t = .5; } }
      a.pausa = Math.max(0, (a.pausa || 0) - dt);
      if (!quiere) { // paseo: camina un rato, se sienta, y vuelve a andar
        if (a.est === "quieto" || a.est === "salta") { a.v = 0; a.alto = Math.max(0, a.alto - dt * 60); if (a.t <= 0) { a.est = "anda"; a.meta = Math.random() < .3 ? { x: clamp(p.jug.x + (Math.random() < .5 ? -46 : 46), MB.C.perro[0], MB.C.perro[1]), y: clamp(p.jug.y + 30, MB.C.perro[2], MB.C.perro[3]) } : sitioAnimal(); a.t = 7; } return; }
        quiere = a.meta || (a.meta = sitioAnimal()); if (dist(a, quiere) < 5 || a.t <= 0) { a.est = "quieto"; a.t = rnd(.8, 2.6); return; }
      } else a.est = "corre";
      const dx = quiere.x - a.x, dy = quiere.y - a.y, d = Math.hypot(dx, dy) || 1, v = corre ? v0 * 1.25 : Math.min(74, v0 * .5); a.v += (v - a.v) * Math.min(1, dt * 7); const s = Math.min(d, a.v * dt); a.x += dx / d * s; a.y += dy / d * s; a.fase += s; if (d < 3) { a.v = 0; if (corre) a.est = "espera"; } if (Math.abs(dx) > 3) a.dir = dx > 0 ? 1 : -1;
      if (vuela) a.alto += ((corre ? 44 : 20) - a.alto) * Math.min(1, dt * 4); else if (corre && a.v > 60 && Math.random() < dt * 12) chispas(a.x - a.dir * 14, a.y, "#e9d3a4", 1, { tipo: "polvo", v0: 8, v1: 30, g: -20, vida: .5, r0: 2, r1: 4 });
    });
  };

  // ---- Nico: pesca (nivel 1), corta (15), sirve (30) y cobra (50). Siempre más lento que tú
  const sabe = k => N("ayudante") >= MB.TRABAJOS.find(t => t.clave === k).nivel;
  MB.moverNico = dt => {
    const a = p.nico, n = N("ayudante"); if (!n || p.juego === "calma" || p.juego === "aves" || p.juego === "torneo" || p.leccion >= 0) return; const modo = MB.modoAyudante(); a.ayudaT = (a.ayudaT ?? 3) - dt; const SITIOS = MB.C.nico; let ir = SITIOS.pesca, hace = "pesca"; const lleva = a.carga.reduce((x, y) => x + y, 0), pide = MB.pidenClientes();
    if (modo === "apagado") { a.anda = false; if (lleva) { a.carga.forEach((q, i) => { p.mesa[i] += q; }); a.carga = [0, 0, 0, 0]; MB.contar(); } return; }
    const cliente = i => p.clientes.find(c => c.especie === i && c.x < W - 20);
    if (sabe("cobra") && p.caja > 0 && !lleva && !MB.cerca("caja", 90) && (p.caja > 25 || a.tarea === "cobra")) { ir = SITIOS.cobra; hace = "cobra"; }
    else if (sabe("sirve")) {
      const falta = pide.map((q, i) => Math.max(0, q - p.bandeja[i] - a.carga[i])), i = falta.findIndex((q, i) => q > 0 && p.mesa[i] > 0), cabe = lleva < MEJORAS.ayudante.lleva(n), util = a.carga.some((q, i) => q && cliente(i));
      if (a.tarea === "sirve" && util) { ir = SITIOS.sirve; hace = "sirve"; } else if (i >= 0 && cabe) { ir = SITIOS.mesa; hace = "mesa"; } else if (util) { ir = SITIOS.sirve; hace = "sirve"; } else if (lleva) { ir = SITIOS.mesa; hace = "deja"; }
    }
    if (hace === "pesca" && sabe("corta") && p.corte.length > 2 && (p.red.est !== "lista" || a.ayudaT > .8)) { ir = SITIOS.corta; hace = "corta"; }
    if (hace !== a.tarea) { a.tarea = hace; const T = MB.TRABAJOS.find(t => t.clave === (hace === "mesa" ? "sirve" : hace)); if (T && hace !== "pesca" && a.t <= 0 && (a.dicho = a.dicho || {})[T.clave] !== p.dia) { a.dicho[T.clave] = p.dia; MB.nicoDice(T.dice); } }
    const dx = ir.x - a.x, dy = ir.y - a.y, d = Math.hypot(dx, dy); a.anda = d > 2; if (a.anda) { const s = Math.min(d, MEJORAS.ayudante.velocidad(n) * dt); a.x += dx / d * s; a.y += dy / d * s; a.fase += s; if (Math.abs(dx) > 2) a.dir = dx > 0 ? 1 : -1; return; }
    a.paso = (a.paso || 0) + dt; const ritmo = .3 - n * .0019;
    if (hace === "cobra") { MB.cobrar(); a.tarea = ""; }
    else if (hace === "deja" && a.paso > .08) { const i = a.carga.findIndex(q => q); a.carga[i]--; p.mesa[i]++; MB.contar(); a.paso = 0; }
    else if (hace === "mesa" && a.paso > ritmo) { const i = pide.findIndex((q, i) => q - p.bandeja[i] - a.carga[i] > 0 && p.mesa[i] > 0); if (i >= 0) { p.mesa[i]--; a.carga[i]++; MB.contar(); a.paso = 0; toca.recoger(lleva); if (lleva + 1 >= MEJORAS.ayudante.lleva(n)) a.tarea = "sirve"; } }
    else if (hace === "sirve" && a.paso > ritmo) { a.tarea = "sirve"; const i = a.carga.findIndex((q, i) => q && cliente(i)); if (i >= 0) { a.carga[i]--; a.paso = 0; MB.servirA(cliente(i), true); } }
    else if (hace === "pesca") {
      if (modo !== "trabaja") { a.ayudaT = Math.max(a.ayudaT, 1.5); if (a.visto < 2 && a.t <= 0) { a.visto++; MB.nicoDice("Tú pescas, yo descanso"); } return; }
      if (a.ayudaT > 0 || p.red.est !== "lista") return; const q = MB.falta(), utiles = q >= 0 ? p.peces.filter(f => f.tipo === q) : p.peces; if (!(q >= 0 || p.raciones + p.corte.length < 24) || !utiles.length) return;
      let mejor = null, nota = -1e9; const R = MB.radioRed(), mira = 3 + Math.floor(n / 10); for (let i = 0; i < mira; i++) { const f = utiles[Math.floor(rnd(0, utiles.length))], g = MB.agua(f.x, f.y), tib = p.tibs.reduce((m, s) => Math.min(m, dist(s, g)), 999), v = p.peces.reduce((c, o) => c + (dist(o, g) < R ? (o.tipo === q ? 3 : 1) : 0), 0) - (tib < 75 + Math.min(45, n) ? 30 : 0); if (v > nota) { nota = v; mejor = f; } } // con más nivel apunta mejor y evita al tiburón
      if (nota < 0) { a.ayudaT = .5; return; } // el tiburón está cerca: espera
      MB.lanzar(mejor.x, mejor.y, true); a.ayudaT = MEJORAS.ayudante.espera(n) + .8; if (Math.random() < .4) MB.nicoDice(`¡Pesco ${MB.ESPECIES[mejor.tipo].nombre.toLowerCase().split(" ")[0]}!`);
    }
  };
})();

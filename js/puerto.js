"use strict";
// El puerto gigante del nivel 100: el muelle crece a los dos lados y trae trabajo nuevo.
// A la derecha atracan barcos con pedidos grandes y poco tiempo; a la izquierda, una grúa saca pescado sin red.
// Solo reglas. El dibujo está en puerto_vista.js; las medidas y los números, en datos.js (MB.GRAN).
(() => {
  const Math = MB.mates; // azar y cuentas que se pueden repetir (azar.js)
  const p = MB.p, { POS, MEJORAS, rnd, chispas, texto } = MB, toca = MB.sonido.toca, G = MB.GRAN;

  MB.puerto = () => MB.puertoFijo !== undefined ? MB.puertoFijo : MB.nivel() >= G.nivel; // en las pruebas se puede poner o quitar
  MB.conPuerto = () => p.puerto && p.juego === "normal"; // en los otros modos se ve, pero no hay barcos ni grúa
  MB.preparaPuerto = () => {
    p.barco = { est: "fuera", t: 0, espera: G.primero, pide: [0, 0, 0, 0], dio: [0, 0, 0, 0], queda: 0, max: 1, tipo: 0, bote: 0 }; p.grua = { est: "lista", t: 0, especie: 0, n: 0, carga: 0 }; p.barcos = { llenos: 0, dinero: 0 }; paso = 0;
  };
  let paso = 0;
  MB.pideBarco = i => MB.conPuerto() && p.barco.est === "puerto" ? p.barco.pide[i] - p.barco.dio[i] : 0; // raciones que faltan en el barco
  MB.traesAlBarco = () => p.bandeja.reduce((a, n, i) => a + Math.min(n, MB.pideBarco(i)), 0);

  function llega(b) { // dos especies: las que menos piden ahora los clientes. Cuantos más días, más raciones
    const cl = MB.pidenClientes().map(n => n + rnd(0, 3)), [a, z] = [0, 1, 2].sort((q, r) => cl[q] - cl[r]), mas = Math.min(4, Math.floor(Math.max(0, p.dia - 100) / 40)); Object.assign(b, { est: "llega", t: 0, pide: [0, 0, 0, 0], dio: [0, 0, 0, 0], tipo: b.tipo + 1 });
    b.pide[a] = 5 + mas + Math.floor(rnd(0, 3)); b.pide[z] = 3 + mas + Math.floor(rnd(0, 3)); toca.bocina(); texto(200, 214, "¡Llega un barco! Mira su pedido", "#bfeaff", 20);
  }
  const precio = L => L.reduce((a, n, i) => a + n * MB.ESPECIES[i].precio, 0) * (MB.clima().paga || 1) * (p.efectos.doble > 0 ? 2 : 1);
  function cobra(b, lleno) {
    const n = Math.round(precio(b.dio) * (lleno ? G.paga : 1)); if (n) { p.caja += n; p.ventas += n; p.barcos.dinero += n; MB.salto("caja"); } b.est = "zarpa"; b.t = 0; b.lleno = lleno;
    if (lleno) { p.barcos.llenos++; MB.sumar(500, true); texto(POS.barco.x, POS.barco.y - 162, "¡BARCO LLENO!", "#ffe58a", 28); texto(POS.barco.x, POS.barco.y - 132, `+$${n}`, "#b6ff9e", 24); chispas(POS.barco.x, POS.barco.y - 162, "#ffd34d", 30, { tipo: "moneda", a0: 0, a1: 6.3, v1: 260, vida: 1.2 }); toca.ganar(); MB.golpe(.25); }
    else { MB.pierdeRacha(); texto(POS.barco.x, POS.barco.y - 150, n ? `Se va a medias: +$${n}` : "El barco se va vacío", "#ffb199", 20); toca.enfado(); }
  }
  function barco(dt) {
    const b = p.barco; b.t += dt; b.bote = Math.max(0, b.bote - dt * 5);
    if (b.est === "fuera") { if ((b.espera -= dt) <= 0 && p.tiempo > G.ultimo) llega(b); }
    else if (b.est === "llega") { if (b.t >= G.entra) { b.est = "puerto"; b.t = 0; b.queda = b.max = G.aguanta; } }
    else if (b.est === "puerto") {
      b.queda -= dt; paso += dt;
      if (MB.cerca("barco", G.cerca) && paso > MEJORAS.bandeja.paso(p.mejoras.bandeja) * 1.3) { const i = p.bandeja.findIndex((n, i) => n > 0 && MB.pideBarco(i) > 0); if (i >= 0) { p.bandeja[i]--; b.dio[i]++; b.bote = 1; paso = 0; MB.contar(); toca.servir(b.dio[i]); p.lanzadas.push({ i, t: 0, x: p.jug.x, y: p.jug.y - 20 }); } }
      if (b.pide.every((n, i) => b.dio[i] >= n)) cobra(b, true); else if (b.queda <= 0) cobra(b, false);
    } else if (b.est === "zarpa" && b.t >= G.entra) { b.est = "fuera"; b.espera = rnd(...G.cada); }
  }

  // Grúa: te pones a su lado, baja el gancho, saca una caja y un carrito la lleva a la mesa
  const falta = i => MB.piden()[i] - MB.hay(i);
  MB.gruaFalta = () => { const b = [0, 1, 2, 3].filter(i => MB.pideBarco(i) > 0 && falta(i) > 0).sort((a, z) => falta(z) - falta(a))[0]; if (b !== undefined) return b; let m = 0; // primero, lo del barco
    for (let i = 1; i < 4; i++) if (falta(i) > falta(m)) m = i; return falta(m) > 0 ? m : -1; };
  function grua(dt) {
    const g = p.grua; g.t += dt; const sigue = (dur, est, f) => { if (g.t >= dur) { g.t = 0; g.est = est; if (f) f(); } };
    if (g.est === "lista") { if (MB.cerca("grua", 46)) { g.carga += dt; if (g.carga >= G.mantener) { const q = MB.gruaFalta(), min = [0, 1, 2].sort((a, b) => MB.hay(a) - MB.hay(b))[0]; Object.assign(g, { est: "baja", t: 0, carga: 0, especie: q >= 0 ? q : min }); g.n = g.especie === 3 ? Math.ceil(G.caja / 2) : G.caja; toca.grua(); } } else g.carga = Math.max(0, g.carga - dt * 2); }
    else if (g.est === "baja") sigue(.9, "sube", () => { toca.agua(.7); chispas(G.gancho.x, G.gancho.y, "#e9fbff", 18, { ancho: 16, v1: 190 }); p.ondas.push({ x: G.gancho.x, y: G.gancho.y, r: 30, t: 0, d: 1 }); });
    else if (g.est === "sube") sigue(1, "gira", () => toca.grua());
    else if (g.est === "gira") sigue(.8, "carro", () => MB.golpe(.12));
    else if (g.est === "carro") sigue(1.1, "pausa", () => { const cabe = Math.max(0, Math.min(g.n, MB.TOPE - p.mesa[g.especie])); p.mesa[g.especie] += cabe; MB.contar(); MB.salto("mesa"); toca.pez(4); texto(POS.mesa.x + 40, POS.mesa.y - 66, `+${cabe} ${MB.ESPECIES[g.especie].nombre}`, MB.ESPECIES[g.especie].claro, 19); chispas(POS.mesa.x, POS.mesa.y - 14, "#d8f6ff", 10, { v1: 130 }); });
    else if (g.est === "pausa") sigue(G.descansa, "lista", () => { g.carga = 0; });
  }
  MB.moverPuerto = dt => { if (!MB.conPuerto()) return; barco(dt); grua(dt); p.lanzadas = p.lanzadas.filter(q => (q.t += dt / .34) < 1); };
  // Adónde conviene ir en el puerto. "paso" 1 mira el barco; 2 mira la grúa
  MB.paradaPuerto = ya => { // ya: no queda nada mejor que recoger
    if (!MB.conPuerto()) return null; const lleva = MB.traesAlBarco(), queda = [0, 1, 2, 3].reduce((a, i) => a + MB.pideBarco(i), 0);
    if (lleva && (MB.cerca("barco", G.cerca) || lleva >= Math.min(5, queda) || ya || p.barco.queda < 10)) return { p: POS.barco, r: G.cerca, clave: "barco", nombre: "CARGA EL BARCO" };
    return null;
  };
  MB.paradaGrua = () => MB.conPuerto() && p.grua.est === "lista" && MB.gruaFalta() >= 0 && (p.red.est === "rota" || p.tibs.some(s => s.loco > 0) || falta(MB.gruaFalta()) >= 8) ? { p: POS.grua, r: 46, clave: "grua", nombre: "USA LA GRÚA" } : null;
})();

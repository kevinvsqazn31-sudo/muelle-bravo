"use strict";
// La ropa del pescador. Cinco conjuntos y una regla que elige uno según el mar y el tiempo. Solo cambia el aspecto.
//
// CÓMO SE CONECTA CON LOS MARES (en datos.js; mientras no se ponga nada, lleva siempre el conjunto templado):
//   en un mar:    temperatura: "calor" | "templado" | "frio", fondo: "claro" | "oscuro", ropa: { peto: "#...", gorro: "#..." }
//   en un tiempo: lluvia: true, nieve: true, y si hace falta otra temperatura o fondo para ese día
MB.ropa = (() => {
  // prenda = camisa o chaquetón. vivos: para fondos oscuros o de lluvia. oscuros: para fondos claros, nieve o mucho sol. fabrica: con cuáles está pintado
  const CONJUNTOS = {
    lluvia: { nombre: "Lluvia", dibujo: "lluvia", fabrica: "vivos",
      vivos: { prenda: "#f26a1b", peto: "#24508c", gorro: "#ffc42e" }, oscuros: { prenda: "#b8402c", peto: "#22406f", gorro: "#2f6b45" } },
    frio: { nombre: "Frío", dibujo: "frio", fabrica: "oscuros",
      vivos: { prenda: "#e8562a", peto: "#f0b429", gorro: "#e0342a", guantes: "#e0342a" }, oscuros: { prenda: "#2a5490", peto: "#b8402c", gorro: "#2f7d46", guantes: "#b8402c" } },
    frio_lluvia: { nombre: "Frío con lluvia o nieve", dibujo: "nieve", fabrica: "vivos",
      vivos: { prenda: "#e0342a", peto: "#24508c", gorro: "#ffc42e", guantes: "#2f8a5a" }, oscuros: { prenda: "#2a6b4c", peto: "#22406f", gorro: "#b8402c", guantes: "#b8402c" } },
    calor: { nombre: "Calor y sol", dibujo: "calor", fabrica: "oscuros",
      vivos: { prenda: "#ffd04a", peto: "#2f6fc0", gorro: "#f2e2b0" }, oscuros: { prenda: "#b8402c", peto: "#24457f", gorro: "#7d9440" } },
    templado: { nombre: "Templado", dibujo: "templado", fabrica: "vivos",
      vivos: { prenda: "#c23f2a", peto: "#24508c", gorro: "#f0b429" }, oscuros: { prenda: "#2f6b45", peto: "#22406f", gorro: "#b8402c" } }
  };
  const FIJOS = { jersey: "#efe3ca", forro: "#f0e2c6" }, ZONAS = { cuerpo: ["prenda", "peto", "gorro"], brazo: ["prenda", "guantes"], pierna: ["peto"] };
  // Las botas no son del conjunto: son la mejora que lleva puesta (diez modelos, todos de goma). Con frío se les pone el forro.
  // Si el peto o el gorro son de un color parecido al de las botas, se cambian por otro de su familia para que se distingan
  const BOTAS = ["#86a084", "#3f8f3a", "#f2efe6", "#dc3526", "#f0b023", "#a02a34", "#5d7f9e", "#12a06a", "#33489a", "#1fbdb4"], OTROS = { vivos: ["#24508c", "#f0b429", "#e0452c", "#2f8a5a"], oscuros: ["#22406f", "#b8402c", "#2f6b45", "#c98a1c"] };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lejos = (a, b) => { const A = rgb(a), B = rgb(b), m = (A[0] + B[0]) / 2; return Math.sqrt((2 + m / 256) * (A[0] - B[0]) ** 2 + 4 * (A[1] - B[1]) ** 2 + (2 + (255 - m) / 256) * (A[2] - B[2]) ** 2); };
  function separa(col, bota, tonos) {
    const r = { ...col }, busca = otros => OTROS[tonos].map(k => [Math.min(...otros.map(o => lejos(k, o))), k]).sort((a, b) => b[0] - a[0])[0][1];
    if (lejos(r.peto, bota) < 170) r.peto = busca([bota, r.gorro, r.prenda]); if (Math.min(lejos(r.gorro, bota), lejos(r.gorro, r.peto)) < 130) r.gorro = busca([bota, r.peto, r.prenda]); return r;
  }
  // LA REGLA: recibe el mar y el tiempo, y devuelve el conjunto y sus colores
  function elige(mar = {}, tiempo = {}) {
    const T = tiempo.temperatura || mar.temperatura || "templado", moja = !!(tiempo.lluvia || tiempo.nieve);
    const conjunto = moja ? (tiempo.nieve || T === "frio" ? "frio_lluvia" : "lluvia") : CONJUNTOS[T] && T !== "lluvia" && T !== "frio_lluvia" ? T : "templado";
    const fondo = tiempo.fondo || (tiempo.nieve ? "claro" : tiempo.lluvia ? "oscuro" : "") || mar.fondo || (T === "calor" || T === "frio" ? "claro" : "oscuro");
    const tonos = fondo === "claro" ? "oscuros" : "vivos"; return { conjunto, tonos, colores: { ...CONJUNTOS[conjunto][tonos], ...mar.ropa } };
  }
  // Un mar puede decir cómo se viste en cada tiempo: climas: { lluvia: { lluvia: true } }
  const tiempoEn = (mar, k) => ({ ...(MB.CLIMAS[k] || {}), ...((mar.climas || {})[k] || {}) });
  const actual = () => elige(MB.mar(), tiempoEn(MB.mar(), MB.p.clima));
  // Las piezas de dibujo ya teñidas: cuerpo, brazo y pierna. Se guardan; solo se tiñe la primera vez
  const hechas = new Map();
  function piezas(r, nivelBotas = 0) {
    const C = CONJUNTOS[r.conjunto] || CONJUNTOS.templado, k = r.conjunto + nivelBotas + JSON.stringify(r.colores); let q = hechas.get(k); if (q) return q; q = { forro: C.dibujo === "frio" || C.dibujo === "nieve" };
    const de = { ...FIJOS, ...C[C.fabrica] }, a = { ...de, ...separa(r.colores, BOTAS[MB.ORDEN[Math.max(0, Math.min(9, nivelBotas))]], r.tonos || C.fabrica) };
    for (const z in ZONAS) { const n = `${z}_${C.dibujo}r`; q[z] = MB.arte.tinte(n, ZONAS[z].map(v => [de[v], a[v]])); q[z + "A"] = MB.ROPA_ANCLA[n]; }
    if (hechas.size > 60) hechas.clear(); hechas.set(k, q); return q;
  }
  const deFabrica = () => Object.fromEntries(Object.values(CONJUNTOS).map(c => [c.dibujo, { ...FIJOS, ...c[c.fabrica] }]));
  return { CONJUNTOS, BOTAS, elige, tiempoEn, actual, piezas, deFabrica, lejos };
})();

"use strict";
// Datos del juego: medidas, mejoras, trajes. Cambia aquí los números y los nombres.
window.MB = {}; (() => {
MB.W = 400; MB.H = 760; MB.HORIZONTE = 62; MB.ORILLA = 300; MB.MUELLE_FIN = 600; MB.DIA = 90;
MB.POS = { red: { x: 56, y: 350 }, mesa: { x: 72, y: 448 }, servir: { x: 110, y: 548 }, caja: { x: 305, y: 548 }, barco: { x: 516, y: 412 }, grua: { x: -96, y: 404 } }; // los dos últimos, solo en el puerto gigante

// Dónde se coloca el pescador para usar cada puesto (delante o detrás, para no taparlo)
MB.SITIO = { red: { x: 104, y: 364 }, mesa: { x: 90, y: 484 }, servir: { x: 110, y: 514 }, caja: { x: 305, y: 514 }, barco: { x: 516, y: 418 }, grua: { x: -96, y: 404 } };
MB.FRENTE = 44; // distancia entre una mejora y el sitio para comprarla

// ---- Mejoras: del nivel 1 al 100. Cada 10 niveles cambia el dibujo (10 aspectos)
MB.MAX = 100; const mezclaN = n => 1 - Math.pow(1 - Math.min(99, Math.max(0, n - 1)) / 99, 1.8); // al principio se nota mucho; al final, poco a poco
const va = (a, b, d = 0) => n => +(a + (b - a) * mezclaN(n)).toFixed(d);
MB.look = n => Math.min(9, Math.floor(n / 10)); // aspecto 0-9
MB.ORDEN = [0, 1, 2, 3, 5, 4, 6, 7, 8, 9]; // qué dibujo toca en cada aspecto (el dorado va en sexto lugar)
MB.MEJORAS = {
  red: { etiqueta: "RED", x: 232, y: 360, precio: 1.15,
    niveles: ["Red del abuelo", "Red de algodón", "Red de nailon", "Red de acero", "Red de coral", "Red dorada", "Red de perlas", "Red esmeralda", "Red de tormenta", "Red del rey del mar"],
    notas: ["Vieja y con parches, pero pesca.", "Cuerda nueva y corchos rojos.", "Ligera, azul y más ancha.", "Aro de metal y malla roja.", "Trenzada, con conchas y plomos.", "Oro, perlas y zafiros.", "Malla de plata muy fina.", "Seda verde y anclas de bronce.", "Brilla con luz azul.", "No hay otra igual en el mundo."],
    radio: va(44, 84), peces: va(6, 26), recogida: va(.82, .58, 2),
    datos: n => { const m = MB.MEJORAS.red; return [["Peces por lanzamiento", m.peces(n), 26, ""], ["Ancho de la red", +(m.radio(n) / 22).toFixed(1), 3.8, " m"], ["Rapidez al recoger", Math.round(82 / m.recogida(n)), 141, " %"]]; } },
  bandeja: { etiqueta: "BANDEJA", x: 296, y: 360, precio: .9,
    niveles: ["Tabla de madera", "Bandeja de mimbre", "Bandeja esmaltada", "Bandeja de acero", "Bandeja de cobre", "Bandeja real", "Bandeja de porcelana", "Bandeja de nácar", "Bandeja de cristal", "Bandeja del rey del mar"],
    notas: ["Una tabla y buen equilibrio.", "Tejida a mano, con asas.", "Blanca y azul, muy marinera.", "Brilla y pesa poco.", "Martillada a mano.", "Con borde de oro.", "Pintada con peces azules.", "Caoba y asas de plata.", "Cristal azul con zafiros.", "Oro, coral y perlas."],
    raciones: va(6, 40), paso: va(.07, .03, 4), balanceo: va(1, .12, 3),
    datos: n => { const m = MB.MEJORAS.bandeja; return [["Raciones que llevas", m.raciones(n), 40, ""], ["Raciones por segundo", Math.round(1 / m.paso(n)), 33, ""], ["Equilibrio", Math.round(100 - m.balanceo(n) * 80), 91, " %"]]; } },
  botas: { etiqueta: "BOTAS", x: 360, y: 360, precio: 1,
    niveles: ["Botas viejas", "Botas de goma", "Botas marineras", "Botas de carrera", "Botas de capitán", "Botas doradas", "Botas de tiburón", "Botas esmeralda", "Botas de tormenta", "Botas del rey del mar"],
    notas: ["Cuero gastado. Se ve el dedo.", "Goma brillante, con hebilla.", "Forro azul, ancla y suela blanca.", "Tela ligera y suela que rebota.", "Cuero rojo y hebillas de latón.", "Oro grabado, joyas y alas.", "Con aleta y dientes en la suela.", "Olas bordadas en plata.", "La suela echa chispas azules.", "Turquesa, oro y alas."],
    velocidad: va(240, 490), zancada: va(92, 165), // píxeles por ciclo de dos pasos
    peso: va(.2, 0, 3), // cuánto frena la bandeja llena
    datos: n => { const m = MB.MEJORAS.botas, v = m.velocidad(n) / 60; return [["Velocidad", +v.toFixed(1), 8.2, " m/s"], ["Con la bandeja llena", +(v * (1 - m.peso(n))).toFixed(1), 8.2, " m/s"]]; } },
  ayudante: { etiqueta: "NICO", x: 296, y: 440, precio: 1.3, abrir: 120,
    niveles: ["Nico, novato", "Nico, aprendiz", "Nico, marinero", "Nico, pescador", "Nico, pescadero", "Nico, camarero", "Nico, cocinero", "Nico, jefe de puerto", "Nico, capitán", "Nico, leyenda"],
    notas: ["Empieza pescando por ti.", "Más atento y más rápido.", "Ya corta el pescado.", "Sirve a los clientes.", "Lleva más raciones.", "Ahora también cobra.", "Casi no descansa.", "Lo tiene todo controlado.", "Manda en el muelle.", "El mejor ayudante del mundo."],
    espera: va(5.5, 1.6, 1), velocidad: va(80, 215), lleva: va(3, 12), // siempre más lento que tú
    datos: n => { const m = MB.MEJORAS.ayudante; return [["Trabajos que sabe", MB.TRABAJOS.filter(t => n >= t.nivel).length, 4, " de 4"], ["Velocidad", +(n ? m.velocidad(n) / 60 : 0).toFixed(1), 3.6, " m/s"], ["Descansa entre redes", n ? m.espera(n) : 0, 5.5, " s"], ["Raciones que lleva", n >= 30 ? m.lleva(n) : 0, 12, ""]]; } }
};
// Nico aprende un trabajo nuevo en estos niveles
MB.TRABAJOS = [{ nivel: 1, clave: "pesca", nombre: "Pesca", dice: "¡Yo pesco!" }, { nivel: 15, clave: "corta", nombre: "Corta", dice: "¡Yo corto!" }, { nivel: 30, clave: "sirve", nombre: "Sirve", dice: "¡Yo sirvo!" }, { nivel: 50, clave: "cobra", nombre: "Cobra", dice: "¡Yo cobro!" }];
// Equipo de animales. Cada uno tiene su nivel (1-100). "abre" es el nivel de jugador que hace falta
MB.GORROS = ["", "con gorra azul", "con gorro marinero", "con sombrero de paja", "con pañuelo pirata", "con sombrero pirata", "con casco de bronce", "con gorra de capitán", "con corona de plata", "con corona de oro"];
MB.ANIMALES = {
  gato: { nombre: "Bigotes", tipo: "gato", un: "El gato", abre: 1, abrir: 60, precio: .8, vel: 1, extra: 0, alcance: 1, don: "Ágil. Salta muy bien y es fácil de mejorar." },
  perro: { nombre: "Ancla", tipo: "perro", un: "El perro", abre: 4, abrir: 250, precio: .9, vel: 1.05, extra: 1, alcance: 1.1, don: "Ladra: asusta a varias aves que estén juntas." },
  mapache: { nombre: "Pillo", tipo: "mapache", un: "El mapache", abre: 10, abrir: 600, precio: 1, vel: 1.05, extra: 1, alcance: 1, don: "Recupera la mitad de lo que roban las aves." },
  mono: { nombre: "Coco", tipo: "mono", un: "El mono", abre: 15, abrir: 1000, precio: 1.1, vel: 1.15, extra: 1, alcance: 2.6, don: "Tira cocos y llega muy lejos." },
  aguila: { nombre: "Brisa", tipo: "águila", un: "El águila", abre: 25, abrir: 2000, precio: 1.3, vel: 1.7, extra: 2, alcance: 1.5, don: "Vuela. Es la más rápida y ataca antes de que bajen." }
};
MB.fuerza = (k, n) => n ? 1 + Math.floor(n / 12) + (n > 1 ? MB.ANIMALES[k].extra : 0) : 0; // aves que espanta de cada bandada
MB.trote = (k, n) => (105 + 165 * mezclaN(n)) * MB.ANIMALES[k].vel;
for (const k in MB.ANIMALES) { const A = MB.ANIMALES[k]; MB.MEJORAS[k] = { etiqueta: A.tipo.toUpperCase(), animal: true, x: 360, y: 440, precio: A.precio, abrir: A.abrir, niveles: MB.GORROS.map(g => (A.nombre + " " + g).trim()), notas: MB.GORROS.map(() => A.don),
  datos: n => [["Aves que espanta por bandada", MB.fuerza(k, n), 11, ""], ["Velocidad", +(n ? MB.trote(k, n) / 60 : 0).toFixed(1), 7.7, " m/s"]] }; }
MB.costeDe = (m, n) => n === 0 && m.abrir ? m.abrir : Math.round((18 + .75 * Math.pow(n, 1.62)) * m.precio * (MB.PRECIOS || 1) / 5) * 5; // lo que cuesta pasar del nivel n al siguiente
for (const k in MB.MEJORAS) { MB.MEJORAS[k].clave = k; MB.MEJORAS[k].max = MB.MAX; }
MB.SIN_MEJORAS = () => ({ red: 1, bandeja: 1, botas: 1, ayudante: 0, gato: 0, perro: 0, mapache: 0, mono: 0, aguila: 0 });
MB.tienda = () => [MB.MEJORAS.red, MB.MEJORAS.bandeja, MB.MEJORAS.botas, MB.MEJORAS.ayudante, MB.MEJORAS[(MB.p && MB.p.equipo[0]) || "gato"]]; // las cinco cajas del muelle

// El muelle cambia solo, según el aspecto de tus mejoras
MB.MUELLES = [
  { desde: 0, nombre: "Muelle viejo" }, { desde: 3, nombre: "Muelle arreglado" }, { desde: 6, nombre: "Muelle con luces" },
  { desde: 10, nombre: "Muelle de fiesta" }, { desde: 14, nombre: "Gran Muelle Bravo" }];
MB.nivelMuelle = u => { const n = MB.look(u.red) + MB.look(u.bandeja) + MB.look(u.botas) + (u.ayudante ? 1 : 0) + (u.gato ? 1 : 0); let r = 0; MB.MUELLES.forEach((m, i) => { if (n >= m.desde) r = i; }); return r; };

// Trajes: solo cambian el aspecto. "monedas" se gana jugando; "producto" será una compra de la App Store.
MB.TRAJES = {
  clasico: { nombre: "Pescador", nota: "El de siempre", camisa: ["#45c4d8", "#136f8a"], manga: ["#2fa9c0", "#125f75"], pantalon: "#cfae78", sombrero: "paja", cinta: "#c9402a" },
  marinero: { nombre: "Marinero", nota: "Se gana jugando", monedas: 300, camisa: ["#ffffff", "#c9d8e8"], manga: ["#eef4fa", "#a9bcd0"], pantalon: "#27406b", sombrero: "marinero", cinta: "#27406b", rayas: "#3563a8" },
  tormenta: { nombre: "Tormenta", nota: "Chubasquero amarillo", producto: "traje_tormenta", precio: "1,99 €", camisa: ["#ffd84a", "#d79a12"], manga: ["#f7c62f", "#b97f0c"], pantalon: "#40566e", sombrero: "lluvia", cinta: "#d79a12" },
  capitan: { nombre: "Capitán", nota: "Casaca con botones de oro", producto: "traje_capitan", precio: "1,99 €", camisa: ["#35508a", "#172a55"], manga: ["#2c4579", "#142449"], pantalon: "#f1ead8", sombrero: "capitan", cinta: "#e6b83c", botones: "#f3c94c" },
  marea: { nombre: "Marea", nota: "Regalo del nivel 40", nivel: 40, camisa: ["#8ff0dc", "#1c8f86"], manga: ["#7fe3d0", "#177a72"], pantalon: "#174a5c", sombrero: "marinero", cinta: "#174a5c", rayas: "#1c8f86" },
  coral: { nombre: "Coral", nota: "Regalo del nivel 70", nivel: 70, camisa: ["#ff8f86", "#c23a4e"], manga: ["#f97c76", "#a92f45"], pantalon: "#40566e", sombrero: "lluvia", cinta: "#c23a4e" },
  leyenda: { nombre: "Leyenda", nota: "Regalo del nivel 100", nivel: 100, camisa: ["#ffe27a", "#c98a12"], manga: ["#ffd75a", "#b97a0c"], pantalon: "#f1ead8", sombrero: "capitan", cinta: "#ffffff", botones: "#e2263f" }
};
MB.PACK = { nombre: "Pack de trajes", producto: "pack_trajes", precio: "2,99 €", nota: "Los trajes Tormenta y Capitán, para siempre.", trajes: ["tormenta", "capitan"] };

// ---- Mares. Cada mar tiene sus cuatro peces, sus clientes, su tiburón y su muelle, que empieza pequeño.
// raciones = cuántas salen de cada pez. "sufijo" son las letras con las que acaban los dibujos de ese mar.
MB.MARES = {
  caribe: { clave: "caribe", nombre: "Mar Caribe", corto: "Caribe", sufijo: "", playa: "playa", ladron: "Pelícano", unLadron: "al pelícano", ladronSe: "¡El gato lo espantó!", ladronToca: "¡Pelícano! Tócalo", tiburon: "Tiburón gris", puntos: 1, meta: 1, peces: [ // las especies de la versión de mi padre
    { nombre: "Rabirrubia", corto: "RABIRRUBIA", ciencia: "Ocyurus chrysurus", info: "Raya amarilla que se ensancha y cola amarilla muy partida.", precio: 5, raciones: 1, color: "#f3c944", claro: "#fff0b8" },
    { nombre: "Ronco amarillo", corto: "RONCO", ciencia: "Haemulon sciurus", info: "Cuerpo amarillo, rayas azules y cola oscura.", precio: 5, raciones: 1, color: "#4f8fe0", claro: "#d3e6ff" },
    { nombre: "Biajaiba", corto: "BIAJAIBA", ciencia: "Lutjanus synagris", info: "Rosado, rayas amarillas y una mancha oscura en el costado.", precio: 5, raciones: 1, color: "#ee6d7c", claro: "#ffd5d6" },
    { nombre: "Dorado", corto: "DORADO", ciencia: "Coryphaena hippurus", info: "Cabeza alta, aleta a lo largo del lomo, verde azulado y oro. Es raro: da 3 raciones.", precio: 8, raciones: 3, color: "#2fa98c", claro: "#c9f5dc" }] },
  mediterraneo: { clave: "mediterraneo", nombre: "Mar Mediterráneo", corto: "Mediterráneo", sufijo: "m", playa: "playa_med", ladron: "Gaviota", unLadron: "a la gaviota", ladronSe: "¡El gato la espantó!", ladronToca: "¡Gaviota! Tócala", tiburon: "Tintorera", puntos: 2, meta: 1.4, tras: 5, nivel: 9, peces: [ // se abre al ganar "tras" días en el Caribe
    { nombre: "Sardina", corto: "SARDINA", ciencia: "Sardina pilchardus", info: "Fina y plateada, con el lomo azul y puntos oscuros.", precio: 7, raciones: 1, color: "#5f9fc4", claro: "#d9f0ff" },
    { nombre: "Salmonete", corto: "SALMONETE", ciencia: "Mullus surmuletus", info: "Rojo con rayas amarillas y dos barbas para buscar comida.", precio: 9, raciones: 1, color: "#f06a3c", claro: "#ffdccb" },
    { nombre: "Sargo", corto: "SARGO", ciencia: "Diplodus sargus", info: "Alto y plateado, con rayas negras de arriba abajo.", precio: 8, raciones: 1, color: "#8a929c", claro: "#eef2f6" },
    { nombre: "Atún rojo", corto: "ATÚN", ciencia: "Thunnus thynnus", info: "Muy grande y rápido, con el lomo azul oscuro. Es raro: da 3 raciones.", precio: 13, raciones: 3, color: "#c23a48", claro: "#ffd0d0" }] }
};
MB.enMar = (clave, f) => { const a = MB.marVista; MB.marVista = clave; try { return f(); } finally { MB.marVista = a; } }; // para dibujar cosas de otro mar sin irse de este
MB.mar = () => MB.MARES[MB.marVista || (MB.p && MB.p.mar) || "caribe"];
Object.defineProperty(MB, "ESPECIES", { get: () => MB.mar().peces }); Object.defineProperty(MB, "FICHAS", { get: () => MB.mar().fichas });
Object.defineProperty(MB, "TOPE", { get: () => 12 + 2 * MB.look(MB.p ? MB.p.mejoras.red : 1) }); // raciones de cada especie que caben en la mesa; lo que sobra vuelve al mar

// ---- El muelle crece: una obra nueva por cada día ganado en ese mar
MB.OBRAS = [
  { nombre: "Muelle pequeño", frase: "Aquí empieza todo." },
  { nombre: "Pasarela", frase: "Unas tablas nuevas entran en el mar." },
  { nombre: "Barca de remos", frase: "Ya tienes tu primera barca." },
  { nombre: "Espigón largo", frase: "El muelle llega más lejos y tiene farola." },
  { nombre: "Puesto de marisco", frase: "Un puesto sobre el agua, abierto y con luz." },
  { nombre: "Faro", frase: "Los barcos ya saben dónde estás." },
  { nombre: "Velero", frase: "Los veleros vienen a visitarte." },
  { nombre: "Segunda pasarela", frase: "El muelle crece también por el otro lado." },
  { nombre: "Terraza", frase: "Mesas con sombrilla para los clientes." },
  { nombre: "Barco pesquero", frase: "Un barco de verdad, con grúa y red." },
  { nombre: "Gran puerto", frase: "Banderas, luces y fuegos artificiales." }];
// ---- Puerto gigante: al llegar al nivel 100 el muelle mide dos veces y media más, con grúa, barcos y tres tiburones
MB.GRAN = { nivel: 100, x0: -320, x1: 720, // de punta a punta (el muelle normal va de 0 a 400)
  meta: 1.28, tiburones: 1, // la meta sube y viene un tiburón más que en un día normal
  primero: 9, cada: [5, 8], entra: 2.4, aguanta: 34, ultimo: 16, cerca: 58, paga: 2.6, // barcos: cuándo vienen, cuánto esperan y cuánto pagan de más
  mantener: .6, caja: 12, descansa: 14, gancho: { x: -40, y: 240 } }; // grúa: segundos que esperas, raciones y descanso
MB.obras = () => MB.p && MB.p.puerto ? MB.OBRAS.length - 1 : Math.min(MB.OBRAS.length - 1, (MB.p && MB.p.obras[MB.mar().clave]) || 0);

// ---- Días especiales: de vez en cuando el tiburón se enfada más o vienen dos. Ese día los puntos valen doble
MB.RETOS = {
  furia: { nombre: "Tiburón furioso", aviso: "¡DÍA PELIGROSO!", frase: "Está enfadado desde el principio.", tiburones: 1, furia: .75, puntos: 2 },
  dos: { nombre: "Dos tiburones", aviso: "¡DOS TIBURONES!", frase: "Uno persigue la red y el otro espera cerca.", tiburones: 2, furia: .15, puntos: 2, meta: .8, espera: 1.25 },
  ambos: { nombre: "Dos tiburones furiosos", aviso: "¡MAR REVUELTO!", frase: "Dos tiburones, y están enfadados.", tiburones: 2, furia: .6, puntos: 3, meta: .75, espera: 1.25 },
  tiburon: { nombre: "JEFE: tiburón gigante", aviso: "¡TIBURÓN GIGANTE!", frase: "Cada red que salves le quita vida.", tiburones: 1, furia: .2, puntos: 3, jefe: "tiburon", meta: .9 },
  reina: { nombre: "JEFE: reina de las aves", aviso: "¡LA REINA DE LAS AVES!", frase: "Tócala muchas veces para echarla.", tiburones: 1, furia: .1, puntos: 3, jefe: "reina", meta: .85 }
};
MB.retoDelDia = d => d < 3 ? null : d === 3 ? "furia" : d === 5 ? "dos" : d % 20 === 10 ? "tiburon" : d % 20 === 0 ? "reina" : d > 15 && d % 10 === 7 ? "ambos" : d % 5 === 3 ? "furia" : d % 5 === 0 || d % 5 === 2 ? (d > 6 ? "dos" : null) : null;

// Puntos: no se gastan. Suben tu rango y marcan tu récord
MB.RANGOS = [[0, "Grumete"], [15000, "Pescador"], [50000, "Patrón"], [120000, "Capitán"], [250000, "Almirante"], [500000, "Leyenda del mar"], [1200000, "Guardián del océano"], [3000000, "Tridente de plata"], [7000000, "Tridente de oro"], [15000000, "Neptuno"]];
MB.rango = n => { let i = 0; while (MB.RANGOS[i + 1] && n >= MB.RANGOS[i + 1][0]) i++; const a = MB.RANGOS[i], b = MB.RANGOS[i + 1]; return { i, nombre: a[1], sigue: b ? b[1] : "", falta: b ? b[0] - n : 0, k: b ? (n - a[0]) / (b[0] - a[0]) : 1 }; };
MB.abierto = k => !MB.MARES[k].tras || MB.p.obras.caribe >= MB.MARES[k].tras || MB.nivelDe(MB.p.xp).n >= MB.MARES[k].nivel;
// Dónde puede caer la red: no encima de las pasarelas ni de la barca
MB.techo = 84; // por encima está el marcador: ahí no salen avisos
MB.campo = { x0: 0, x1: MB.W }; // hasta dónde llega el mar con peces: en una tableta y en el puerto gigante es más ancho
MB.visto = { x0: 0, x1: MB.W }; // lo que cabe en la pantalla
MB.ponCampo = () => { const g = MB.p.puerto; MB.campo.x0 = Math.min(0, MB.visto.x0, g ? MB.GRAN.x0 : 0); MB.campo.x1 = Math.max(MB.W, MB.visto.x1, g ? MB.GRAN.x1 : 0); };
MB.agua = (x, y) => { const o = MB.obras(), d = o >= 4 && y > 128 ? 292 : o >= 2 && y > 176 ? 300 : o >= 1 && y > 190 ? 326 : 370, i = o >= 8 && y > 150 ? 104 : o >= 7 && y > 200 ? 84 : 30; return { x: Math.max(i, Math.min(d, x)), y: Math.max(96, Math.min(MB.ORILLA - 36, y)) }; };

MB.metaDelDia = d => Math.round((d <= 5 ? 130 + 70 * (d - 1) : d <= 10 ? 410 + 18 * (d - 5) : 500 + Math.min(480, 4 * (d - 10))) * MB.mar().meta / 10) * 10;
MB.TRUCOS = ["Ronda donde sueles lanzar", "Ahora hace fintas", "Ahora da acelerones", "Se adelanta a tu lanzamiento", "Ahora hace doble finta"];

// ---- Nivel de jugador: la XP sale de mejorar, ganar días, misiones y jefes. Cada nivel da monedas y, a veces, algo nuevo
MB.xpPara = n => n <= 25 ? 80 + 32 * n : 880 + 14 * (n - 25);
MB.nivelDe = xp => { let n = 1, q = xp || 0; while (n < 200 && q >= MB.xpPara(n)) { q -= MB.xpPara(n); n++; } return { n, tiene: Math.floor(q), pide: MB.xpPara(n), k: q / MB.xpPara(n) }; };
MB.PREMIOS = { 2: "Modo Reto del día", 3: "Modo Pesca tranquila", 4: "Ancla, el perro", 5: "Barriles con sorpresa en el mar", 6: "Modo Ataque de aves", 8: "Modo Sin fin", 9: "Mar Mediterráneo", 10: "Pillo, el mapache", 12: "Clientes de oro: pagan el triple", 15: "Coco, el mono", 18: "Barril de hielo: frena al tiburón", 20: "Dos animales a la vez", 25: "Brisa, el águila", 30: "Modo Torneo de jefes",
  35: "Barril de botas: corres más", 40: "Traje Marea", 50: "Cofres con el doble dentro", 60: "Barril de oro: pagan el doble", 70: "Traje Coral", 80: "Tres animales a la vez", 90: "Cofres con el triple dentro", 100: "Puerto gigante, traje Leyenda y tu estatua de oro" };
MB.DOS_ANIMALES = 20; MB.TRES_ANIMALES = 80; MB.caben = n => n >= MB.TRES_ANIMALES ? 3 : n >= MB.DOS_ANIMALES ? 2 : 1;
MB.monedasDeNivel = n => 20 + 10 * n;

// ---- Modos de juego
MB.MODOS = {
  normal: { nombre: "Días", abre: 1, nota: "La partida de siempre. Tu muelle crece cada día ganado." },
  reto: { nombre: "Reto del día", abre: 2, nota: "" },
  calma: { nombre: "Pesca tranquila", abre: 3, nota: "Sin reloj, sin tiburón y sin clientes. Salen más peces raros." },
  aves: { nombre: "Ataque de aves", abre: 6, nota: "Un minuto de bandadas. Que no te dejen la mesa vacía." },
  sinfin: { nombre: "Sin fin", abre: 8, nota: "No hay reloj. Cada vez es más difícil. ¿Cuánto aguantas?" },
  torneo: { nombre: "Torneo de jefes", abre: 30, nota: "Un jefe detrás de otro. Cada uno que venzas te da más tiempo." }
};
// ---- Barriles que flotan en el mar. "nivel" es el nivel de jugador en que empiezan a salir
MB.BARRILES = {
  iman: { nombre: "Red grande", nivel: 5, dura: 12, dice: "¡Red más grande!", color: "#8ff0ff", nota: "Tu red es más ancha 12 segundos." },
  calma: { nombre: "Paciencia", nivel: 5, dura: 0, dice: "¡Los clientes esperan contentos!", color: "#b6ff9e", nota: "Todos recuperan la paciencia." },
  monedas: { nombre: "Monedas", nivel: 5, dura: 0, dice: "¡Monedas!", color: "#ffe58a", nota: "Dinero para la caja del día." },
  hielo: { nombre: "Hielo", nivel: 18, dura: 9, dice: "¡Tiburón congelado!", color: "#d6f4ff", nota: "El tiburón casi no se mueve 9 segundos." },
  botas: { nombre: "Botas rápidas", nivel: 35, dura: 12, dice: "¡A correr!", color: "#ffc9a3", nota: "Corres mucho más 12 segundos." },
  doble: { nombre: "Oro", nivel: 60, dura: 15, dice: "¡Pagan el doble!", color: "#ffd34d", nota: "Los clientes pagan el doble 15 segundos." }
};
MB.CLIENTE_ORO = 12;
// ---- Adornos: se pagan con monedas del juego. No dan ventaja. "pinta" cambia el color del muelle (solo una pintura a la vez)
MB.ADORNOS = {
  castillo: { nombre: "Castillo de arena", precio: 2500, nota: "En la playa, con su bandera." },
  blanco: { nombre: "Muelle blanco", precio: 5000, nota: "Pintura de puerto de verano.", pinta: { color: "#fbfaf4", luz: .52, m: ["#f4f1e8", "#dfd9cb", "#ebe6da", "#7f9bb0", "#54708a"] } },
  azul: { nombre: "Muelle azul", precio: 8000, nota: "Azul de barca marinera.", pinta: { color: "#7cc4ec", luz: .3, m: ["#8fcdf0", "#5fa9d6", "#7bbde4", "#2b6ea0", "#1b4a72"] } },
  delfines: { nombre: "Delfines", precio: 12000, nota: "Dos amigos que saltan juntos en tu mar." },
  coral: { nombre: "Muelle coral", precio: 14000, nota: "Rosa coral, muy alegre.", pinta: { color: "#ffa595", luz: .3, m: ["#ffb3a6", "#ee8878", "#f99c8d", "#b8434e", "#7f2636"] } },
  arcoiris: { nombre: "Arcoíris", precio: 20000, nota: "Sale sobre el mar. Con lluvia brilla más." },
  ballena: { nombre: "Ballena", precio: 30000, nota: "Vive en tu mar y echa su chorro." },
  oro: { nombre: "Muelle de oro", precio: 60000, nota: "Para quien ya lo tiene todo.", pinta: { color: "#ffbe3c", luz: .6, brillo: 1, m: ["#ffe58a", "#e8b52e", "#f7cc50", "#b57a12", "#7a4d08"] } }
};
// ---- El tiempo que hace: cambia el aspecto del día y una regla pequeña
MB.CLIMAS = {
  sol: { nombre: "Sol", frase: "" },
  lluvia: { nombre: "Lluvia", frase: "Con la lluvia salen más peces grandes.", oro: .15 },
  viento: { nombre: "Viento", frase: "El viento empuja la red. Puntos ×1,5.", puntos: 1.5, empuja: 30 },
  noche: { nombre: "Noche de luna", frase: "De noche salen más peces raros.", raro: 2.2 },
  niebla: { nombre: "Niebla", frase: "Cuesta ver al tiburón. Puntos ×1,5.", puntos: 1.5 },
  fiesta: { nombre: "Día de fiesta", frase: "¡Hoy los clientes pagan la mitad más!", paga: 1.5 }
};
// ---- Medallas: bronce, plata y oro. "metas" son las tres cuentas que hay que alcanzar
MB.PREMIO_MEDALLA = [{ nombre: "bronce", monedas: 50, xp: 30, color: "#ffc79a" }, { nombre: "plata", monedas: 250, xp: 150, color: "#eaf2fa" }, { nombre: "oro", monedas: 1000, xp: 500, color: "#ffe07a" }];
MB.LOGROS = {
  peces: { nombre: "Manos de red", que: "Peces pescados", metas: [100, 2000, 15000] }, llena: { nombre: "Hasta arriba", que: "Redes llenas", metas: [5, 100, 600] },
  clientes: { nombre: "Buen servicio", que: "Clientes servidos", metas: [50, 1000, 6000] }, vip: { nombre: "Trato de oro", que: "Clientes de oro servidos", metas: [3, 40, 200] },
  estrellas: { nombre: "Día redondo", que: "Días con tres estrellas", metas: [5, 60, 250] }, seguidos: { nombre: "Imparable", que: "Días ganados seguidos", metas: [5, 15, 40] },
  dias: { nombre: "Vida de puerto", que: "Días ganados", metas: [5, 100, 365] }, muelle: { nombre: "Dos muelles", que: "Obras entre los dos mares", metas: [5, 40, 200] },
  escapes: { nombre: "Más listo que él", que: "Veces que escapas del tiburón", metas: [10, 200, 1500] }, aves: { nombre: "Muelle sin ladrones", que: "Aves espantadas", metas: [25, 500, 4000] },
  jefes: { nombre: "Contra gigantes", que: "Jefes vencidos", metas: [1, 10, 40] }, torneo: { nombre: "Rey del torneo", que: "Jefes en un torneo", metas: [3, 6, 10] },
  barriles: { nombre: "¿Qué habrá dentro?", que: "Barriles pescados", metas: [5, 80, 400] }, raros: { nombre: "Ojo de experto", que: "Peces raros distintos", metas: [1, 4, 8] },
  aguante: { nombre: "Aguante", que: "Segundos en Sin fin", metas: [60, 180, 300] }, mesa: { nombre: "Mesa a salvo", que: "Aves en Ataque de aves", metas: [15, 40, 80] },
  record: { nombre: "Gran marca", que: "Puntos en un día", metas: [10000, 60000, 150000] }, taller: { nombre: "Todo a punto", que: "Niveles de mejoras", metas: [50, 300, 700] },
  misiones: { nombre: "Palabra cumplida", que: "Misiones hechas", metas: [3, 45, 200] }, nivel: { nombre: "Camino al cien", que: "Tu nivel", metas: [10, 40, 100] }
};
MB.RETOS_DIARIOS = [
  { clave: "red", nombre: "Red pequeña", nota: "Tu red es más estrecha. ¡Apunta bien!" },
  { clave: "uno", nombre: "Todos quieren lo mismo", nota: "Todos los clientes piden el mismo pez." },
  { clave: "cielo", nombre: "Cielo lleno", nota: "Vienen el doble de aves." },
  { clave: "prisa", nombre: "Clientes con prisa", nota: "Esperan menos, pero pagan más." },
  { clave: "dos", nombre: "Dos tiburones", nota: "Uno persigue la red y el otro espera cerca." },
  { clave: "pedidos", nombre: "Pedidos gigantes", nota: "Cada cliente pide el doble." }];

// ---- Misiones: tres cortas al día. Si no las haces, no pasa nada
MB.MISIONES = {
  peces: { txt: n => `Pesca ${n} peces`, meta: d => 40 + Math.min(160, d * 4) }, clientes: { txt: n => `Sirve a ${n} clientes`, meta: d => 10 + Math.min(20, d) },
  aves: { txt: n => `Espanta ${n} aves`, meta: d => 4 + Math.min(20, Math.floor(d / 2)) }, llena: { txt: n => `Llena la red ${n} veces`, meta: () => 3 },
  escapes: { txt: n => `Escapa del tiburón ${n} veces`, meta: () => 4 }, mejoras: { txt: n => `Sube ${n} niveles de mejoras`, meta: d => d < 20 ? 5 : 3 },
  dias: { txt: n => `Gana ${n} días`, meta: () => 2 }, raro: { txt: n => n > 1 ? `Pesca ${n} peces de 3 raciones` : "Pesca un pez de 3 raciones", meta: d => d < 6 ? 1 : 4 }, puntos: { txt: n => `Consigue ${String(n).replace(/\B(?=(\d{3})+$)/g, ".")} puntos`, meta: d => 2000 + Math.min(8, Math.floor(d / 5)) * 1500 }
};
MB.CADA_COFRE = 3; // días ganados para un cofre

// ---- Peces raros: solo para el álbum. Datos de FishBase, FAO, ICCAT, NOAA y MarLIN (ver docs/skills.md)
MB.MARES.caribe.raros = [
  { nombre: "Isabelita reina", ciencia: "Holacanthus ciliaris", talla: "Llega a 45 cm", info: "Vive cerca de los arrecifes de coral. Lleva una mancha azul en la frente, como una corona." },
  { nombre: "Loro verde", ciencia: "Sparisoma viride", talla: "Llega a 64 cm", info: "Come algas y muerde el coral. Las hembras pueden cambiar a macho." },
  { nombre: "Pez león", ciencia: "Pterois volitans", talla: "Llega a 38 cm", info: "No es de aquí: vino de los océanos Índico y Pacífico y hace daño al arrecife. Tiene 18 espinas con veneno. ¡No se toca!" },
  { nombre: "Pez vela", ciencia: "Istiophorus albicans", talla: "Llega a 3,1 m", info: "Tiene una aleta enorme en el lomo, como la vela de un barco." }];
MB.MARES.mediterraneo.raros = [
  { nombre: "Mero", ciencia: "Epinephelus marginatus", talla: "Suele medir 90 cm", info: "Nace hembra y muchos se vuelven machos al crecer. Quedan pocos: hay que cuidarlo." },
  { nombre: "Pez espada", ciencia: "Xiphias gladius", talla: "Suele medir 3 m", info: "Usa la espada contra calamares y otros animales que caza." },
  { nombre: "Pez luna", ciencia: "Mola mola", talla: "Llega a 3,3 m", info: "Es de los peces más pesados del mundo: hasta 2.300 kilos. Come medusas y otros animales." },
  { nombre: "Caballito de mar", ciencia: "Hippocampus guttulatus", talla: "Llega a 21 cm", info: "Vive entre las plantas del mar. El papá lleva los huevos en una bolsa hasta que nacen." }];
MB.AVES = [{ clave: "caribe", nombre: "Pelícano" }, { clave: "mediterraneo", nombre: "Gaviota" }];
MB.PAGINAS = { caribe: "Peces del Caribe", mediterraneo: "Peces del Mediterráneo", aves: "Aves y jefes", animales: "Tu equipo" };
})();

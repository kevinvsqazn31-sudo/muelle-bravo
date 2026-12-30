"use strict";
// Los mares del juego: el mapa, los países que lo rodean y la ficha real de cada pez.
// Para añadir otro mar: ponlo en MB.MARES (datos.js), con sus peces, y copia aquí el bloque del mapa con sus datos.
// Los contornos son sencillos, hechos con puntos [longitud, latitud]. Sirven para situarse, no para navegar.
(() => {
  // Ficha de cada especie, en el mismo orden que los peces de datos.js. "suele" y "max" en centímetros. Fuentes: FishBase y Florida Museum.
  MB.MARES.caribe.fichas = [
    { suele: 40, max: 86, casa: "Arrecifes de coral, casi siempre entre 10 y 70 metros de hondo.", mas: "Desde el este de Estados Unidos hasta Brasil." },
    { suele: 35, max: 46, casa: "Arrecifes, manglares y praderas marinas, a menos de 30 metros.", mas: "Desde Carolina del Sur, en Estados Unidos, hasta Brasil." },
    { suele: 25, max: 60, casa: "Cerca de arrecifes y en fondos de arena con plantas.", mas: "Desde Carolina del Norte, en Estados Unidos, hasta Brasil." },
    { suele: 100, max: 210, casa: "En mar abierto. Le gusta nadar junto a cosas que flotan.", mas: "En los mares cálidos de todo el mundo." }
  ];

  const mexico = [[-88.3, 18.5], [-87.85, 18.2], [-87.5, 19.1], [-87.65, 19.6], [-87.43, 20.2], [-87.07, 20.62], [-86.77, 21.1], [-87.1, 21.58], [-88.2, 21.6], [-88.9, 21.4], [-89.65, 21.3], [-90.35, 21], [-90.5, 19.85], [-90.75, 19.35], [-91.8, 18.65], [-94, 18.2], [-94, 16.1], [-93.2, 15.6], [-92.25, 14.55], [-92.1, 15], [-92.2, 15.25], [-91.75, 16.07], [-90.45, 16.07], [-90.4, 16.4], [-91.4, 17.25], [-90.98, 17.25], [-90.98, 17.82], [-89.15, 17.82], [-89.15, 17.95], [-88.5, 18.5]];
  const T = (nombre, pais, ...formas) => ({ nombre, pais, formas });
  const isla = (x, y, a, b = a, giro = 0) => Array.from({ length: 12 }, (_, i) => { const q = i / 12 * Math.PI * 2, u = Math.cos(q) * a, v = Math.sin(q) * b; return [x + u * Math.cos(giro) - v * Math.sin(giro), y + u * Math.sin(giro) + v * Math.cos(giro)]; });

  Object.assign(MB.MARES.caribe, {
    nota: "Está en América, al lado del océano Atlántico.",
    ventana: { oeste: -91.6, este: -58.8, sur: 6.9, norte: 24 }, centro: [-75, 15],
    rotulos: [["Mar Caribe", -75.6, 14.9, 17], ["Océano\nAtlántico", -67.6, 22.5, 11], ["Océano\nPacífico", -88.6, 10.1, 11]],
    grupos: [
      ["En tierra firme", [
        T("México", 1, mexico, isla(-86.9, 20.42, .12, .22, -.5)),
        T("Belice", 1, [[-88.3, 18.5], [-88.08, 18.3], [-88.22, 17.5], [-88.3, 16.95], [-88.92, 15.89], [-89.22, 15.9], [-89.15, 17.82], [-89.15, 17.95], [-88.5, 18.5]]),
        T("Guatemala", 1, [[-88.92, 15.89], [-88.62, 15.72], [-88.55, 15.95], [-88.22, 15.72], [-89.15, 15.05], [-89.35, 14.42], [-90.1, 13.75], [-91.2, 13.92], [-92.25, 14.55], [-92.1, 15], [-92.2, 15.25], [-91.75, 16.07], [-90.45, 16.07], [-90.4, 16.4], [-91.4, 17.25], [-90.98, 17.25], [-90.98, 17.82], [-89.15, 17.82], [-89.22, 15.9]]),
        T("Honduras", 1, [[-88.22, 15.72], [-87.95, 15.85], [-87.45, 15.78], [-86.8, 15.78], [-86, 15.95], [-85, 15.98], [-84.3, 15.82], [-83.4, 15.25], [-83.15, 15], [-84, 14.75], [-84.9, 14.8], [-85.2, 14.3], [-85.75, 13.85], [-86.75, 13.75], [-86.7, 13.3], [-87.3, 12.98], [-87.8, 13.4], [-88.5, 13.85], [-89.35, 14.42], [-89.15, 15.05]], isla(-86.4, 16.35, .25, .07, .3)),
        T("Nicaragua", 1, [[-83.15, 15], [-83.38, 14.03], [-83.55, 13.3], [-83.5, 12.4], [-83.7, 12], [-83.8, 11.4], [-83.7, 10.93], [-84.35, 10.98], [-84.9, 10.95], [-85.6, 11.2], [-85.7, 11.07], [-86.5, 11.95], [-87.2, 12.55], [-87.67, 12.9], [-87.3, 12.98], [-86.7, 13.3], [-86.75, 13.75], [-85.75, 13.85], [-85.2, 14.3], [-84.9, 14.8], [-84, 14.75]]),
        T("Costa Rica", 1, [[-83.7, 10.93], [-83.03, 9.99], [-82.56, 9.57], [-82.93, 9.47], [-82.85, 8.95], [-82.73, 8.6], [-82.9, 8.03], [-83.15, 8.55], [-83.7, 8.45], [-83.65, 8.95], [-84.2, 9.45], [-84.7, 9.75], [-85.1, 9.56], [-85.85, 10.1], [-85.85, 10.85], [-85.7, 11.07], [-85.6, 11.2], [-84.9, 10.95], [-84.35, 10.98]]),
        T("Panamá", 1, [[-82.56, 9.57], [-82.2, 9.2], [-81.8, 8.95], [-81.1, 8.8], [-80.3, 9.1], [-79.9, 9.36], [-79.5, 9.6], [-78.9, 9.45], [-78, 9.2], [-77.36, 8.67], [-77.45, 8], [-77.2, 7.95], [-77.75, 7.7], [-77.89, 7.23], [-78.2, 7.6], [-78.4, 8.1], [-78.2, 8.4], [-79.1, 9], [-79.55, 8.93], [-80.4, 8.3], [-80, 7.5], [-80.9, 7.22], [-81.1, 7.8], [-81.7, 8.1], [-82.8, 8.25], [-82.9, 8.03], [-82.73, 8.6], [-82.85, 8.95], [-82.93, 9.47]]),
        T("Colombia", 1, [[-77.36, 8.67], [-76.8, 7.95], [-76.75, 8.6], [-76.3, 8.95], [-75.65, 9.5], [-75.55, 10.4], [-74.85, 11.1], [-74.2, 11.3], [-73.3, 11.3], [-72.9, 11.55], [-72.17, 12.2], [-71.65, 12.45], [-71.12, 12.1], [-71.33, 11.85], [-72.2, 11.1], [-72.9, 10.45], [-73.35, 9.2], [-72.75, 9.1], [-72.45, 8], [-72.4, 7.4], [-72, 7.05], [-70.1, 6.97], [-70, 5], [-77.3, 5], [-77.4, 6.6], [-77.89, 7.23], [-77.75, 7.7], [-77.2, 7.95], [-77.45, 8]], isla(-81.7, 12.55, .1)),
        T("Venezuela", 1, [[-71.33, 11.85], [-71.95, 11.6], [-71.65, 10.95], [-71.4, 11], [-70.2, 11.4], [-70.02, 11.6], [-70.28, 11.88], [-70, 12.2], [-69.78, 11.75], [-69.7, 11.47], [-68.8, 11.45], [-68.3, 10.85], [-68, 10.48], [-66.9, 10.6], [-66.1, 10.6], [-65.1, 10.1], [-64.7, 10.15], [-64.2, 10.45], [-64.25, 10.65], [-62.7, 10.72], [-61.9, 10.72], [-62.35, 10.55], [-62.9, 10.45], [-62.6, 9.95], [-61.6, 9.85], [-60.9, 9.35], [-60, 8.55], [-59.8, 8.3], [-60.7, 7.5], [-60.3, 7.05], [-61, 5], [-70, 5], [-70.1, 6.97], [-72, 7.05], [-72.4, 7.4], [-72.45, 8], [-72.75, 9.1], [-73.35, 9.2], [-72.9, 10.45], [-72.2, 11.1]], isla(-63.95, 11, .32, .13))]],
      ["Islas grandes", [
        T("Cuba", 1, [[-84.95, 21.87], [-84.3, 22.55], [-83.2, 22.98], [-82.4, 23.17], [-81.2, 23.18], [-80, 22.95], [-79.3, 22.45], [-78.3, 22.35], [-77.25, 21.7], [-76.6, 21.25], [-75.7, 21.12], [-75.55, 20.75], [-74.9, 20.68], [-74.15, 20.25], [-75.15, 19.9], [-76.2, 19.97], [-77.7, 19.85], [-77.1, 20.4], [-77.9, 20.72], [-78.5, 21], [-78.65, 21.5], [-80, 21.75], [-80.5, 22.05], [-81.8, 22.12], [-82.1, 22.4], [-81.95, 22.65], [-83.1, 22.45], [-83.9, 22.15], [-84.4, 21.93]], isla(-82.85, 21.65, .4, .28)),
        T("Jamaica", 1, [[-78.35, 18.3], [-77.9, 18.5], [-77.1, 18.42], [-76.45, 18.18], [-76.2, 17.92], [-76.8, 17.9], [-77.15, 17.72], [-77.75, 17.87], [-78, 18.2]]),
        T("Haití", 1, [[-71.75, 19.7], [-72.2, 19.77], [-73, 19.93], [-73.4, 19.82], [-72.72, 19.45], [-72.8, 19], [-72.35, 18.55], [-73.1, 18.47], [-74.12, 18.65], [-74.45, 18.35], [-73.75, 18.15], [-72.5, 18.2], [-71.77, 18.03], [-71.7, 18.35], [-71.95, 18.65], [-71.65, 19.15]], isla(-73.05, 18.83, .25, .08, -.3)),
        T("República Dominicana", 1, [[-71.77, 18.03], [-71.4, 17.6], [-71.08, 18.25], [-70.6, 18.2], [-69.9, 18.45], [-68.9, 18.4], [-68.65, 18.15], [-68.35, 18.6], [-69, 19], [-69.6, 19.1], [-69.17, 19.32], [-69.9, 19.65], [-70.7, 19.8], [-71.3, 19.9], [-71.75, 19.7], [-71.65, 19.15], [-71.95, 18.65], [-71.7, 18.35]])]],
      ["Islas pequeñas", [
        T("San Cristóbal y Nieves", 1, isla(-62.75, 17.3, .14, .08, -.7)), T("Antigua y Barbuda", 1, isla(-61.8, 17.08, .14), isla(-61.8, 17.63, .1)), T("Dominica", 1, isla(-61.35, 15.42, .13, .24)),
        T("Santa Lucía", 1, isla(-60.97, 13.9, .11, .2)), T("San Vicente y las Granadinas", 1, isla(-61.2, 13.25, .11, .16), isla(-61.25, 12.98, .06)), T("Barbados", 1, isla(-59.55, 13.18, .13, .17)), T("Granada", 1, isla(-61.68, 12.12, .11, .16)),
        T("Trinidad y Tobago", 1, [[-61.9, 10.7], [-60.92, 10.83], [-61, 10.15], [-61.9, 10.07], [-61.5, 10.4]], isla(-60.7, 11.25, .2, .08, .5))]]
    ],
    // Tierras que se dibujan pero no son países del Caribe, o son islas que dependen de otro país
    otras: [T("Puerto Rico (Estados Unidos)", 0, [[-67.15, 18.5], [-66.1, 18.47], [-65.62, 18.37], [-65.85, 17.98], [-67.2, 17.95]]), T("Guadalupe (Francia)", 0, isla(-61.7, 16.17, .14, .2), isla(-61.4, 16.32, .17, .1)), T("Martinica (Francia)", 0, isla(-61, 14.65, .15, .23, .5)),
      T("Aruba (Países Bajos)", 0, isla(-69.97, 12.5, .14, .06, -.8)), T("Curazao (Países Bajos)", 0, isla(-68.97, 12.17, .27, .07, -.7)), T("Bonaire (Países Bajos)", 0, isla(-68.27, 12.18, .16, .08, -.9)), T("Islas Vírgenes", 0, isla(-64.8, 18.35, .13, .05), isla(-64.45, 18.45, .12, .05), isla(-64.75, 17.73, .16, .05)),
      T("Islas Caimán (Reino Unido)", 0, isla(-81.2, 19.32, .18, .07)),
      T("", 0, [[-90.1, 13.75], [-89.35, 14.42], [-88.5, 13.85], [-87.8, 13.4], [-87.85, 13.15], [-88.9, 13.25], [-89.8, 13.5]]), T("", 0, [[-60, 8.55], [-58.5, 7.4], [-57, 6], [-57, 5], [-61, 5], [-60.3, 7.05], [-60.7, 7.5], [-59.8, 8.3]]),
      T("", 0, isla(-75.8, 23.5, .3, .06, -.6), isla(-75.1, 23.2, .45, .06, -1.1), isla(-74, 22.45, .3, .12, -1), isla(-73.3, 21.05, .3, .17), isla(-71.8, 21.8, .35, .1))],
    lagos: [[[-71.6, 10.75], [-71.4, 10.3], [-71.05, 9.9], [-71.1, 9.25], [-71.7, 9.05], [-72.05, 9.7], [-71.7, 10.4]]],
    islasDeOtros: "También hay islas que dependen de otros países, como Puerto Rico (Estados Unidos), Martinica (Francia) y Curazao (Países Bajos)."
  });

  MB.MARES.mediterraneo.fichas = [
    { suele: 20, max: 27.5, casa: "En grandes bancos, cerca de la costa, a menos de 100 metros de hondo.", mas: "En el Mediterráneo y en el Atlántico, desde Islandia hasta Senegal." },
    { suele: 25, max: 40, casa: "En rocas, arena y barro. Busca la comida con sus dos barbas.", mas: "Desde Noruega hasta Senegal, y en todo el Mediterráneo." },
    { suele: 22, max: 45, casa: "En fondos de roca y arena, hasta unos 50 metros.", mas: "En el Mediterráneo y en el Atlántico cercano." },
    { suele: 200, max: 458, casa: "En mar abierto. Cruza el océano entero para tener sus crías.", mas: "En el Atlántico y en el Mediterráneo." }
  ];
  const costa = MB.COSTAS_MED, tm = (...n) => n.map(q => T(q, 1, ...costa.paises[q]));
  Object.assign(MB.MARES.mediterraneo, {
    nota: "Está entre Europa, África y Asia.", cuenta: "países y territorios", ventana: { oeste: -6.6, este: 37, sur: 28.9, norte: 47 }, centro: [17, 37],
    rotulos: [["Mar Mediterráneo", 18.6, 34.35, 14]],
    grupos: [
      ["En Europa", [...tm("España", "Francia"), T("Mónaco", 1, isla(7.42, 43.74, .13)), ...tm("Italia", "Malta", "Eslovenia", "Croacia", "Bosnia y Herzegovina", "Montenegro", "Albania", "Grecia")]],
      ["En Asia", tm("Turquía", "Chipre", "Siria", "Líbano", "Israel", "Palestina")],
      ["En África", tm("Egipto", "Libia", "Túnez", "Argelia", "Marruecos")]],
    otras: costa.otras.map(f => T("", 0, ...f)), lagos: [],
    islasDeOtros: "Muchas islas son parte de un país: Mallorca (España), Córcega (Francia), Sicilia (Italia) y Creta (Grecia)."
  });

  // Continentes muy simplificados, solo para la bolita del mundo
  const MUNDO = [
    [[-168, 66], [-156, 71], [-128, 70], [-110, 68], [-95, 69], [-82, 68], [-94, 59], [-82, 55], [-79, 52], [-77, 62], [-65, 59], [-56, 52], [-65, 45], [-70, 43], [-76, 35], [-81, 31], [-80, 25], [-83, 30], [-90, 29], [-97, 27], [-97, 21], [-94, 18], [-90, 21], [-87, 21], [-88, 16], [-83, 15], [-83, 10], [-77, 8.6], [-80, 7.5], [-86, 11.5], [-94, 16], [-105, 20], [-112, 29], [-117, 33], [-124, 41], [-124, 48], [-135, 58], [-152, 60], [-163, 56]],
    [[-77, 8.6], [-72, 12], [-62, 10.5], [-52, 5], [-50, 0], [-35, -6], [-39, -15], [-41, -22], [-48, -27], [-57, -36], [-65, -42], [-68, -54], [-74, -50], [-72, -30], [-70, -18], [-81, -5], [-77, 3]],
    [[-17, 15], [-16, 24], [-6, 35], [10, 37], [30, 31], [40, 15], [40, -15], [18, -34], [12, -10], [9, 4], [-8, 5]], [[-9, 37], [-9, 43], [-1, 45], [-4, 48], [8, 54], [20, 55], [28, 41], [10, 44], [0, 39]], [[-45, 60], [-22, 70], [-20, 81], [-60, 81], [-55, 68]],
    [[-85, 22], [-80, 23], [-74, 20.2], [-78, 20]], [[-74, 18.5], [-72, 20], [-68, 18.5]]];

  const COLOR = ["#8fce6b", "#f2c25a", "#f0936a", "#7cc9a2", "#e8a7b8", "#c4b1e8"];
  MB.paises = () => MB.mar().grupos.flatMap(g => g[1]);
  const medida = (m, w, h) => { const v = m.ventana, k = Math.cos((v.sur + v.norte) / 2 * Math.PI / 180), e = Math.max(w / ((v.este - v.oeste) * k), h / (v.norte - v.sur)), cx = (v.oeste + v.este) / 2, cy = (v.norte + v.sur) / 2; return { px: (lon, lat) => [(lon - cx) * k * e + w / 2, (cy - lat) * e + h / 2], e }; };
  const trazo = (g, pts, px) => { g.beginPath(); pts.forEach((q, i) => { const [x, y] = px(q[0], q[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
  const caja = (tierra, px) => { let a = [1e9, 1e9, -1e9, -1e9]; tierra.formas[0].forEach(q => { const [x, y] = px(...q); a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; }); return a; };

  // Dibuja el mapa del mar. o.elegido = nombre del país marcado; o.mini = sin rótulos pequeños
  MB.dibujaMapa = (g, w, h, t = 0, o = {}) => {
    const m = MB.mar(), { px } = medida(m, w, h), rot = (s, x, y, tam, color, borde, a = "center") => { g.font = `400 ${tam}px "Lilita One",system-ui,sans-serif`; g.textAlign = a; g.lineJoin = "round"; g.lineWidth = tam * .28; g.strokeStyle = borde; if (borde) g.strokeText(s, x, y); g.fillStyle = color; g.fillText(s, x, y); };
    const mar = g.createRadialGradient(w * .48, h * .55, 10, w * .5, h * .5, w * .62); mar.addColorStop(0, "#59d3d6"); mar.addColorStop(1, "#2287b4"); g.fillStyle = mar; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#ffffff38"; g.lineWidth = 1.2; g.lineCap = "round"; for (let i = 0; i < 26; i++) { const x = (i * 71.3 + Math.sin(t * .8 + i) * 4) % w, y = (i * 43.7) % h; g.beginPath(); g.moveTo(x - 5, y); g.quadraticCurveTo(x - 2.5, y - 2.5, x, y); g.quadraticCurveTo(x + 2.5, y - 2.5, x + 5, y); g.stroke(); }
    const paises = MB.paises(), tierras = [...m.otras.map(q => [q, "#d9cfae"]), ...paises.map((q, i) => [q, COLOR[i % 6]])]; g.lineJoin = "round";
    tierras.forEach(([q]) => q.formas.forEach(f => { trazo(g, f, px); g.lineWidth = 7; g.strokeStyle = "#c9f6ee66"; g.stroke(); }));
    tierras.forEach(([q, col]) => q.formas.forEach(f => { trazo(g, f, px); g.lineWidth = 2.6; g.strokeStyle = "#1b2a41"; g.stroke(); }));
    tierras.forEach(([q, col]) => q.formas.forEach(f => { trazo(g, f, px); g.fillStyle = o.elegido && q.nombre === o.elegido ? "#ffd34d" : col; g.fill(); g.lineWidth = .7; g.strokeStyle = "#1b2a4199"; g.stroke(); }));
    m.lagos.forEach(f => { trazo(g, f, px); g.fillStyle = "#4bbccb"; g.fill(); g.lineWidth = 1; g.strokeStyle = "#1b2a41"; g.stroke(); });
    m.rotulos.forEach(([s, x, y, tam], i) => { if (o.mini && i) return; const [X, Y] = px(x, y); s.split("\n").forEach((q, k) => rot(q, X, Y + k * tam * 1.12, tam, "#ffffff", "#12507a")); });
    const e = paises.find(q => q.nombre === o.elegido);
    if (e) { const a = caja(e, px), x = Math.max(14, Math.min(w - 14, (Math.max(0, a[0]) + Math.min(w, a[2])) / 2)), y = Math.max(16, Math.min(h - 16, (a[1] + Math.min(h, a[3])) / 2)), r = Math.max(9, Math.min(24, (a[2] - a[0]) / 2 + 5)) + Math.sin(t * 4) * 1.5; if (a[2] - a[0] < 26) { g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = 4.5; g.strokeStyle = "#1b2a41"; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = "#ffd34d"; g.stroke(); }
      g.font = '400 13px "Lilita One",system-ui,sans-serif'; const an = g.measureText(e.nombre).width + 16, X = Math.max(an / 2 + 5, Math.min(w - an / 2 - 5, x)), arriba = y - (a[2] - a[0] < 26 ? r + 14 : 14), bajo = y + (a[2] - a[0] < 26 ? r : (Math.min(h, a[3]) - Math.max(0, a[1])) / 2) + 16, tapa = X + an / 2 > w - 62 && arriba < 74, Y = arriba < 16 || tapa ? bajo : arriba; g.beginPath(); g.roundRect(X - an / 2, Y - 11, an, 21, 9); g.fillStyle = "#fff8e6"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#1b2a41"; g.stroke(); rot(e.nombre, X, Y + 4.4, 13, "#1b2a41", ""); }
    // Bolita del mundo: enseña dónde está este mar
    const R = o.mini ? 19 : 25, gx = w - R - 7, gy = R + 7, [l0, f0] = m.centro, gr = Math.PI / 180, esf = (lo, la) => { const dl = (lo - l0) * gr, f = la * gr, c0 = f0 * gr, z = Math.sin(c0) * Math.sin(f) + Math.cos(c0) * Math.cos(f) * Math.cos(dl); let x = Math.cos(f) * Math.sin(dl), y = Math.cos(c0) * Math.sin(f) - Math.sin(c0) * Math.cos(f) * Math.cos(dl); if (z < 0) { const n = Math.hypot(x, y) || 1; x /= n; y /= n; } return [gx + x * R, gy - y * R]; };
    g.save(); g.beginPath(); g.arc(gx, gy, R, 0, 7); g.fillStyle = "#2f9cc6"; g.fill(); g.lineWidth = 5; g.strokeStyle = "#1b2a41"; g.stroke(); g.lineWidth = 2; g.strokeStyle = "#fff8e6"; g.stroke(); g.clip(); MUNDO.forEach(f => { trazo(g, f, esf); g.fillStyle = "#a9d977"; g.fill(); }); const [mx, my] = esf(l0, f0); g.beginPath(); g.arc(mx, my, 4 + Math.sin(t * 4) * .8, 0, 7); g.fillStyle = "#e8502c"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = "#fff"; g.stroke(); g.restore();
  };
  // El Atlántico entero, con los mares abiertos y cerrados. o.cam = [lon, lat, ancho en grados]; o.viaje = 0 a 1, por dónde va el barco
  const RUTA = [[-75, 15], [-67.6, 18.6], [-52, 26], [-28, 34], [-9, 35.9], [-5.6, 35.95], [-1, 36.4], [6, 38.6], [11.4, 37.6], [18, 35.6]];
  MB.enRuta = k => { const L = RUTA.slice(1).map((q, i) => Math.hypot(q[0] - RUTA[i][0], q[1] - RUTA[i][1])), n = L.reduce((a, b) => a + b, 0) * Math.max(0, Math.min(1, k)); let s = 0; for (let i = 0; i < L.length; i++) { if (s + L[i] >= n || i === L.length - 1) { const u = Math.min(1, (n - s) / L[i]); return [RUTA[i][0] + (RUTA[i + 1][0] - RUTA[i][0]) * u, RUTA[i][1] + (RUTA[i + 1][1] - RUTA[i][1]) * u]; } s += L[i]; } };
  MB.dibujaMundo = (g, w, h, t, o) => {
    const [lo, la, an] = o.cam, e = w / an, px = (a, b) => [(a - lo) * e + w / 2, (la - b) * e * 1.18 + h / 2], F = '"Lilita One",system-ui,sans-serif';
    const mar = g.createLinearGradient(0, 0, 0, h); mar.addColorStop(0, "#2a86b8"); mar.addColorStop(1, "#36b3c6"); g.fillStyle = mar; g.fillRect(0, 0, w, h); g.lineJoin = g.lineCap = "round";
    g.strokeStyle = "#ffffff2e"; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { const x = (i * 71.3 + Math.sin(t * .8 + i) * 4) % w, y = (i * 43.7) % h; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x - 3, y - 3, x, y); g.quadraticCurveTo(x + 3, y - 3, x + 6, y); g.stroke(); }
    [[8, "#c9f6ee55"], [3, "#1b2a41"]].forEach(([l, c]) => MB.TIERRAS.forEach(f => { trazo(g, f, px); g.lineWidth = l; g.strokeStyle = c; g.stroke(); })); MB.TIERRAS.forEach((f, i) => { trazo(g, f, px); g.fillStyle = ["#a9d071", "#b9d67c", "#9fc968"][i % 3]; g.fill(); });
    const sitios = { caribe: [-74.5, 15, 13.5, 7], mediterraneo: [17.5, 36.4, 19.5, 6.4] };
    for (const k in sitios) { const [a, b, rx, ry] = sitios[k], [x, y] = px(a, b), ab = o.abre && o.abre[k] !== undefined ? o.abre[k] : 1, X = rx * e, Y = ry * e * 1.18;
      if (ab > 0) { g.globalAlpha = ab; g.setLineDash([7, 6]); g.lineDashOffset = -t * 9; g.lineWidth = 3; g.strokeStyle = "#ffd34d"; g.beginPath(); g.ellipse(x, y, X * (1 + (1 - ab) * .4), Y * (1 + (1 - ab) * .4), 0, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      if (ab < 1) for (let i = 0; i < 26; i++) { const q = i * 2.4, r = Math.sqrt(i / 26), lejos = 1 + ab * 1.6; g.globalAlpha = (1 - ab) * .93; g.fillStyle = i % 3 ? "#f4f7fa" : "#dfe8ef"; g.beginPath(); g.arc(x + Math.cos(q) * r * X * lejos + Math.sin(t * .7 + i) * 2, y + Math.sin(q) * r * Y * 1.15 * lejos, (3.1 + i % 4 * .5) * e * .92, 0, 7); g.fill(); } g.globalAlpha = 1;
      if (o.rotulos !== false) { const n = MB.MARES[k].corto, tam = Math.min(17, 12 + e * .7), yy = y + Y + tam + 3; g.font = `400 ${tam}px ${F}`; g.textAlign = "center"; g.lineWidth = tam * .3; g.strokeStyle = "#1b2a41"; const s = ab < .5 ? "¿?" : n, yo = ab < .5 ? y + tam * .36 : yy; g.strokeText(s, x, yo); g.fillStyle = ab < .5 ? "#ffd34d" : "#fff"; g.fillText(s, x, yo); } }
    if (o.viaje !== undefined) { g.setLineDash([2, 8]); g.lineWidth = 4; g.strokeStyle = "#fff8e6"; g.beginPath(); const N = 60; for (let i = 0; i <= N; i++) { const k = i / N; if (k > o.viaje) break; const [x, y] = px(...MB.enRuta(k)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]); }
    if (o.barco !== undefined) { const [x, y] = px(...MB.enRuta(o.barco)); MB.pincel.con(g, () => { g.save(); g.translate(x, y + Math.sin(t * 3) * 1.5); g.rotate(Math.sin(t * 2.2) * .05); g.scale(-1, 1); if (MB.arte.hay("velero")) MB.arte.pon("velero", 0, 9, 46, .5, 1); g.restore(); }); }
  };
  // País que hay en un punto del mapa, o el más cercano si se toca al lado
  MB.paisEn = (x, y, w, h) => {
    const { px } = medida(MB.mar(), w, h); let mejor = null, d = 16;
    for (const q of MB.paises()) for (const f of q.formas) { const pts = f.map(a => px(...a)); let dentro = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro; const e = Math.hypot(xi - x, yi - y); if (e < d) { d = e; mejor = q; } } if (dentro) return q; }
    return mejor;
  };
})();

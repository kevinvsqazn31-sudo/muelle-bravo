"use strict";
// Dibujos pintados. Carga las imágenes y las coloca. Si no llegan, el juego usa los dibujos hechos con código.
MB.arte = (() => {
  const A = { lista: false, img: {} }, R = MB.PIEZAS || {}, cad = new Map(), tintas = new Map(); let c = null; MB.pincel.alCambiar.push(x => { c = x; });
  const lienzo = (w, h) => { const k = document.createElement("canvas"); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };
  const trae = n => new Promise((si, no) => { const i = new Image(); i.onload = () => { A.img[n] = i; A.avanza(PESO[n] || 1); si(); }; i.onerror = () => { if (i.otra) return no(); i.otra = 1; setTimeout(() => { i.src = `arte/${n}.webp?2`; }, 800); }; i.src = `arte/${n}.webp`; });
  // Barra de carga: cada imagen cuenta por lo que pesa. Si una falla, se pide otra vez
  const PESO = { piezas: 26, piezas2: 11, piezas3: 32, piezas4: 2, piezas5: 5, piezas5z: 1, portada: 5, playa: 3, playa_med: 3, tablas: 2, tapa: 20 }; let hecho = 0; A.avanza = n => { hecho += n; const q = document.getElementById("carga"); if (q) q.style.width = Math.min(100, hecho) + "%"; };
  A.espera = Promise.race([Promise.all(["piezas", "piezas2", "piezas3", "piezas4", "piezas5", "piezas5z", "portada", "playa", "playa_med", "tablas"].map(trae)).then(() => { A.lista = true; if (A.tarde) A.tarde(); }), new Promise(s => setTimeout(s, 45000))]).catch(() => {});
  // Los mares lejanos tienen su propia hoja: se pide al viajar, o con calma cuando el juego ya está en marcha. Mientras llega, se ven las piezas del Caribe
  const pedidos = {}; A.traeMar = k => { const m = MB.MARES[k]; if (!m || !m.hoja) return Promise.resolve(true); return pedidos[k] || (pedidos[k] = Promise.all([m.hoja, m.playa].map(trae)).then(() => { if (A.llega) A.llega(k); return true; }, () => { delete pedidos[k]; return false; })); };
  A.tieneMar = k => { const m = MB.MARES[k]; return !m || !m.hoja || !!A.img[m.hoja] && !!A.img[m.playa]; };
  A.traeMares = async () => { const L = Object.keys(MB.MARES), n = L.indexOf(MB.p.mar); for (const k of L.slice(n, n + 2)) await A.traeMar(k); A.suelta(); };
  // Los dibujos de los mares que no son este ni el siguiente se sueltan, para no llenar la memoria del móvil. Si hacen falta (álbum, viaje), se piden otra vez
  A.suelta = () => { const L = Object.keys(MB.MARES), n = L.indexOf(MB.p.mar); L.forEach((k, i) => { const m = MB.MARES[k]; if (!m.hoja || i === n || i === n + 1 || !A.tieneMar(k)) return; delete A.img[m.hoja]; delete A.img[m.playa]; delete pedidos[k]; for (const q of [...cad.keys()]) if (q.replace(/[*]$/, "").replace(/_boca$/, "").endsWith(m.sufijo)) cad.delete(q); }); };
  // Cada pieza se guarda en varios tamaños y se usa el justo, para que en pequeño no haga ruido
  function copias(n, osc) {
    const k = osc ? n + "*" : n; let q = cad.get(k); if (q) return q; const [x, y, w, h, hoja] = R[n], a = lienzo(w, h), g = a.getContext("2d"); if (tintas.has(n)) g.drawImage(tintas.get(n), 0, 0); else g.drawImage(A.img[hoja ? "piezas" + (hoja + 1) : "piezas"], x, y, w, h, 0, 0, w, h);
    if (osc) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "#0d153058"; g.fillRect(0, 0, w, h); }
    q = [a]; while (q[q.length - 1].width > 26) { const u = q[q.length - 1], b = lienzo(u.width / 2, u.height / 2), z = b.getContext("2d"); z.imageSmoothingQuality = "high"; z.drawImage(u, 0, 0, b.width, b.height); q.push(b); } cad.set(k, q); return q;
  }
  // tinte: la misma pieza con otros colores. pares = [[color de fábrica, color nuevo], ...], uno por zona del mapa (rojo, verde, azul)
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lum = (r, g, b) => (r * .3 + g * .59 + b * .11) / 255;
  A.tinte = (n, pares) => {
    if (!R[n] || pares.every(([a, b]) => !a || a === b)) return n; const k = n + "|" + pares.map(q => q[1]).join(); if (R[k]) return k;
    try {
      const [x, y, w, h] = R[n], saca = i => { const q = lienzo(w, h), g = q.getContext("2d", { willReadFrequently: true }); g.drawImage(A.img[i], x, y, w, h, 0, 0, w, h); return [q, g, g.getImageData(0, 0, w, h)]; }, [o, g, D] = saca("piezas5"), Z = saca("piezas5z")[2].data, d = D.data;
      pares.forEach(([de, a], z) => { if (!de || de === a) return; const L = lum(...hex(de)), C = hex(a); for (let i = 0; i < d.length; i += 4) { const m = Z[i + z] * Z[i + 3] / 65025; if (m < .02) continue; const t = lum(d[i], d[i + 1], d[i + 2]) / L; for (let j = 0; j < 3; j++) { const v = t < 1 ? C[j] * t : C[j] + (255 - C[j]) * Math.min(1, (t - 1) / (1 / L - 1)); d[i + j] += (v - d[i + j]) * m; } } });
      g.putImageData(D, 0, 0); tintas.set(k, o); R[k] = R[n]; return k;
    } catch { return n; } // si el navegador no deja leer la imagen, se queda con los colores de fábrica
  };
  function justa(q, w) { const m = c.getTransform(), real = w * Math.hypot(m.a, m.b); let n = 0; while (n + 1 < q.length && q[n + 1].width >= real * .94) n++; return q[n]; }
  A.hoja = n => copias(n)[0]; // la pieza a su tamaño, para quien la deforma
  const hojaDe = n => R[n][4] ? "piezas" + (R[n][4] + 1) : "piezas", esta = n => !!R[n] && !!A.img[hojaDe(n)];
  A.mar = n => { const z = n + MB.mar().sufijo; return z !== n && esta(z) ? z : n; }; // la pieza propia de este mar, si la tiene
  A.hay = n => A.lista && esta(n); A.playa = () => A.img[MB.mar().playa] || A.img.playa; A.alto = (n, w) => w * R[n][3] / R[n][2];
  // pon: pieza n con ancho w; el punto (fx, fy) de la pieza cae en (x, y)
  A.pon = (n, x, y, w, fx = .5, fy = .5, osc = false) => { const h = A.alto(n, w); c.drawImage(justa(copias(n, osc), w), x - w * fx, y - h * fy, w, h); return h; };
  A.escala = (n, x, y, k, fx, fy, osc) => A.pon(n, x, y, R[n][2] * k, fx, fy, osc);
  // trozo: solo una franja de la pieza (a0-a1 de su alto), estirada en la caja x, y, w, h
  A.trozo = (n, a0, a1, x, y, w, h, osc = false) => { const i = justa(copias(n, osc), w); c.drawImage(i, 0, i.height * a0, i.width, i.height * (a1 - a0), x, y, w, h); };
  // nada: la pieza se dobla como un pez que nada. La cola (izquierda) se mueve más que la cabeza.
  // Las posturas se dibujan una vez y se guardan: en Safari, doblar cada pez en cada imagen costaba 18 ms
  const FASES = 28, posturas = new WeakMap();
  function postura(i, fuerza, f) {
    let m = posturas.get(i); if (!m) posturas.set(i, m = new Map()); const k = fuerza * 1000 * FASES + f; let q = m.get(k); if (q) return q;
    const w = i.width, h = i.height, aire = Math.ceil(h * fuerza) + 1, N = 14, onda = f / FASES * Math.PI * 2, d = u => Math.sin(onda + u * 3.4) * fuerza * h * Math.pow(1 - u, 1.6); q = lienzo(w, h + aire * 2); q.aire = aire; const g = q.getContext("2d");
    for (let n = 0; n < N; n++) { const u = n / N, v = (n + 1) / N, a = d(u), sx = w * u, sw = Math.min(w - sx, w / N + 1.2); g.setTransform(1, (d(v) - a) / (w / N), 0, 1, sx, aire + a); g.drawImage(i, sx, 0, sw, h, 0, 0, sw, h); }
    m.set(k, q); return q;
  }
  A.nada = (n, x, y, w, fx, fy, onda, fuerza) => {
    const h = A.alto(n, w), i = justa(copias(n), w), v = onda / (Math.PI * 2), q = postura(i, fuerza, Math.floor((v - Math.floor(v)) * FASES) % FASES), e = h / i.height;
    c.drawImage(q, x - w * fx, y - h * fy - q.aire * e, w, q.height * e);
  };
  MB.arteEn = (x, y, s, f, giro = 0) => { c.save(); c.translate(x, y); if (giro) c.rotate(giro); c.scale(s, s); f(); c.restore(); };
  return A;
})();

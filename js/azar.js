"use strict";
// Azar y cuentas propias de las reglas. Así una partida guardada se puede repetir igual en cualquier móvil u ordenador:
// cada navegador redondea a su manera el seno, el coseno o el ángulo, y con eso bastaría para que el tiburón acabara en otro sitio.
(() => {
  const M = window.Math, P1 = 1.57079632673412561417, P2 = 6.07710050630396597660e-11, P3 = 2.02226624879595063154e-21;
  const ks = x => { const z = x * x; return x + x * z * (-1.66666666666666324348e-1 + z * (8.33333333332248946124e-3 + z * (-1.98412698298579493134e-4 + z * (2.75573137070700676789e-6 + z * (-2.50507602534068634195e-8 + z * 1.58969099521155010221e-10))))); };
  const kc = x => { const z = x * x, h = .5 * z, w = 1 - h; return w + (1 - w - h + z * z * (4.16666666666666019037e-2 + z * (-1.38888888888741095749e-3 + z * (2.48015872894767294178e-5 + z * (-2.75573143513906633035e-7 + z * (2.08757232129817482790e-9 + z * -1.13596475577881948265e-11)))))); };
  const giro = (x, mas) => { const n = M.round(x / 1.5707963267948966), r = x - n * P1 - n * P2 - n * P3, q = ((n + mas) % 4 + 4) % 4; return q === 0 ? ks(r) : q === 1 ? kc(r) : q === 2 ? -ks(r) : -kc(r); };
  const T = [3.33333333333329318027e-1, -1.99999999998764832476e-1, 1.42857142725034663711e-1, -1.11111104054623557880e-1, 9.09088713343650656196e-2, -7.69187620504482999495e-2, 6.66107313738753120669e-2, -5.83357013379057348645e-2, 4.97687799461593236017e-2, -3.65315727442169155270e-2, 1.62858201153657823623e-2];
  const atan = x => { const s = x < 0 ? -1 : 1; x *= s; let b = 0; if (x > 2.4375) { b = 1.5707963267948966; x = -1 / x; } else if (x > 1.1875) { b = .982793723247329; x = (x - 1.5) / (1 + 1.5 * x); } else if (x > .6875) { b = .7853981633974483; x = (x - 1) / (x + 1); } else if (x > .4375) { b = .4636476090008061; x = (2 * x - 1) / (2 + x); } const z = x * x; let t = 0; for (let i = 10; i >= 0; i--) t = t * z + T[i]; return s * (b + (x - x * z * t)); };
  // Lo demás (redondear, máximo, raíz...) ya es igual en todas partes y sale de Math
  const N = MB.mates = Object.create(M); N.azar = null; // mientras se juega, azar es una serie con semilla; fuera de la partida, el azar normal
  N.random = () => N.azar ? N.azar() : M.random();
  N.sin = x => giro(x, 0); N.cos = x => giro(x, 1); N.hypot = (x, y) => M.sqrt(x * x + y * y);
  N.atan2 = (y, x) => x > 0 ? atan(y / x) : x < 0 ? atan(y / x) + (y < 0 ? -M.PI : M.PI) : y > 0 ? M.PI / 2 : y < 0 ? -M.PI / 2 : 0;
  N.pow = MB.pow;
  N.serie = s => () => { s = s + 0x6D2B79F5 | 0; let t = M.imul(s ^ s >>> 15, 1 | s); t = t + M.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
})();

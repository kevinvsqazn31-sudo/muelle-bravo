"use strict";
// Personajes. Nacen de los dibujos de la primera versión del juego, con más detalle.
(() => {
  const p = MB.p, { el, shape, vg, hg, rg, limb, softShadow, mezcla, hoja, grano, azar, INK, TAU } = MB.pincel;
  let ctx = null; MB.personajes = {}; MB.pincel.alCambiar.push(c => { ctx = c; }); const A = MB.arte;
  function roundedRect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  // Tela: pliegues, luz y dibujo de la ropa
  function ropa(P, c) {
    shape("M-10 -10 q3 8 -1 22 M9 -10 q-4 9 0 24 M-8 8 q7 4 15 -1 M5 -13 q-4 4 -9 3", null, 1, "#0a162833"); shape(P.dress ? "M5 -15 Q10 -14 12 -12 L19 27 L9 30 Q9 6 5 -15Z" : "M6 -15 Q11 -15 15 -12 L13 16 L7 17.4 Q9 0 6 -15Z", "#0a162826", 0);
    if (P.hat) [[-6,-4],[4,2],[-3,9]].forEach(([x,y]) => { for (let i = 0; i < 5; i++) el(x + Math.cos(i*1.257)*2.2, y + Math.sin(i*1.257)*2.2, 1.5, 1.5, "#fff3d0", 0, 0); el(x, y, 1.2, 1.2, "#e8502c", 0, 0); });
    else if (P.pony) [[-6,-3],[4,1],[-4,8],[6,12],[-8,17],[2,20]].forEach(([x,y]) => el(x, y, 1.7, 1.7, "#ffe3ea", 0, 0));
    else if (P.beard) [-6,0,6,12].forEach(y => { ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = "#e6eef2"; ctx.fillRect(-12.5, y - 3, 25, 2.2); ctx.restore(); });
    else if (P.bun) for (let i = -8; i <= 8; i += 4) el(i, -9 + Math.abs(i) * -.25 + 3, 1.6, 1.6, "#fff", 0, .6);
    else if (P.short) { shape("M-4 -13 L0 -8 L4 -13", "#fff", 1); el(6, -3, 2.4, 2.4, "#ffd34d", 0, .8); }
  }
  // Globo con el pedido y la paciencia en forma de anillo
  function globo(c, r, P) {
    const tu = MB.C.tumbado, x = tu ? 47 : 0, y = (tu ? -32 : -78) - c.bote * 4, col = r > .5 ? "#35b46e" : r > .25 ? "#f2a71b" : "#e5432d", tiembla = r < .25 && !p.suave ? Math.sin(p.reloj * 26) * 1.2 : 0;
    ctx.save(); ctx.translate(x + tiembla, y);
    softShadow(0, 20, 22, 5, .15);
    if (c.vip) { ctx.globalCompositeOperation = "lighter"; el(0, 0, 54, 40, rg(0, 0, 54, "#ffe07a88", "#ffe07a00"), 0, 0); ctx.globalCompositeOperation = "source-over"; } shape(tu ? "M-25 -15 h50 q8 0 8 8 v12 q0 8 -8 8 h-50 q-8 0 -8 -8 v-2 l-8 -5 l8 -5 q0 -8 8 -8 z" : "M-25 -15 h50 q8 0 8 8 v12 q0 8 -8 8 h-19 l-6 8 l-6 -8 h-19 q-8 0 -8 -8 v-11 q0 -8 8 -8 z", c.vip ? "#ffe68a" : "#fffdf6", 2); if (c.vip) MB.pintaCorona(0, -20, .92);
    MB.pez(-9, 1, .86, c.especie, 1, 0);
    ctx.fillStyle = INK; ctx.font = `900 17px ${MB.LETRA}`; ctx.textAlign = "center"; ctx.fillText(c.wants - c.served, 22, 7);
    ctx.restore();
    if (tu) { ctx.save(); ctx.translate(x, -52); } ctx.fillStyle = "#14233acc"; roundedRect(-21, 46, 42, 8, 4); ctx.fill(); ctx.fillStyle = col; roundedRect(-19.5, 47.5, Math.max(4, 39 * r), 5, 2.5); ctx.fill(); ctx.fillStyle = "#ffffff66"; roundedRect(-18, 48, Math.max(2, 36 * r), 1.6, .8); ctx.fill();
    MB.pincel.letra((MB.ESPECIES[c.especie].pide || MB.ESPECIES[c.especie].nombre.split(" ")[0]), 0, 67, 13, "#fff", 3.8); if (tu) ctx.restore();
  }
  const PEOPLE = [
    { skin:"#e8b48a", top:"#4f6d7a", legs:"#3d405b", hair:"#e9e9e9", beard:true, cap:"#1d3557" },
    { skin:"#a86b43", top:"#e0567a", legs:"#e0567a", hair:"#2a1a12", pony:true, dress:true },
    { skin:"#7a4a2b", top:"#f8f9fa", legs:"#444b57", hair:"#1a1110", chef:true },
    { skin:"#f0c4a0", top:"#f4a62a", legs:"#2a9d8f", hair:"#a44a1f", hat:"#e9d8a6", camera:true },
    { skin:"#c98b5e", top:"#7b5ea7", legs:"#7b5ea7", hair:"#c9ccd1", bun:true, glasses:true, dress:true },
    { skin:"#8d5a37", top:"#2a9d4f", legs:"#34495e", hair:"#14100e", short:true }
  ];
  function drawCustomers() {
    p.clientes.forEach((c, i) => {
      const P = PEOPLE[c.type], r = Math.max(0, c.patience/c.maxPatience);
      const walking = Math.abs(70+i*68 - c.x) > 2, sw = walking ? Math.sin(p.reloj*10+i)*6 : 0, sway = walking ? 0 : Math.sin(p.reloj*1.7+i*2)*1.2;
      const q = MB.C.cliente(c); softShadow(q.x, q.y+42, 22, 7, 0.3);
      ctx.save(); ctx.translate(q.x, q.y); ctx.scale(1 + c.bote * .07, 1 - c.bote * .07);
      if (A.hay("cliente0")) { // cliente pintado; con poca paciencia cambia la cara y golpea el suelo con el pie
        const mal = r < .34, rabia = mal && !p.suave ? Math.sin(p.reloj * 22 + i) * .012 : 0, res = p.suave || walking ? 0 : Math.sin(p.reloj * 2.2 + i) * .01;
        if (c.served > 0) MB.pez(-17, 8, .5, c.especie, 1, 0, -1.25); ctx.save(); ctx.translate(0, 43 - (walking ? Math.abs(Math.sin(p.reloj * 9 + i)) * 3.4 : 0)); ctx.rotate(walking ? Math.sin(p.reloj * 9 + i) * .06 : rabia); ctx.scale(1 - res, 1 + res);
        A.escala(A.mar((mal && A.hay("enfado0") ? "enfado" : "cliente") + c.type), 0, 0, .302, .5, 1); ctx.restore(); globo(c, r, P); ctx.restore(); return;
      }
      [-1,1].forEach(s => { limb([s*6, 12, s*7+s*sw*0.4, 26, s*7+s*sw, 38], 8, P.dress ? P.skin : P.legs); el(s*7+s*sw-2, 40, 7, 4, "#3a2418"); });
      ctx.translate(sway, 0);
      if (P.pony) shape("M8 -28 Q24 -18 15 2 Q12 -12 6 -18Z", P.hair);
      shape(P.dress ? "M-12 -12 Q0 -17 12 -12 L19 27 Q0 33 -19 27 Z" : "M-15 -12 Q0 -18 15 -12 L13 16 Q0 20 -13 16 Z", vg(-15,28,P.top,"#20293a"));
      const g = ctx.createLinearGradient(-14,0,14,0); g.addColorStop(0,"rgba(255,255,255,.28)"); g.addColorStop(.5,"rgba(255,255,255,0)");
      shape("M-13 -11 L-1 -14 L-3 16 L-12 14 Z", g, 0);
      limb([-12,-9,-19,3,-13,11], 6, P.top); el(-13,11,3.6,3.6,P.skin);
      limb([12,-9,20,2,18,12], 6, P.top); el(18,12,3.6,3.6,P.skin);
      shape("M10 15 L28 15 L25 30 L13 30 Z", vg(15,30,"#d9a35b","#8a5a26")); limb([13,15,19,8,25,15], 1.5, "#8a5a26");
      if (c.served > 0) { el(19,14,8,3.5,"#cfe6f2",-0.3); shape("M25 11 l6 -4 l-1 8 z", "#f2c230", 1); }
      ropa(P, c); if (P.camera) { limb([-7,-12,0,0,7,-12], 1, INK); shape("M-6 -2 h12 v9 h-12 z", "#22252b"); el(0,2.5,3,3,"#7cc4ff",0,1); }
      if (P.chef) { [0,8].forEach(y => { el(-4,-4+y,1.4,1.4,INK,0,0); el(4,-4+y,1.4,1.4,INK,0,0); }); }
      el(0,-15,4.5,5,P.skin,0,0);
      if (P.bun) el(0,-43,7,6,P.hair);
      el(0,-27,12.5,13.5,rg(-4,-33,20,mezcla(P.skin,"#ffffff",.3),P.skin,mezcla(P.skin,"#3a1410",.42))); shape("M-7 -15.6 Q0 -11.6 7 -15.6", null, 1.2, "#3a141033"); el(-12.5,-26,2.5,3.5,P.skin); el(12.5,-26,2.5,3.5,P.skin);
      shape("M-13 -28 Q-15 -43 0 -42 Q15 -43 13 -28 Q9 -36 1 -36 Q-7 -33 -10 -35 Z", P.hair); shape("M-11 -32 Q-8 -40 0 -41 M-6 -35 Q-2 -40 6 -40 M4 -37 Q9 -38 12 -31", null, .8, mezcla(P.hair, "#ffffff", .3)); [-5,5].forEach(x => { if ((p.reloj + i * 1.7) % 3.4 < .12) limb([x-2.5,-28,x+2.5,-28],1.3,INK); else { el(x,-28,2.8,2.1,"#fbf6ee",0,.8); el(x-.4,-27.9,1.5,1.6,"#5b3a1e",0,0); el(x-.4,-27.9,.8,.9,"#120b08",0,0); el(x-.8,-28.6,.5,.5,"#fff",0,0); shape(`M${x-3} -29.2 q3 -2 6 0`, null, .9, "#5a301c"); } });
      const b = r < 0.3 ? 3 : 0; limb([-8,-34+(b?-1:0),-2,-33+b], 1.3, P.hair === "#e9e9e9" ? "#999" : "#3b2517"); limb([8,-34,2,-33+b], 1.3, P.hair === "#e9e9e9" ? "#999" : "#3b2517");
      limb([0,-26,1.5,-23,-0.5,-22], 1, "#8a5030");
      if (P.beard) shape("M-11 -24 Q-10 -10 0 -10 Q10 -10 11 -24 Q4 -18 0 -20 Q-4 -18 -11 -24Z", P.hair);
      ctx.beginPath(); ctx.moveTo(-4,-17); ctx.quadraticCurveTo(0, -17 + (r > 0.6 ? 4 : r > 0.3 ? 0 : -4), 4, -17); ctx.strokeStyle = "#7a2418"; ctx.lineWidth = 1.8; ctx.stroke();
      el(-7,-22,2.6,1.6,"rgba(230,90,80,.35)",0,0); el(7,-22,2.6,1.6,"rgba(230,90,80,.35)",0,0);
      if (P.glasses) { [-5,5].forEach(x => { ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x,-28,4.3,0,TAU); ctx.stroke(); }); limb([-1,-28,1,-28],1,INK); }
      if (P.cap) { shape("M-12 -37 Q-11 -48 0 -47 Q11 -48 12 -37 Z", P.cap); limb([-13,-36,13,-36],3,"#111b2e"); }
      if (P.chef) shape("M-9 -38 L-10 -47 Q-17 -56 -6 -57 Q0 -65 7 -57 Q18 -55 10 -47 L9 -38 Z", "#fff");
      if (P.hat) { el(0,-37,19,4.5,P.hat); shape("M-10 -38 Q-9 -49 0 -49 Q9 -49 10 -38Z", P.hat); }
      ctx.translate(-sway, 0);
      globo(c, r, P);
      ctx.restore();
    });
  }
  function drawPelican(t, pel, flap, esc) { // un ave. flap = aleteo; esc = tamaño
    const dive = pel.est === "pica", face = pel.dir || 1;
    ctx.save(); ctx.translate(pel.x, pel.y); ctx.scale(face*1.1*esc, 1.1*esc); if (dive) ctx.rotate(0.45);
    if (A.hay("pelicano_arriba")) { const up = dive || flap > 0, y = p.suave ? 0 : -flap * 3; if (MB.mar().sufijo) A.pon(A.mar(up ? "pelicano_arriba" : "pelicano_abajo"), 0, up ? 10 + y : -10 + y, 82, .5, up ? .72 : .28); else if (up) A.escala("pelicano_arriba", 24, -20 + y, .34, .65, .605); else A.escala("pelicano_abajo", 24, -20 + y, .34, .69, .1); ctx.restore(); return; }
    const wing = (back) => { ctx.save(); ctx.translate(back?4:-4, -5); ctx.rotate((dive ? -0.7 : flap*0.55) * (back?0.8:1));
      shape("M4 0 Q-10 -20 -34 -24 Q-52 -24 -60 -14 L-50 -15 L-55 -8 L-44 -10 L-46 -2 L-34 -5 Q-18 10 4 8 Z", back ? "#6d6359" : vg(-24,10,"#a89c8c","#5b5047"));
      limb([-4,0,-24,-12,-48,-18], 1, "#d9d0c2"); ctx.restore(); };
    wing(true);
    limb([-6,10,-10,21], 3, "#2d2a28"); shape("M-10 19 l-9 6 l8 0 l3 4 l3 -6 z", "#3a3532");
    shape("M-22 -2 L-38 4 L-22 9 Z", "#5b5047");
    el(-4,3,23,13,vg(-10,16,"#9a8d7e","#2f2723"), -0.12);
    for (let i=0;i<5;i++) limb([-20+i*7,-3+(i%2)*3,-14+i*7,0+(i%2)*3], 1, "#e5ddd0");
    shape("M10 -2 Q28 -6 18 -17 Q14 -25 22 -29 L30 -22 Q24 -18 30 -10 Q32 4 14 10 Z", "#f7f3ea");
    shape("M13 0 Q27 -7 19 -17 Q16 -23 21 -27 Q14 -22 15 -16 Q22 -7 10 -1 Z", "#6b2d1a", 0);
    el(27,-27,8,7.5,"#fbeeb0"); el(30,-29,2.6,2.6,"#fff",0,1); el(30.8,-29,1.4,1.4,INK,0,0);
    shape("M31 -26 Q52 -16 66 -3 Q52 6 38 -6 Q31 -14 30 -20 Z", vg(-24,6,"#5a5348","#2b2a24"));
    shape("M32 -30 Q52 -22 68 -4 Q68 2 63 -1 Q48 -14 31 -24 Z", vg(-30,0,"#d6d3cb","#8d8a82"));
    el(65,-1,2.4,2.4,"#e8a53a",0,1);
    wing(false);
    ctx.restore();
  }

  function furioso(s, t, k) { // vapor y marca de enfado encima
    for (let i = 0; i < 6; i++) { const q = (t * 1.5 + i / 6) % 1; ctx.globalAlpha = (1 - q) * .75; el(s.x + s.dir * (18 - i * 11) + Math.sin(t * 5 + i) * 3, s.y - (20 + q * 26) * k, 4 + q * 7, 3 + q * 5, i % 2 ? "#ffffff" : "#ffd6c4", 0, 0); } ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(s.x + s.dir * 30 * k, s.y - 40 * k); const q = 1.1 + Math.sin(t * 14) * .14; ctx.scale(q, q); for (const [w, col] of [[6.4, "#ffffff"], [3.4, "#e5232d"]]) for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); shape("M3 -11 Q4 -4 11 -3", null, w, col); ctx.restore(); } ctx.restore();
  }
  function drawShark(t, shark = p.tib) {
    if (A.hay("tiburon")) { MB.tiburonVivo(t, shark); return; } // con los dibujos pintados: tiburon.js
    const sw = Math.sin(t*((shark.aviso > 0.3 || shark.muerde > 0) ? 14 : 6));
    // Crece un poco cada día. Al enfadarse se vuelve oscuro, con cicatrices, y el agua hierve en rojo a su alrededor
    const rabia = shark.loco > 0 ? 1 : Math.max(0, (shark.furia - .45) / .55), pulso = shark.loco > 0 && !p.suave ? Math.sin(t * 16) * .03 : 0, tam = (1 + Math.min(.24, (p.dia - 1) * .024) + (shark.loco > 0 ? .13 : 0) + pulso) * (shark.i ? .86 : 1);
    ctx.save(); ctx.translate(shark.x, shark.y); ctx.scale(shark.dir * tam, tam);
    if (rabia > 0) { ctx.globalAlpha = .3 + rabia * .45; el(0, 2, 80, 34, rg(0, 2, 80, "#ff3b1f", "#ff4a2488", "#ff4a2400"), 0, 0); ctx.globalAlpha = 1; }
    softShadow(0, 26, 46, 9, 0.25);
    shape(`M-34 -3 Q-48 ${-5+sw*4} -66 ${-30+sw*7} Q-54 ${-6+sw*6} -55 ${2+sw*6} L-62 ${18+sw*7} Q-48 ${8+sw*4} -34 5 Z`, "#56616b", 2);
    shape("M-6 -16 Q2 -36 8 -38 Q8 -26 18 -16 Z", "#56616b", 2);
    shape("M-32 -5 Q-10 -23 24 -17 Q44 -12 50 0 Q46 9 28 14 Q2 22 -34 5 Z", vg(-20,18,"#77828c","#3f4a55"), 2);
    shape("M-30 4 Q-6 4 14 2 Q32 0 49 2 Q44 10 28 14 Q2 22 -30 4 Z", vg(2,18,"#ffffff","#c9d1d8"), 0);
    shape(`M6 8 Q-2 28 ${-20+sw*2} 34 Q-8 22 -8 10 Z`, "#4b5660", 2);
    [12,18,24].forEach(x => limb([x,-5,x-3,6], 1.2, "#2a333d"));
    el(36,-6,3.8,3.6,"#d9c878",0,1.2); el(36.8,-6,2.2,2.6,"#0b0e14",0,0); el(38,-7.4,0.9,0.9,"#fff",0,0);
    shape("M-26 -8 Q0 -20 26 -14", null, 2.4, "#ffffff2e"); [[-18,-6],[-8,-9],[2,-3],[-24,-2],[8,-10],[-13,0]].forEach(([x,y],i) => el(x,y,1+i%3*.4,.8,"#2a333d55",0,0)); shape("M-2 -26 Q3 -30 6 -34 M0 -20 Q6 -26 10 -28", null, .7, "#2a333d66"); limb([30,-13,42,-10], 2, "#2a333d");
    if ((shark.aviso > 0.3 || shark.muerde > 0)) { shape("M30 5 Q40 3 49 2 Q45 15 32 13 Z", "#6b1d1d"); shape("M32 5 l2 4 l2 -4 l2 4 l3 -5 l2 4 l3 -5 l-1 1 z", "#fff", 0.6); shape("M33 12 l2 -3 l2 3 l3 -3 l2 2 z", "#fff", 0.6); }
    else limb([32,7,40,7,47,3], 1.4, INK);
    ctx.restore();
  }
  Object.assign(MB.personajes, { clientes: drawCustomers, pelicano: drawPelican, tiburon: drawShark, furioso });
})();

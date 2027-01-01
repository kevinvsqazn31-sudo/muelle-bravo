"use strict";
// Portada animada. Cada pieza pintada es una malla que se dobla, y el mar se calcula punto a punto con olas,
// reflejo del cielo y espuma. Si el móvil no puede (sin WebGL2), se queda la imagen fija portada.webp.
MB.portada = (() => {
  const P = { lista: false }, R = MB.PORTADA, TAU = Math.PI * 2, { sin, cos, exp, min, max, abs, hypot, atan2, PI } = Math;
  // Medidas: el alto siempre son 1000; x = 0 es el centro. HOR es el horizonte y BORDE donde empieza el muelle
  const HOR = 372, BORDE = 588, FOCO = 900, OJO = 2.4, lejos = y => OJO * FOCO / Math.max(1, y - HOR);
  const lim = (v, a, b) => v < a ? a : v > b ? b : v, suave = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, azar = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const sale = q => 1 - Math.pow(1 - lim(q, 0, 1), 3), golpe = (q, a = 1.7) => { q = lim(q, 0, 1) - 1; return 1 + (a + 1) * q * q * q + a * q * q; };
  let cv, gl, prog = {}, tex = {}, vao, vbo, fbo, mar, W = 0, H = 0, hw = 230, calidad = 2, muestras = [], bajadas = 0, rota = false;

  // ---- Programas
  const VER = `#version 300 es
in vec2 p; in vec2 uv; in vec4 col; in float agua; uniform vec4 cam; out vec2 U; out vec4 C; out vec2 Q; out float A;
void main(){ U=uv; C=col; Q=p; A=agua; gl_Position=vec4((p.x*cam.z+cam.x)/cam.w, 1.-2.*(((p.y-500.)*cam.z+500.+cam.y)/1000.),0.,1.); }`;
  const FIG = `#version 300 es
precision mediump float; in vec2 U; in vec4 C; in highp vec2 Q; in highp float A; uniform sampler2D T; out vec4 o;
void main(){ vec4 t=texture(T,U,-.6)*C; // por debajo de la línea del agua la pieza se moja, se oscurece y desaparece
 float d=A-Q.y; t*=smoothstep(-1.2,.9,d); t.rgb*=mix(.62,1.,smoothstep(1.,9.,d)); o=t; }`;
  const RUIDO = `float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}`;
  const COPIA = `#version 300 es
precision mediump float; uniform sampler2D T; uniform highp vec2 tam; out vec4 o; void main(){ o=texture(T,gl_FragCoord.xy/tam); }`;
  const CIELO = `#version 300 es
precision highp float; in vec2 Q; uniform sampler2D T; uniform float t,ancho,dado; uniform vec2 sol; out vec4 o; ${RUIDO}
void main(){ vec2 q=Q; if(dado>.5) q.y=2.*${HOR}.-q.y; float alto=clamp((${HOR}.-q.y)/${HOR}.,0.,1.2);
 // las nubes altas pasan más deprisa que las del horizonte y su borde se va deshaciendo
 float v=1.-alto*.80; vec2 uv=vec2(.585+q.x/ancho,v); float lej=.25+alto;
 vec2 m=vec2(ru(uv*7.+vec2(t*.05,0))-.5,ru(uv*7.+vec2(9.,t*.045))-.5)+.5*vec2(ru(uv*17.-t*.07)-.5,ru(uv*17.+4.+t*.06)-.5);
 uv+=m*.013*lej; uv.x+=(sin(t*.021)*.028)*lej; uv.y+=sin(t*.017)*.004*alto; vec3 c=texture(T,clamp(uv,.002,.998)).rgb;
 vec2 d=q-sol; float r=length(d); float an=atan(d.y,d.x);
 float ray=pow(max(0.,.5+.5*sin(an*9.+t*.11))*max(0.,.5+.5*sin(an*5.-t*.07)),1.5);
 c=mix(c,vec3(1.,.66,.42),.30*exp(-alto*16.)); vec3 g=vec3(1.,.60,.26)*(.55*exp(-r/30.)+.16*exp(-r/120.)+ray*.13*exp(-r/170.)*smoothstep(14.,60.,r));
 c=1.-(1.-c)*(1.-min(g,vec3(1.))); c=mix(c,vec3(1.,.985,.90),smoothstep(17.5,14.5,r)); o=vec4(c,1.); }`;
  // El mar: olas en capas que se empujan unas a otras, vistas con perspectiva real desde el muelle
  const MAR = `#version 300 es
precision highp float; in vec2 Q; uniform sampler2D T; uniform float t,mitad; uniform vec2 sol; uniform vec4 cam; uniform vec4 pil[3]; uniform vec4 onda[6]; uniform vec4 pez; uniform vec4 casco; out vec4 o; ${RUIDO}
const float F=${FOCO}.,O=${OJO};
float olas(vec2 p,int n){ float a=0.,f=.80,v=1.25,w=1.,s=0.,k=0.; for(int i=0;i<n;i++){ vec2 d=vec2(sin(a),cos(a)); float x=dot(d,p)*f+t*v+a; float e=exp(sin(x)-1.); float g=-e*cos(x); p+=d*g*w*.36; s+=e*w; k+=w; w*=.815; f*=1.215; v*=1.075; a+=1232.4; } return s/k; }
float aros(vec2 p){ float h=0.; for(int i=0;i<6;i++){ vec4 q=onda[i]; if(q.w<=0.) continue; float d=length(p-q.xy),r=q.z*1.35; h+=q.w*sin((d-r)*7.5)*exp(-pow((d-r)*1.9,2.))*exp(-q.z*.75)/(1.+d*.5); } return h; }
float alt(vec2 p,int n){ return olas(p,n)*.62+aros(p); }
void main(){ float dy=max(Q.y-${HOR}.,.35); vec3 rd=normalize(vec3(Q.x/F,-dy/F,1.)); float z=O*F/dy; vec2 p=vec2(Q.x/F*z,z);
 // relieve: el rayo se corrige con la altura de la ola, así las crestas tapan lo que hay detrás
 float cerca=1.-smoothstep(28.,90.,z); if(cerca>0.) for(int i=0;i<3;i++){ float h=(olas(p,6)-.35)*.62*cerca; float zz=(O-h)*F/dy; p=mix(p,vec2(Q.x/F*zz,zz),.75); }
 float e=max(.045,z*z*.00022); int n=z<40.?14:z<110.?10:6; float h0=alt(p,n),hx=alt(p+vec2(e,0),n),hz=alt(p+vec2(0,e),n);
 vec3 N=normalize(vec3(-(hx-h0)/e,1.,-(hz-h0)/e)); N=normalize(mix(N,vec3(0,1,0),.93*min(1.,pow(z*.0105,.55))));
 vec3 r=reflect(rd,N); r.y=abs(r.y)+.004; r.z=max(r.z,.12);
 // reflejo: se busca en la escena pintada del revés (cielo, isla, barco y pilotes)
 vec2 s=vec2(F*r.x/r.z,${HOR}.+min(F*r.y/r.z,330.)); s.x=clamp(s.x,-mitad*.985,mitad*.985); vec2 suv=vec2((s.x*cam.z+cam.x)/cam.w,1.-2.*(((s.y-500.)*cam.z+500.+cam.y)/1000.))*.5+.5; vec3 ref=textureLod(T,suv,1.2).rgb;
 float cs=max(dot(N,-rd),0.),fr=.03+.97*pow(1.-cs,4.2); fr=min(fr,.93)*mix(.80,1.,smoothstep(12.,34.,z));
 vec3 S=normalize(vec3(sol.x/F,(${HOR}.-sol.y)/F+.012,1.)); float haciaSol=pow(max(dot(normalize(vec3(rd.x,0,rd.z)),normalize(vec3(S.x,0,S.z))),0.),90.);
 // cuerpo del agua: turquesa cerca, más azul lejos, y luz que atraviesa la cresta
 float cre=smoothstep(.30,.72,h0/.62); vec3 cuerpo=mix(vec3(.015,.34,.37),vec3(.05,.21,.33),smoothstep(12.,70.,z)); cuerpo+=vec3(.06,.34,.27)*cre*(.45+.8*haciaSol)*(1.-smoothstep(20.,80.,z)); cuerpo+=vec3(.0,.055,.05)*(ru(p*.35+t*.05)-.3);
 // sombra del pez que nada antes de saltar
 if(pez.w>0.){ vec2 d=(p-pez.xy+N.xz*.5)/vec2(pez.z,pez.z*.42); cuerpo*=1.-pez.w*.75*exp(-dot(d,d)*2.2); }
 vec3 c=mix(cuerpo,ref,fr);
 // brillo del sol, roto por las olas pequeñas
 float g=max(dot(r,S),0.); float chispa=ru(p*vec2(9.,5.)+vec2(t*1.3,-t*.9)); c+=vec3(1.,.70,.34)*(pow(g,420.)*2.1*(.35+1.3*chispa)+pow(g,60.)*.09);
 // espuma: crestas, pilotes, casco y salpicaduras
 float gr=ru(p*vec2(5.,3.2)+N.xz*3.+t*.12)*.6+ru(p*vec2(13.,8.)-t*.2)*.4; float esp=smoothstep(.52,.80,h0/.62)*smoothstep(.46,.74,gr)*(1.-smoothstep(16.,70.,z))*.6;
 for(int i=0;i<3;i++){ vec4 q=pil[i]; if(q.z<=0.) continue; vec2 d=p-q.xy; d.y*=.8; float l=length(d)-q.z; float late=.13+.06*sin(t*1.7+q.x*3.); esp+=(1.-smoothstep(0.,late+.24,l+(gr-.5)*.34))*.95; esp+=exp(-pow((l-fract(t*.22+q.x)*1.1)*7.,2.))*(1.-fract(t*.22+q.x))*.42*smoothstep(.35,.7,gr); c*=1.-.38*exp(-max(l,0.)*3.2); }
 if(casco.w>0.){ vec2 d=(p-casco.xy)/vec2(casco.z,casco.z*.36); float l=length(d); esp+=smoothstep(1.32,1.0,l+(gr-.5)*.5)*.55; c*=1.-.35*exp(-max(l-.8,0.)*3.); }
 for(int i=0;i<6;i++){ vec4 q=onda[i]; if(q.w<=0.) continue; float d=length(p-q.xy); esp+=q.w*2.6*exp(-d*d*1.5/(1.+q.z*2.))*exp(-q.z*1.25)*smoothstep(.3,.62,gr); esp+=q.w*1.3*exp(-pow((d-q.z*1.35)*4.5,2.))*exp(-q.z*1.5)*smoothstep(.36,.7,gr); }
 vec3 luzEsp=mix(vec3(.80,.90,.96),vec3(1.,.86,.68),.35+.5*haciaSol); c=mix(c,luzEsp,clamp(esp,0.,.92));
 // bruma en el horizonte y sombra suave junto a la viga del muelle
 vec3 br=textureLod(T,vec2(suv.x,1.-(((${HOR}.+3.)-500.)*cam.z+500.+cam.y)/1000.),3.).rgb; c=mix(c,br,.62*exp(-dy/7.)); c*=1.-.30*smoothstep(${BORDE - 34}.,${BORDE + 4}.,Q.y);
 o=vec4(c,1.); }`;
  function programa(v, f, us) {
    const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    ["p", "uv", "col", "agua"].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (const n of us) u[n] = gl.getUniformLocation(p, n); return { p, u };
  }
  function textura(img) { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x; }
  function montar() {
    prog.fig = programa(VER, FIG, ["cam", "T"]); prog.copia = programa(VER, COPIA, ["cam", "T", "tam"]); prog.cielo = programa(VER, CIELO, ["cam", "T", "t", "ancho", "dado", "sol"]); prog.mar = programa(VER, MAR, ["cam", "T", "t", "mitad", "sol", "pil", "onda", "pez", "casco"]);
    tex.piezas = textura(P.img[0]); tex.cielo = textura(P.img[1]); vao = gl.createVertexArray(); gl.bindVertexArray(vao); vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, datos.byteLength, gl.DYNAMIC_DRAW);
    [[2, 0], [2, 8], [4, 16], [1, 32]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); }); fbo = mar = null; W = H = 0; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
  }

  // ---- Mallas: cada triángulo guarda sitio, trozo de dibujo, color y línea del agua
  const MAXV = 42000, datos = new Float32Array(MAXV * 9); let nv = 0; const NADA = 1e6;
  function ver(x, y, u, v, r, g, b, a, w) { if (nv >= MAXV) return; let i = nv++ * 9; datos[i++] = x; datos[i++] = y; datos[i++] = u; datos[i++] = v; datos[i++] = r; datos[i++] = g; datos[i++] = b; datos[i++] = a; datos[i] = w; }
  function pinta(q = prog.fig) { if (!nv) return; gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, datos.subarray(0, nv * 9)); gl.drawArrays(gl.TRIANGLES, 0, nv); nv = 0; }
  const red = new Float32Array(5000), sal = [0, 0, 1];
  // malla: divide la pieza n en nx por ny y coloca cada punto con f(u, v, salida). salida[2] es la opacidad
  function malla(n, nx, ny, f, o = {}) {
    const [X, Y, w, h] = R[n], [TW, TH] = R.hoja, u0 = o.u0 || 0, v0 = o.v0 || 0, u1 = o.u1 === undefined ? 1 : o.u1, v1 = o.v1 === undefined ? 1 : o.v1, al = o.a === undefined ? 1 : o.a, br = o.brillo || 1, c = o.color || BLANCO, ag = o.agua === undefined ? NADA : o.agua, fa = typeof ag === "function", suma = o.suma ? 0 : 1; let k = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { sal[2] = 1; const u = u0 + (u1 - u0) * i / nx, v = v0 + (v1 - v0) * j / ny; f(u, v, sal); red[k++] = sal[0]; red[k++] = sal[1]; red[k++] = sal[2] * al; }
    const e = (i, j) => { const q = (j * (nx + 1) + i) * 3, a = red[q + 2], x = red[q]; ver(x, red[q + 1], (X + (u0 + (u1 - u0) * i / nx) * w) / TW, (Y + (v0 + (v1 - v0) * j / ny) * h) / TH, c[0] * br * a, c[1] * br * a, c[2] * br * a, a * suma, fa ? ag(x) : ag); };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { e(i, j); e(i + 1, j); e(i, j + 1); e(i + 1, j); e(i + 1, j + 1); e(i, j + 1); }
  }
  const BLANCO = [1, 1, 1];
  // pon: pieza entera, girada, con el punto (fx, fy) en (x, y)
  function pon(n, x, y, w, fx, fy, giro = 0, o = {}) { const h = w * R[n][3] / R[n][2] * (o.alto || 1), c = cos(giro), s = sin(giro), m = o.espejo ? -1 : 1; malla(n, 1, 1, (u, v, q) => { const a = (u - fx) * w * m, b = (v - fy) * h; q[0] = x + a * c - b * s; q[1] = y + a * s + b * c; }, o); }

  // ---- Tiempo de cada cosa. Un ciclo dura 15 s: salta el dorado, el pescador levanta la red, maúlla el gato, salta el pargo
  const CICLO = 15, E = { t: 0, viento: 0, red: 0, vred: 0, est: 0, vest: 0, manoX: 0, vmano: 0, alza: 0, resp: 0, cab: 0, saltoX: 0, gx: 0 }, ONDAS = Array.from({ length: 6 }, () => [0, 0, 0, 0]), gotas = [], hechos = {}; let nOnda = 0;
  const onda = (x, y, f) => { const z = lejos(y), q = ONDAS[nOnda++ % 6]; q[0] = x / FOCO * z; q[1] = z; q[2] = 0; q[3] = f; };
  function gota(x, y, vx, vy, r, suelo, vida = 3, tipo = 0) { if (gotas.length < 240) gotas.push({ x, y, vx, vy, r, suelo, vida, max: vida, tipo }); }
  function salpica(x, y, f, dir) { // corona de gotas: las de fuera salen más tumbadas, las de dentro más altas
    onda(x, y, .075 * f); for (let i = 0; i < 64 * f; i++) { const k = Math.random() * 2 - 1, a = 1 - abs(k) * .55, v = (90 + 175 * Math.random()) * Math.sqrt(f); gota(x + k * 13 * f, y + 1, k * 62 * f + dir * 26, -v * a, .9 + Math.random() * 2.1 * f, y + 2 + abs(k) * 5); }
    for (let i = 0; i < 16; i++) { const k = i / 15 * 2 - 1; gota(x + k * 9 * f, y + 1, k * 34 * f + dir * 14, -(105 + 60 * Math.random()) * (1 - k * k * .6) * Math.sqrt(f), 2.6 * f + Math.random() * 2 * f, y + 2); } // lengüetas de agua
    for (let i = 0; i < 9; i++) gota(x + (Math.random() - .5) * 26 * f, y - 4, (Math.random() - .5) * 34 + dir * 8, -30 - Math.random() * 46, 5 + Math.random() * 8 * f, 1e5, .5 + Math.random() * .4, 1);
  }
  const olaEn = (x, y, t) => { const k = 14 / lejos(y); return (sin(t * 1.25 + x * .045) * .6 + sin(t * 1.9 - x * .083 + 1.3) * .4) * 2.4 * k; };
  // Saltos: arco de un cuerpo en el aire. El cuerpo sigue la curva desde la cabeza hasta la cola
  const SALTOS = [{ en: 1.6, pez: "dorado", x0: 222, x1: 134, y: 476, alto: 128, largo: 92, dura: 1.15, f: 1 }, { en: 11.3, pez: "pargo", x0: 104, x1: 172, y: 446, alto: 60, largo: 42, dura: .8, f: .45 }];
  const arco = (s, q) => [s.x0 + (s.x1 - s.x0) * q, s.y - s.alto * 4 * q * (1 - q)];
  function pasoSaltos(ciclo, dt) {
    for (const s of SALTOS) { const q = (ciclo - s.en) / s.dura, dir = Math.sign(s.x1 - s.x0); if (q >= -.05 && s.q < -.05) { salpica(s.x0, s.y, s.f * .62, dir); } if (q >= .94 && s.q < .94 && s.q > 0) { salpica(s.x1, s.y, s.f, dir); }
      if (q > 0 && q < 1 && Math.random() < dt * 60 * .55) { const [x, y] = arco(s, max(0, q - .16)); gota(x, y + 4, dir * 30 + (Math.random() - .5) * 26, -10 + Math.random() * 30, .6 + Math.random() * 1.2 * s.f, s.y + 2); } s.q = q; }
  }
  function saltan(t, delante) {
    for (const s of SALTOS) { const q = s.q; if (q === undefined || q < -.1 || q > 1.35 || delante !== (s.pez === "dorado")) continue; const vx = s.x1 - s.x0, dir = Math.sign(vx), L = s.largo, alto = L * R[s.pez][3] / R[s.pez][2], tan = k => atan2(-s.alto * 4 * (1 - 2 * k), vx), med = tan(q), N = 18, px = [], py = [], an = [];
      // espinazo: de largo fijo, a medias entre un palo recto y la curva del salto
      { const paso = L / N, vel = k => hypot(vx, s.alto * 4 * (1 - 2 * k)); let k = q; const [cx, cy] = arco(s, q), m = 7; an[m] = med; px[m] = cx; py[m] = cy; const gira = k => med + lim(tan(k) - med, -1.1, 1.1) * .55; for (let i = m - 1; i >= 0; i--) { k += paso / vel(k); an[i] = gira(k); px[i] = px[i + 1] + cos(an[i]) * paso; py[i] = py[i + 1] + sin(an[i]) * paso; } k = q; for (let i = m + 1; i <= N; i++) { k -= paso / vel(k); an[i] = gira(k); px[i] = px[i - 1] - cos(an[i]) * paso; py[i] = py[i - 1] - sin(an[i]) * paso; } }
      const giro = sin(lim(q, 0, 1) * PI) * .55, col = .5 + .5 * giro, bate = 15 + 6 * (1 - q), ag = x => s.y + olaEn(x, s.y, t);
      malla(s.pez, 18, 6, (u, v, o) => { // el cuerpo va por detrás de la cabeza en la misma curva, y la cola bate
        const i = Math.round(u * N), x = px[i], y = py[i], ang = an[i], nx = -sin(ang), ny = cos(ang), ola = sin(t * bate - u * 4.6) * (.02 + .16 * u * u) * L, d = (v - .52) * alto * (1 - giro * .22) * dir;
        o[0] = x + nx * (d + ola); o[1] = y + ny * (d + ola); }, { agua: ag, brillo: .92 + .16 * col, color: [1, .97, .9] });
      // destello del sol sobre las escamas mojadas
      if (q > .25 && q < .7) { const [x, y] = arco(s, q - .05), b = sin((q - .25) / .45 * PI); pon("luz", x + 6, y - alto * .16, L * .5, .5, .5, .4, { alto: .28, suma: 1, a: b * .5, color: [1, .86, .55], agua: ag }); } }
  }

  // ---- Pescador: se dobla por zonas (pecho, cabeza, brazos) sin cortar el dibujo
  let TALLA = 1, PW = 398, PH = 600, PX = -262, PY = 205; // en pantallas bajas es algo más pequeño, para que el título no tape el sombrero
  // En pantallas muy bajas y anchas (tumbado, con las barras del navegador) el menú es más ancho: el pescador se aparta a la izquierda para que se le vea
  const talla = () => { TALLA = 1 - .09 * suave(248, 276, hw); PW = 398 * TALLA; PH = 600 * TALLA; PX = -262 + 14 * (1 - TALLA) / .09; if (hw > 1300) PX -= 290; PY = 805 - PH; };
  function pescador(u, v, o) {
    let x = PX + u * PW, y = PY + v * PH; const pie = 1 - v, a = E.alza, w = E.viento;
    x += E.peso * pie * pie * 1.0; const pecho = exp(-((u - .42) ** 2 / .035 + (v - .33) ** 2 / .018)); x += (u - .42) * 9 * pecho * E.resp; y -= (2.6 * E.resp + a * 3.2) * suave(.62, .3, v);
    // cabeza y sombrero: giran en el cuello; el ala del sombrero va un poco tarde
    const cab = suave(.215, .165, v) * suave(.68, .61, u); if (cab > 0) { const cx = PX + .41 * PW, cy = PY + .2 * PH, ala = v < .19 ? (abs(u - .385) / .2) ** 2 : 0, g = E.cab * cab + 0, c = cos(g) - 1, s = sin(g), X = x - cx, Y = y - cy; x += X * c - Y * s; y += X * s + Y * c; y += ala * cab * (sin(E.t * 2.3 + u * 5) * .8 + w * sin(E.t * 5.1 + u * 9) * 1.5) + E.asiente * cab; }
    // brazo derecho del dibujo: gira en el hombro y dobla en el codo
    const br = suave(.6, .8, u) * suave(.46, .36, v); if (br > 0) { y -= a * 21 * br; x += a * 4 * br + sin(E.t * 1.5 + .8) * 1.2 * br; }
    // puño de delante y antebrazo izquierdo
    const pu = exp(-((u - .43) ** 2 / .018 + (v - .305) ** 2 / .0042)); y -= a * 15 * pu; x += sin(E.t * 1.5 + .3) * 1.1 * pu;
    // tela: arrugas que se mueven con el viento en mangas y pantalón
    const tela = suave(.27, .33, u) < 1 && v > .2 && v < .42 ? suave(.33, .15, u) : 0; x += tela * sin(E.t * 4.2 + v * 34) * (.35 + w * 1.1); const pan = suave(.5, .6, v) * suave(.78, .7, v); x += pan * sin(E.t * 3.6 + v * 26 + u * 5) * (.2 + w * .9);
    o[0] = x; o[1] = y;
  }
  const OJOS = [{ x: 531, l: 23, a: 191, s: 201.5, e: 217, b: 219.5 }, { x: 614, l: 20, a: 180, s: 190.5, e: 200, b: 205 }]; // en puntos del dibujo grande (1360 x 2048)
  function parpado(k) { if (k <= .02) return; for (const j of OJOS) malla("pescador", 10, 3, (u, v, o) => { const d = lim((u * 1360 - j.x) / j.l, -1, 1), arr = j.s + (j.e - j.s) * d * d, f = (v * 2048 - j.a) / (j.s - j.a), fin = arr + (j.b - arr) * k * (1 - d * d * .8); pescador(u, (j.a + (fin - j.a) * f) / 2048, o); o[2] = abs(d) > .99 ? 0 : 1; }, { u0: (j.x - j.l) / 1360, u1: (j.x + j.l) / 1360, v0: j.a / 2048, v1: j.s / 2048 }); }
  const mano = (u, v) => { pescador(u, v, sal); return [sal[0], sal[1]]; };

  // ---- La red cuelga de las dos manos: péndulo con peso, y los peces se remueven dentro
  const RI = [.052, .224], RD = [.876, .052]; let ML = [0, 0], MR = [0, 0];
  function laRed(t) {
    const dx = (RD[0] - RI[0]), g = E.red, est = E.est, vivo = .35 + abs(E.vest) * .05 + E.alza * .8;
    malla("red", 16, 18, (u, v, o) => { const s = (u - RI[0]) / dx, linea = RI[1] + (RD[1] - RI[1]) * s, d = max(0, v - linea), x0 = ML[0] + (MR[0] - ML[0]) * s, y0 = ML[1] + (MR[1] - ML[1]) * s, largo = 235 * TALLA * (1 + est * .06 * d), cae = d * largo, sube = min(0, v - linea) * 235 * TALLA, dob = g * (.35 + .9 * d);
      const bu = suave(.35, .6, v) * suave(.98, .8, v), alet = bu * (sin(t * 7.3 + u * 17 + v * 6) * .7 + sin(t * 11.7 + u * 9 - v * 21) * .5) * vivo * Math.pow(max(0, sin(t * .9 + u * 6.3)), 3) * 2.6; const an = 1 - est * .035 * bu;
      o[0] = x0 + (s - .5) * (an - 1) * 160 + sin(dob) * cae + alet * .5; o[1] = y0 + cos(dob) * cae + sube + alet; });
  }
  function puno(u0, u1, v0, v1) { const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; malla("pescador", 8, 8, (u, v, o) => { pescador(u, v, o); const d = max(abs(u - cu) / (u1 - cu), abs(v - cv) / (v1 - cv)); o[2] = 1 - suave(.8, 1, d); }, { u0, u1, v0, v1 }); }

  // ---- Gato: respira, sigue al pez con la cabeza, maúlla, levanta la pata y mueve la cola
  const GX = 0, G = { pose: "gato1", antes: "gato1", k: 1 };
  function gato(t, ciclo, x, y) {
    const w = 53, h = w * R.gato1[3] / R.gato1[2], par = parpadeo(t + 40, 3.7), q = (ciclo - 1.75) / 1.15, pose = q > 0 && q < 1 ? "gato4" : ciclo > 8.6 && ciclo < 9.5 ? "gato3" : par > .4 && (q < -.2 || q > 1.2) ? "gato2" : "gato1"; if (pose !== G.pose) { G.antes = G.pose; G.pose = pose; G.k = 0; } G.k = min(1, G.k + E.dt * (pose === "gato2" || G.antes === "gato2" ? 30 : 15));
    const mira = E.gx, sube = pose === "gato4" ? sin(lim(q, 0, 1) * PI) * 5 : 0, zarpa = pose === "gato4" ? sin(q * PI * 3) : 0, maul = pose === "gato3" ? sin((ciclo - 8.6) / .9 * PI) : 0;
    cola(t, x + 20, y - 6);
    const dib = (n, a) => { const an = w * R[n][2] / R.gato1[2]; malla(n, 8, 14, (u, v, o) => { const cab = suave(.52, .3, v), pie = 1 - v; let X = x + w / 2 - an + u * an, Y = y - h + v * h; X += (u - .5) * E.resp * 1.1 * exp(-((v - .68) ** 2) / .03); Y -= (E.respG * .9 + sube) * pie; const cx = x + 2, cy = y - h * .58, g = (mira + maul * -.05) * cab, c = cos(g) - 1, s = sin(g), dx = X - cx, dy = Y - cy; X += dx * c - dy * s; Y += dx * s + dy * c; if (v < .14) { X += sin(t * 9) * .9 * E.oreja * (1 - v / .14); } if (n === "gato4" && u < .34) Y += zarpa * 5 * suave(.34, .1, u) * suave(.5, .2, v); o[0] = X; o[1] = Y; }, { a }); };
    if (G.k < 1) { dib(G.antes, 1); dib(G.pose, G.k); } else dib(G.pose, 1);
  }
  function cola(t, x, y) { // una cadena de giros: la punta llega tarde
    const L = 66, an = 10.5, N = 16, px = [x], py = [y], ag = []; for (let i = 0; i < N; i++) { const s = i / N, a = 1.18 + sin(t * 1.35) * .1 - s * (2.35 + sin(t * .8) * .35) + sin(t * 1.9 - s * 3.6) * (.12 + s * .62); ag.push(a); px.push(px[i] + cos(a) * L / N); py.push(py[i] + sin(a) * L / N); } ag.push(ag[N - 1]);
    malla("cola", N, 3, (u, v, o) => { const i = Math.round(u * N), a = i ? (ag[i] + ag[i - 1]) / 2 : ag[0], d = (v - .5) * an * (.86 + .14 * u); o[0] = px[i] - sin(a) * d; o[1] = py[i] + cos(a) * d; });
  }
  const parpadeo = (t, cada) => { const n = Math.floor(t / cada), q = t - n * cada - azar(n) * (cada - .5), f = q > 0 && q < .2 ? sin(q / .2 * PI) : 0, r = azar(n + 9) > .72 && q > .26 && q < .44 ? sin((q - .26) / .18 * PI) : 0; return Math.pow(max(f, r), .6); };

  // ---- Cosas del fondo
  const GAV = [{ y: 262, w: 46, v: 17, f: 0, s: 1 }, { y: 312, w: 25, v: 11, f: 210, s: 1.25 }, { y: 291, w: 19, v: 10, f: 246, s: 1.4 }];
  function gaviotas(t) { for (const g of GAV) { const ancho = 2 * hw + 190, x = hw + 95 - (t * g.v + g.f) % ancho, pl = sin(t * .45 * g.s + g.f), planea = suave(.1, .55, pl), y = g.y + sin(t * .6 + g.f) * 9 - (1 - planea) * 4, a = sin(t * 7.6 * g.s) * (1 - planea) + .06 * planea, sube = a * g.w * .05, giro = sin(t * .6 + g.f + 1) * .1; const n = a > .3 ? "gaviota1" : a < -.32 ? "gaviota3" : "gaviota2", rel = R[n][2] / R.gaviota2[2], fx = { gaviota1: .3, gaviota2: .37, gaviota3: .5 }[n], fy = { gaviota1: .82, gaviota2: .7, gaviota3: .24 }[n]; pon(n, x, y + sube, g.w * rel, fx, fy, giro, { color: g.w < 30 ? [.86, .82, .86] : BLANCO }); } }
  function barco(t, espejo) { const x = E.bx, yw = 424, w = 88, b = olaEn(x, yw, t) * 1.8, g = sin(t * .95 + 1) * .035 + sin(t * 1.63) * .016, l = X => yw + olaEn(X, yw, t) * .7; if (!espejo) pon("barco", x, yw + b + 5.5, w, .5, .93, g, { agua: l, color: [.96, .9, .86] }); else pon("barco", x, yw - b - 4, w, .5, .93, -g, { alto: -1, color: [.72, .66, .66] }); }
  const PIL = [[104, 512, 19, 60], [-1, 474, 14, 42], [1, 0, 0, 0]];
  const pilX = i => i === 1 ? hw - 9 : PIL[i][0];
  function pilotes(t, espejo) { for (let i = 0; i < 2; i++) { const [, y, w, h] = PIL[i], x = pilX(i); if (!w) continue; const k = h * 1.35 / (w * R.pilote[3] / R.pilote[2]); if (!espejo) pon("pilote", x, y + h * .35, w, .5, 1, 0, { alto: k, agua: X => y + ((X - x) / w) ** 2 * -3 + 1.5 + olaEn(X, y, t) * .55 }); else pon("pilote", x, y - h * .35, w, .5, 1, 0, { alto: -k, color: [.62, .6, .62] }); } }
  function montes(espejo) { const f = (x, w, m, a, c) => pon("monte", x, HOR + 1.2, w, .5, 1, 0, { espejo: m, a, color: c, alto: espejo ? -1 : 1 }); f(hw + 6, 118, true, 1, [.74, .66, .74]); f(-hw + 62, 210, false, 1, [.95, .9, .88]); }
  function palmas(t) { const w = E.viento; for (const [x, y, an, m, f, g0] of [[-hw - 26, 40, 232, 1, 0, .1], [-hw - 34, -14, 214, 1, 1.7, -.28], [hw + 26, 26, 236, -1, .9, .06], [hw + 30, -24, 206, -1, 2.6, -.3]]) { const al = an * R.palma[3] / R.palma[2], g = g0 + sin(t * .9 + f) * .035 + w * .07 * m;
    malla("palma", 14, 8, (u, v, o) => { const e = u * u, a = g * (.4 + .6 * u) + e * (sin(t * 1.5 + f - u * 2) * .06 + w * sin(t * 3.4 + f - u * 3) * .07), X = u * an, Y = (v - .06) * al + sin(t * 6.2 + u * 15 + v * 9 + f) * (.5 + w * 2) * v * u * 1.8; o[0] = x + (X * cos(a) - Y * sin(a)) * m; o[1] = y + X * sin(a) + Y * cos(a); }, { brillo: .96 }); } }
  // El muelle: las tablas de abajo se alargan para llegar siempre al borde de la pantalla
  const BV = .383; // En pantallas anchas, las cajas y el barril conservan su forma y solo se alargan las tablas del medio
  const muX = u => { const T = 2 * hw + 16, N = 780; if (T <= N) return (u - .5) * T; const a = .3 * N, b = .25 * N; return u < .3 ? -T / 2 + u * N : u > .75 ? T / 2 - (1 - u) * N : -T / 2 + a + (u - .3) / .45 * (T - a - b); }, muE = () => (2 * hw + 16);
  const muY = v => { const e = min(muE(), 500), y = BORDE + (v - BV) * e; return v < .55 ? y : y + (1030 - (BORDE + (1 - BV) * e)) * Math.pow((v - .55) / .45, 1.4); };
  function muelle() { malla("muelle", hw > 382 ? 20 : 1, 24, (u, v, o) => { o[0] = muX(u); o[1] = muY(v); }); }
  function farol(t) { const x = muX(.07), y = muY(.017), h = 74, w = h * R.farol[2] / R.farol[3], f = .82 + .1 * sin(t * 9.1) * sin(t * 5.3 + 1) + .08 * sin(t * 17.3); pon("farol", x, y + 3, w, .5, 1); const l = (r, a, c) => pon("luz", x, y - h * .33, r, .5, .5, 0, { suma: 1, a, color: c }); l(150 * (.96 + f * .05), .34 * f, [1, .56, .2]); l(46, .6 * f, [1, .74, .36]); pon("luz", x + sin(t * 7) * .5, y - h * .35, 7, .5, .6, sin(t * 6) * .12, { alto: 2.1 + sin(t * 13) * .25, suma: 1, a: .95, color: [1, .9, .6] }); }
  // sombras de contacto y charcos que brillan sobre las tablas
  function sombras(t) { const s = (x, y, w, al, a) => pon("luz", x, y, w, .5, .5, 0, { alto: al, a, color: NEGRO }); s(PX + .24 * PW, PY + PH * .985, 120, .25, .6); s(PX + .56 * PW, PY + PH * .965, 140, .25, .6); s(E.gatoX, E.gatoY - 1, 64, .2, .55); const b = .5 + .5 * sin(t * 1.3); pon("luz", muX(.68), muY(.5), 120, .5, .5, 0, { alto: .22, suma: 1, a: .10 + .07 * b, color: [1, .6, .2] }); }
  const NEGRO = [.03, .02, .03];

  // ---- Gotas: caen con gravedad, se estiran con la velocidad y al tocar el agua dejan un aro
  function pasoGotas(dt) {
    for (let i = gotas.length - 1; i >= 0; i--) { const g = gotas[i]; g.vida -= dt; if (g.tipo) { g.vx *= 1 - dt * 1.6; g.vy += 46 * dt; g.r += dt * 16; } else g.vy += 520 * dt; g.x += (g.vx + E.viento * (g.tipo ? 14 : 2)) * dt; g.y += g.vy * dt; if (g.vida <= 0 || (g.vy > 0 && g.y > g.suelo)) { gotas[i] = gotas[gotas.length - 1]; gotas.pop(); } }
  }
  const ESPUMA = [1, .97, .92];
  function lasGotas() { for (const g of gotas) { if (g.tipo) { const k = g.vida / g.max; pon("luz", g.x, g.y, g.r * 2, .5, .5, 0, { a: .34 * sin(k * PI) , color: [.95, .93, .92] }); } else { const v = hypot(g.vx, g.vy), l = 1 + min(2.2, v / 150); const gi = atan2(g.vy, g.vx) - PI / 2; pon("luz", g.x, g.y, g.r * 3, .5, .5, gi, { alto: l * 1.5, a: .85, color: ESPUMA }); pon("gota", g.x, g.y, g.r * 2, .5, .5, gi, { alto: l }); } } }
  const NACE = [[.18, .9], [.33, .965], [.47, .985], [.6, .955], [.76, .87]], cuelga = NACE.map((_, i) => i * .37);
  function goteo(dt) { // la gota crece en la cuerda, se suelta y cae
    const dx = RD[0] - RI[0]; NACE.forEach(([u, v], i) => { cuelga[i] += dt * (.55 + E.alza * 3 + abs(E.vest) * .12) * (.8 + .4 * azar(i)); const s = (u - RI[0]) / dx, linea = RI[1] + (RD[1] - RI[1]) * s, d = v - linea, a = E.red * (.35 + .9 * d), x = ML[0] + (MR[0] - ML[0]) * s + sin(a) * d * 235 * TALLA, y = ML[1] + (MR[1] - ML[1]) * s + cos(a) * d * 235 * TALLA; if (cuelga[i] >= 1) { cuelga[i] = -.15 - Math.random() * .5; gota(x, y + 3, E.vred * 40, 6, 1.5 + Math.random() * .7, 900); } else if (cuelga[i] > 0) pon("gota", x, y + cuelga[i] * 2.5, 1.2 + cuelga[i] * 2.1, .5, .1, 0, { alto: 1 + cuelga[i] * .7 }); });
  }
  // motas de luz y bruma del mar
  function motas(t) { for (let i = 0; i < 16; i++) { const a = azar(i), b = azar(i + 50), x = ((a * 2 * hw + t * (3 + b * 5)) % (2 * hw)) - hw, y = 330 + b * 280 + sin(t * .7 + i) * 12, k = sin(t * (.6 + a) + i * 2.1); if (k > 0) pon("luz", x, y, 3 + b * 4, .5, .5, 0, { suma: 1, a: k * .4, color: [1, .8, .45] }); } }

  // ---- Un paso de tiempo: viento, muelles (resortes) y acciones
  function paso(t, dt) {
    E.t = t; E.dt = dt; const ciclo = t % CICLO; E.viento = max(0, sin(t * .37) * .5 + sin(t * .83 + 2) * .3 + .25); E.resp = sin(t * 1.55); E.respG = sin(t * 2.3); E.peso = sin(t * .62) * 2.6 + sin(t * 1.55 + .5) * .5; E.oreja = azar(Math.floor(t / 1.7)) > .6 && t % 1.7 < .45 ? 1 : 0;
    // levanta la red: baja un poco, sube con fuerza, la agita dos veces y la deja
    const a = ciclo - 5.6; E.alza = a < 0 || a > 3 ? 0 : a < .32 ? -.38 * sin(a / .32 * PI / 2) : a < .8 ? -.38 + 1.38 * golpe((a - .32) / .48) : a < 2 ? 1 + sin((a - .8) * 10.5) * .2 * (1 - (a - .8) / 1.2) : 1 - suave(2, 3, a);
    pasoSaltos(ciclo, dt); const sal1 = SALTOS[0].q > -.15 && SALTOS[0].q < 1.3, mx = sal1 ? 1 : 0; E.saltoX += (mx - E.saltoX) * (1 - exp(-dt * 7)); const gm = sal1 ? -.02 - .3 * lim(SALTOS[0].q, 0, 1) + .2 : sin(t * .5) * .05 + E.red * .25; E.gx += (gm - E.gx) * (1 - exp(-dt * 9));
    E.cab = sin(t * .78 + 1) * .022 + E.saltoX * .062 + E.alza * -.045; E.asiente = max(0, sin(t * 1.55)) * -.6 + E.alza * -2.4;
    ML = mano(.468, .322); MR = mano(.832, .226); const mxm = (ML[0] + MR[0]) / 2, vm = dt > 0 ? (mxm - (E.manoX || mxm)) / dt : 0, ac = dt > 0 ? lim((vm - E.vmano) / dt, -400, 400) : 0; E.manoX = mxm; E.vmano = vm;
    const sub = 3, h = min(dt, .05) / sub; for (let i = 0; i < sub; i++) { E.vred += (-11.5 * E.red - .55 * E.vred - ac * .006 + E.viento * .28 + sin(t * 1.9) * .16 + E.alza * sin(t * 6) * .9) * h; E.red += E.vred * h; const obj = E.alza * .55; E.vest += (-95 * (E.est - obj) - 5.2 * E.vest) * h; E.est += E.vest * h; }
    for (const q of ONDAS) q[2] += dt; pasoGotas(dt); if (E.toque) { E.toque -= dt; } E.bx = 132 + sin(t * .06) * 16; E.gatoX = muX(.872); E.gatoY = muY(.236) + 3;
  }

  // ---- Pintar un cuadro
  const CAM = [0, 0, 1, 230], uOnda = new Float32Array(24), uPil = new Float32Array(12);
  function cam(q) { gl.useProgram(q.p); gl.uniform4f(q.u.cam, CAM[0], CAM[1], CAM[2], CAM[3]); }
  const cuadrado = (y0, y1) => { const m = hw + 30; for (const [x, y] of [[-m, y0], [m, y0], [-m, y1], [m, y0], [m, y1], [-m, y1]]) ver(x, y, 0, 0, 1, 1, 1, 1, NADA); };
  function elCielo(t, dado, y0, y1) { cam(prog.cielo); const u = prog.cielo.u; gl.bindTexture(gl.TEXTURE_2D, tex.cielo); gl.uniform1f(u.t, t); gl.uniform1f(u.dado, dado); gl.uniform1f(u.ancho, max(620, hw * 2.4)); gl.uniform2f(u.sol, SOL(), HOR - 21); cuadrado(y0, y1); pinta(); }
  const SOL = () => min(166, hw - 64), figuras = () => { cam(prog.fig); gl.bindTexture(gl.TEXTURE_2D, tex.piezas); };
  // hojas aparte donde se pinta el reflejo y el mar (el mar a menos resolución: es lo que más cuesta y no se nota)
  function hoja(q, w, h, niveles) {
    if (q && q.w === w && q.h === h) return q; if (q) { gl.deleteTexture(q.x); gl.deleteFramebuffer(q.f); }
    const x = gl.createTexture(), G = gl.TEXTURE_2D; gl.bindTexture(G, x); gl.texStorage2D(G, niveles, gl.RGBA8, w, h); gl.texParameteri(G, gl.TEXTURE_MIN_FILTER, niveles > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(G, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(G, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, G, x, 0); return { x, f, w, h };
  }
  function dibuja(t) {
    const FW = W >> 1, FH = H >> 1, MW = Math.round(W * .62), MH = Math.round(H * .62); fbo = hoja(fbo, FW, FH, 5); mar = hoja(mar, MW, MH, 1);
    gl.bindVertexArray(vao);
    // 1. la escena del revés, para el reflejo
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.f); gl.viewport(0, 0, FW, FH); elCielo(t, 1, HOR - 6, 1010); figuras(); montes(true); barco(t, true); pilotes(t, true); pinta(); gl.bindTexture(gl.TEXTURE_2D, fbo.x); gl.generateMipmap(gl.TEXTURE_2D);
    // 2. el mar en su hoja
    gl.bindFramebuffer(gl.FRAMEBUFFER, mar.f); gl.viewport(0, 0, MW, MH);
    cam(prog.mar); const u = prog.mar.u; gl.bindTexture(gl.TEXTURE_2D, fbo.x); gl.uniform1f(u.t, t); gl.uniform1f(u.mitad, hw); gl.uniform2f(u.sol, SOL(), HOR - 21); ONDAS.forEach((q, i) => uOnda.set(q[2] < 6 ? q : CERO, i * 4)); gl.uniform4fv(u.onda, uOnda);
    for (let i = 0; i < 3; i++) { const [, y, w] = PIL[i], z = lejos(y || 999); uPil[i * 4] = pilX(i) / FOCO * z; uPil[i * 4 + 1] = z; uPil[i * 4 + 2] = w ? w / 2 / FOCO * z : 0; } gl.uniform4fv(u.pil, uPil); { const z = lejos(425); gl.uniform4f(u.casco, E.bx / FOCO * z, z, 40 / FOCO * z, 1); }
    { const s = SALTOS[0], q = (t % CICLO - s.en + 1.5) / 1.5, z = lejos(s.y - 2); gl.uniform4f(u.pez, (s.x0 + 34 * (1 - lim(q, 0, 1))) / FOCO * z, z + (1 - lim(q, 0, 1)) * 2.4, .85, q > 0 && q < 1.04 ? sin(min(1, q * 1.4) * PI / 2) * .9 : 0); }
    cuadrado(HOR - 6, BORDE + 16); pinta();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); elCielo(t, 0, -30, HOR + 2); figuras(); montes(false); gaviotas(t); pinta(); cam(prog.copia); gl.bindTexture(gl.TEXTURE_2D, mar.x); gl.uniform2f(prog.copia.u.tam, W, H); cuadrado(HOR, BORDE + 8); pinta();
    // 3. lo que está en el agua y lo que está en el muelle, de lejos a cerca
    figuras(); barco(t, false); saltan(t, false); pilotes(t, false); saltan(t, true); lasGotas(); muelle(); farol(t); sombras(t); gato(t, t % CICLO, E.gatoX, E.gatoY); malla("pescador", 26, 40, pescador); parpado(E.ojo); laRed(t); puno(.4, .535, .245, .338); puno(.765, .89, .15, .238); goteo(E.dt); motas(t); palmas(t); pinta();
  }
  const CERO = [0, 0, 0, 0];
  // Ajusta el tamaño y, si el móvil va justo, baja la resolución poco a poco
  function tamano() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false; const d = min(devicePixelRatio || 1, calidad), a = Math.round(w * d), b = Math.round(h * d); if (a !== W || b !== H) { cv.width = W = a; cv.height = H = b; hw = 500 * w / h; talla(); } return true; }
  // (si bajar no ayuda, por ejemplo con el ahorro de batería a 30 cuadros, vuelve a la buena y no insiste)
  let previa = null; function mide(real) { if (real > .2 || document.hidden) return; muestras.push(real); if (muestras.length < 100) return; const m = muestras.slice(20).sort((a, b) => a - b)[40]; muestras = []; if (previa && m > previa.m * .9) { calidad = previa.c; previa = null; bajadas = 9; return; } if (m > .0215 && calidad > 1 && bajadas < 4) { previa = { m, c: calidad }; calidad = max(1, min(calidad, devicePixelRatio || 1) - (m > .034 ? .6 : .4)); bajadas++; } else previa = null; }
  let antes = 0, reloj = 0, quieto = "", entra = 0;
  P.nitida = () => { calidad = 2; bajadas = 9; }; // para las pruebas
  P.pinta = suaveMov => { // devuelve false si no se puede: entonces se ve la imagen fija
    if (!P.lista || rota) return false; const ahora = performance.now() / 1000, real = antes ? ahora - antes : 0; antes = ahora; if (cv.hidden) { cv.hidden = false; muestras = []; } if (!tamano()) return true;
    if (suaveMov) { const k = `${W}x${H}`; if (quieto === k) return true; quieto = k; CAM[0] = CAM[1] = 0; CAM[2] = 1; CAM[3] = hw; E.ojo = 0; for (let i = 0; i < 40; i++) paso(4 + i / 60, 1 / 60); dibuja(4.6); return true; } quieto = "";
    mide(real); const dt = min(.05, real); reloj += dt; entra = min(1, entra + dt / 1.8); const e = 1 - sale(entra); CAM[0] = sin(reloj * .23) * 2.4; CAM[1] = sin(reloj * .31 + 1) * 1.6 + e * 14; CAM[2] = 1.018 + sin(reloj * .19) * .006 + e * .10; CAM[3] = hw; E.ojo = parpadeo(reloj, 4.3); paso(reloj, dt); dibuja(reloj); return true;
  };
  P.esconde = () => { if (cv && !cv.hidden) { cv.hidden = true; antes = 0; quieto = ""; } };
  P.foto = (t, antesDe = 1.5) => { if (!tamano()) return; entra = 1; CAM[0] = CAM[1] = 0; CAM[2] = 1.018; CAM[3] = hw; if (t - reloj < 0 || t - reloj > .6) reloj = max(0, t - antesDe); while (reloj < t) { reloj += 1 / 60; E.ojo = parpadeo(reloj, 4.3); paso(reloj, 1 / 60); } dibuja(reloj); }; // para las pruebas: pinta un momento exacto
  P.estado = () => ({ calidad, W, H, gotas: gotas.length, rota, reloj });
  // Tocar el agua deja un aro y unas gotas
  P.toca = (px, py) => { if (!cv || cv.hidden) return; const y = (py / cv.clientHeight * 1000 - 500 - CAM[1]) / CAM[2] + 500, x = ((px / cv.clientWidth * 2 - 1) * hw - CAM[0]) / CAM[2]; if (y > HOR + 12 && y < BORDE - 4) { onda(x, y, .035); for (let i = 0; i < 9; i++) gota(x, y, (Math.random() - .5) * 60, -40 - Math.random() * 70, .7 + Math.random(), y + 2); } };
  P.empieza = lienzo => {
    cv = lienzo; const im = n => new Promise((si, no) => { const i = new Image(); i.onload = () => { if (MB.arte.avanza) MB.arte.avanza(n === "portada_piezas" ? 18 : 2); si(i); }; i.onerror = no; i.src = `arte/${n}.webp`; });
    return Promise.all([im("portada_piezas"), im("portada_cielo")]).then(q => { P.img = q; gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" }); if (!gl) return; montar(); P.lista = true; cv.addEventListener("webglcontextlost", e => { e.preventDefault(); rota = true; cv.hidden = true; }); cv.addEventListener("webglcontextrestored", () => { try { montar(); rota = false; quieto = ""; } catch (e) { P.lista = false; } }); }).catch(e => { P.lista = false; P.fallo = String(e && e.message || e); });
  };
  return P;
})();

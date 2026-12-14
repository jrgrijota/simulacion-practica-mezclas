/*
 * ==============================================================
 *  Balanza de precisión de 0,01 g ★ la mejor balanza
 *  Biblioteca de materiales de laboratorio de SimulaCiencia
 * ==============================================================
 *  Origen: práctica «Preparar una disolución» v2 (repo simulacion-practica-disolucion, PR #1 en borrador, rama claude/project-thread-4l3aic, commit 8556b69 «Material más realista», js/practica.js)
 *  Llamada: LAB.balanzaDisolucion(svgOGrupo, opciones)
 *
 *  Balanza de laboratorio de carcasa blanca con más volumen que la de Densidad
 *  (reflejos laterales, panel con brillo, zócalo), pantalla LCD de 6 dígitos con dos
 *  decimales, teclas ON y TARA, nivel de burbuja y plato de acero. 340 × 133 px.
 *  (x, y): centro de la base. El plato queda en y − 133 (pon ahí el vidrio de reloj).
 *  Opciones: lectura (g; 0), encendida (true), tarada (false: si es true escribe
 *  «TARA»), escala, textos.
 *
 *  Escala del banco: 2 px = 1 mm (vista frontal ortográfica, luz desde
 *  arriba a la izquierda). «escala» multiplica todo el dibujo.
 *  El dibujo es una copia literal del código de la práctica: no se ha
 *  retocado. Solo cambia el envoltorio (opciones en vez del estado de
 *  la práctica). Cada llamada crea sus propios degradados con un
 *  prefijo único, así que se pueden dibujar varios en el mismo SVG.
 *  Devuelve el <g> creado (se puede mover con transform o borrar).
 * ==============================================================
 */
(function () {
  'use strict';
  var LAB = window.LAB = window.LAB || {};
  LAB._n = LAB._n || 0;
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  var P = '', RAIZ = null, DEFS = null, MAPA = {};
  // el(): como en las prácticas, pero pone el prefijo de esta llamada a los id y a los url(#…)
  function el(t, a, p) {
    var e = document.createElementNS(NS, t);
    for (var k in a) {
      var v = a[k];
      if (typeof v === 'string' && v.indexOf('url(#') >= 0) v = v.replace(/url\(#/g, 'url(#' + P);
      if (k === 'id') v = P + v;
      e.setAttribute(k, v);
    }
    if (p) p.appendChild(e);
    return e;
  }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; }
  function vaciar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function $(s) { return RAIZ.querySelector(s.charAt(0) === '#' ? '#' + P + s.slice(1) : s); }
  function html(s) {
    var tmp = document.createElementNS(NS, 'svg'); tmp.innerHTML = s;
    tmp.querySelectorAll('[id]').forEach(function (n) { n.setAttribute('id', P + n.getAttribute('id')); });
    tmp.querySelectorAll('*').forEach(function (n) { ['fill', 'stroke', 'filter', 'clip-path'].forEach(function (at) { var v = n.getAttribute(at); if (v && v.indexOf('url(#') >= 0) n.setAttribute(at, v.replace(/url\(#/g, 'url(#' + P)); }); });
    while (tmp.firstChild) DEFS.appendChild(tmp.firstChild);
  }
  // «defs» y «dyn» de las prácticas apuntan a los <defs> de esta llamada
  var defs = { set innerHTML(s) { html(s); }, querySelector: function (s) { return $(s); }, appendChild: function (n) { return DEFS.appendChild(n); } };
  var dyn = defs;
  function fuera() { return document.createElementNS(NS, 'g'); }   // capa que no se ve (partes que no son de este material)
  var i18n = {
    lang: 'es',
    t: function (s, p) { s = MAPA[s] != null ? MAPA[s] : s; return p ? s.replace(/\{(\w+)\}/g, function (_, k) { return p[k]; }) : s; },
    num: function (n, d) { return n.toFixed(d).replace('.', ','); }
  };
  var _t = function (s, p) { return i18n.t(s, p); };
  function abrir(padre, o, ox, oy) {
    P = 'lab' + (++LAB._n) + '-'; MAPA = (o && o.textos) || {};
    var s = o.escala || 1, x = o.x || 0, y = o.y || 0;
    RAIZ = el('g', { 'class': 'material-lab', transform: 'translate(' + x + ' ' + y + ') scale(' + s + ') translate(' + (-ox) + ' ' + (-oy) + ')' }, padre);
    DEFS = el('defs', {}, RAIZ);
    return RAIZ;
  }
  function recortar(g, w, h) { var cp = el('clipPath', { id: 'cRecorte' }, DEFS); el('rect', { x: 0, y: 0, width: w, height: h }, cp); return el('g', { 'clip-path': 'url(#cRecorte)' }, g); }
  function quitarFoco(g) { g.querySelectorAll('.foco').forEach(function (n) { n.remove(); }); g.querySelectorAll('[tabindex]').forEach(function (n) { n.removeAttribute('tabindex'); n.removeAttribute('role'); }); }


  // ---------- Constantes y datos de la práctica ----------
  var W = 946, H = 692, APOYO = 552, CANTO = APOYO + 12, K = 2;
  var FR = 98, BX0 = 196, BW = 340, BCX = BX0 + BW / 2, BTOP = APOYO - 112, PX = 612, VX = 752, LX = 878;
  var VR = 50, VH = 140, VTOP = APOYO - VH;
  var ZOOM = 5, DIST_OJO = 500;            // el ojo está a 25 cm del matraz
  var RISE = 3, LAM = 6;                   // menisco: subida de 1,5 mm en la pared
  var ESC = { x: 741, y: 84, w: 164, h: 12 }, EMBX = 823, EMBY = 152, TAPX = 808, PIPX = 690;   // repisa de embudos y sitios de reposo
  var JM = APOYO - 176, YSOL = APOYO - 82;  // boca del frasco y nivel de los cristales dentro
  var GOTA = 0.05, PELICULA = 1.2;         // mL por gota; mL que quedan mojando el vaso al verter
  var MATRACES = {                         // medidas reales en px (2 px/mm)
    50: { h: 280, rb: 50, hb: 134, rin: 11, rout: 14, tol: 0.06 },
    100: { h: 340, rb: 62, hb: 166, rin: 13, rout: 16, tol: 0.10 },
    250: { h: 440, rb: 80, hb: 214, rin: 15, rout: 18, tol: 0.15 }
  };

  function coma(v, d) { return v.toFixed(d).replace('.', ',').replace('-', '−'); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function alfa(c) { return clamp(.08 + c * 15, 0, .86); }
  // Geometría del matraz: forma del boceto y tabla volumen → altura (integrando r² del bulbo)
  function geometria(V) {
    var m = MATRACES[V], g = { V: V, rin: m.rin, rout: m.rout, rb: m.rb, hb: m.hb, tol: m.tol };
    g.yTop = APOYO - m.h; g.yc = APOYO - m.hb; g.yAforo = Math.round(g.yc - 0.46 * (g.yc - g.yTop));
    var rmm = m.rin / K; g.ppm = K * 1000 / (Math.PI * rmm * rmm);      // px de cuello por mL
    g.cuello = (g.yc - g.yAforo) / g.ppm;                                  // mL de cuello bajo el aforo
    // lado izquierdo del bulbo: dos cúbicas (de arriba abajo), en coordenadas relativas a PX
    var c1 = [[-m.rout, g.yc], [-m.rout, g.yc + .205 * m.hb], [-m.rb, g.yc + .30 * m.hb], [-m.rb, g.yc + .60 * m.hb]];
    var c2 = [[-m.rb, g.yc + .60 * m.hb], [-m.rb, APOYO - .13 * m.hb], [-.71 * m.rb, APOYO], [-.48 * m.rb, APOYO]];
    function bez(c, t) { var u = 1 - t; return [u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0], u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1]]; }
    var pts = [], i;
    for (i = 0; i <= 40; i++) pts.push(bez(c1, i / 40));
    for (i = 1; i <= 40; i++) pts.push(bez(c2, i / 40));
    function radio(y) { for (var j = 1; j < pts.length; j++) if (pts[j][1] >= y) { var a = pts[j - 1], b = pts[j], f = (y - a[1]) / ((b[1] - a[1]) || 1); return Math.max(2, -(a[0] + (b[0] - a[0]) * f) - 3); } return 2; }
    var fondo = APOYO - 5, tabla = [[fondo, 0]], acc = 0;
    for (var y = fondo - 1; y >= g.yc; y--) { var r = radio(y + .5); acc += r * r; tabla.push([y, acc]); }
    var Vb = V - g.cuello; tabla.forEach(function (q) { q[1] = q[1] / acc * Vb; });
    g.tabla = tabla; g.Vmax = V + (g.yAforo - (g.yTop + 8)) / g.ppm;
    g.nivel = function (vol) {
      if (vol >= Vb) return g.yAforo - (vol - V) * g.ppm;
      for (var j = 1; j < tabla.length; j++) if (tabla[j][1] >= vol) { var a = tabla[j - 1], b = tabla[j]; return a[0] + (b[0] - a[0]) * (vol - a[1]) / ((b[1] - a[1]) || 1); }
      return g.yc;
    };
    g.forma = function (o) {
      var rc = m.rout - o, rb = m.rb - o, yb = APOYO - o * 1.6, L = PX, yc = g.yc, hb = m.hb;
      return 'M' + (L - rc) + ' ' + g.yTop + ' L' + (L - rc) + ' ' + yc + ' C' + (L - rc) + ' ' + (yc + .205 * hb) + ' ' + (L - rb) + ' ' + (yc + .30 * hb) + ' ' + (L - rb) + ' ' + (yc + .60 * hb) +
        ' C' + (L - rb) + ' ' + (APOYO - .13 * hb) + ' ' + (L - .71 * rb) + ' ' + yb + ' ' + (L - .48 * rb) + ' ' + yb + ' L' + (L + .48 * rb) + ' ' + yb +
        ' C' + (L + .71 * rb) + ' ' + yb + ' ' + (L + rb) + ' ' + (APOYO - .13 * hb) + ' ' + (L + rb) + ' ' + (yc + .60 * hb) +
        ' C' + (L + rb) + ' ' + (yc + .30 * hb) + ' ' + (L + rc) + ' ' + (yc + .205 * hb) + ' ' + (L + rc) + ' ' + yc + ' L' + (L + rc) + ' ' + g.yTop + ' Z';
    };
    return g;
  }
  function nivelMat() { return MZ.nivel(lab.mat.vol); }
  var REACTIVO = { formula: 'CuSO₄·5H₂O', Mtxt: '249,69 g/mol' };
  var lab = {}, MZ = geometria(100), drag = null, cu = null, st = { nivel: 'libre', enc: '1' }, movil = { matches: false };
  function bach() { return false; }
  function lectura() { return lab.lectura || 0; }
  function etiquetada() { return false; }


  // ---------- Degradados, filtros y recortes (los de la práctica) ----------
  function instalarDefs() {
  function grad(id, horizontal, stops, donde) {
    var g = el('linearGradient', horizontal ? { id: id, x1: 0, y1: 0, x2: 1, y2: 0 } : { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, donde || defs);
    stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, g); });
    return g;
  }
  grad('gPared', false, [[0, '#f2f5f7'], [.7, '#e5ebef'], [1, '#d7dfe5']]);
  var gl = el('radialGradient', { id: 'gLuz', cx: .55, cy: -.2, r: .9 }, defs); el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .95 }, gl); el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, gl);
  grad('gEnc', false, [[0, '#eef1f3'], [1, '#cdd5db']]);
  grad('gCanto', false, [[0, '#6a7783'], [.2, '#56636e'], [1, '#434f59']]);
  grad('gMueble', false, [[0, '#d6dde2'], [1, '#c6ced5']]);
  grad('gCarc', false, [[0, '#ffffff'], [.1, '#f3f6f8'], [.2, '#e6ebef'], [.24, '#f4f6f8'], [.7, '#e0e6ea'], [1, '#b4bec7']]);
  grad('gCarcLat', true, [[0, '#8e9aa4', .35], [.06, '#8e9aa4', 0], [.94, '#6f7c87', 0], [1, '#6f7c87', .4]]);
  grad('gPanel', false, [[0, '#3b4651'], [1, '#252d35']]);
  grad('gLCD', false, [[0, '#d6dfd1'], [1, '#bcc8b7']]);
  grad('gAcero', true, [[0, '#9eaab4'], [.18, '#e9eef1'], [.34, '#fbfcfd'], [.6, '#cfd7dd'], [.85, '#e3e8ec'], [1, '#96a2ad']]);
  grad('gAceroV', false, [[0, '#fff', .7], [.4, '#fff', 0], [1, '#4b5964', .35]]);
  grad('gTecla', false, [[0, '#fbfcfd'], [1, '#d5dce2']]);
  grad('gVidrio', true, [[0, '#48657a', .7], [.05, '#8fa9ba', .4], [.11, '#fff', .1], [.17, '#fff', .7], [.23, '#fff', .08], [.78, '#eaf2f7', .05], [.88, '#fff', .3], [.93, '#93abbb', .35], [1, '#405d72', .75]]);
  grad('gPE', true, [[0, '#b9c5ce'], [.12, '#eef2f5'], [.26, '#ffffff'], [.62, '#eaeff3'], [.88, '#d3dbe2'], [1, '#a9b6c0']]);
  grad('gTapon', true, [[0, '#1c5a94'], [.3, '#3f8fd0'], [.6, '#2a74b5'], [1, '#174d80']]);
  grad('gTopacio', true, [[0, '#2a1203'], [.06, '#5f2f0c'], [.2, '#a25a1e'], [.33, '#c47c32'], [.5, '#a05819'], [.82, '#6f3810'], [.95, '#4a2408'], [1, '#241003']]);
  grad('gTapaN', true, [[0, '#07090b'], [.16, '#2c353c'], [.3, '#56626b'], [.44, '#262e34'], [.85, '#10151a'], [1, '#050607']]);
  grad('gSomV', false, [[0, '#000', .34], [.14, '#000', 0], [.82, '#000', 0], [1, '#000', .34]]);
  grad('gCurva', true, [[0, '#1d2a35', .2], [.14, '#1d2a35', 0], [.24, '#fff', .35], [.36, '#fff', 0], [.8, '#1d2a35', 0], [1, '#1d2a35', .22]]);
  grad('gBulbo', true, [[0, '#2f4f65', .5], [.06, '#6a8ba0', .24], [.2, '#fff', 0], [.8, '#fff', 0], [.93, '#6a8ba0', .22], [1, '#2f4f65', .52]]);
  grad('gLiqH', true, [[0, '#0d3f73', .34], [.14, '#0d3f73', .05], [.5, '#fff', .07], [.86, '#0d3f73', .05], [1, '#0d3f73', .36]]);
  grad('gAgua', true, [[0, '#2f76b4', .46], [.16, '#5fa6de', .22], [.5, '#8cc4ee', .16], [.86, '#4f96d2', .24], [1, '#2a6aa5', .5]]);
  grad('gHaya', false, [[0, '#e9cfa3'], [.5, '#d9b481'], [1, '#bf9560']]);
  grad('gEsp', false, [[0, '#f7fafb'], [.45, '#c3ccd3'], [1, '#7d8a95']]);
  grad('gGoma', true, [[0, '#8f2a2a'], [.35, '#d05a50'], [1, '#7c2323']]);
  function filtro(id, attrs, hijos) { var f = el('filter', Object.assign({ id: id }, attrs), defs); hijos.forEach(function (h) { el(h[0], h[1], f); }); }
  filtro('fS', { x: '-50%', y: '-400%', width: '200%', height: '900%' }, [['feGaussianBlur', { stdDeviation: 6 }]]);
  filtro('fMuro', { x: '-30%', y: '-30%', width: '170%', height: '170%' }, [['feGaussianBlur', { stdDeviation: 11 }]]);
  filtro('fS2', { x: '-50%', y: '-400%', width: '200%', height: '900%' }, [['feGaussianBlur', { stdDeviation: 1.6 }]]);
  filtro('fHoja', { x: '-10%', y: '-10%', width: '125%', height: '125%' }, [['feDropShadow', { dx: 1, dy: 3, stdDeviation: 3, 'flood-color': '#1b2f40', 'flood-opacity': .18 }]]);
  filtro('fLupa', { x: '-20%', y: '-20%', width: '140%', height: '145%' }, [['feDropShadow', { dx: 0, dy: 4, stdDeviation: 7, 'flood-color': '#1b2f40', 'flood-opacity': .25 }]]);


  }


  // ---------- Código de dibujo copiado de la práctica ----------

  function sombra(p, cx, w, op) {
    el('ellipse', { cx: cx, cy: APOYO + 6, rx: w / 2, ry: 5, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, p);
    el('ellipse', { cx: cx, cy: APOYO + 1.5, rx: w / 2 * .9, ry: 1.6, fill: '#18232c', opacity: op * 1.1, filter: 'url(#fS2)' }, p);
  }

  function sieteSeg(g, x, y, s, w, h, t) {
    var SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': '' };
    var q = t / 2, m = h / 2, sk = .10, g1 = 1.3, N = 6;
    function Hs(x1, x2, yc) { return [[x1, yc], [x1 + q, yc - q], [x2 - q, yc - q], [x2, yc], [x2 - q, yc + q], [x1 + q, yc + q]]; }
    function Vs(xc, y1, y2) { return [[xc, y1], [xc + q, y1 + q], [xc + q, y2 - q], [xc, y2], [xc - q, y2 - q], [xc - q, y1 + q]]; }
    var seg = { a: Hs(q + g1, w - q - g1, q), g: Hs(q + g1, w - q - g1, m), d: Hs(q + g1, w - q - g1, h - q), f: Vs(q, q + g1, m - g1), b: Vs(w - q, q + g1, m - g1), e: Vs(q, m + g1, h - q - g1), c: Vs(w - q, m + g1, h - q - g1) };
    var ch = s == null ? '      ' : s.replace(',', '').replace('−', '-'), dp = N - 3;
    while (ch.length < N) ch = ' ' + ch;
    for (var i = 0; i < N; i++) {
      var dx = x + i * (w + 6.5) + (i > dp ? 8 : 0);
      'abcdefg'.split('').forEach(function (k) {
        var on = SEG[ch[i]].indexOf(k) >= 0;
        el('polygon', { points: seg[k].map(function (p) { return (dx + p[0] + sk * (h - p[1])).toFixed(1) + ',' + (y + p[1]).toFixed(1); }).join(' '), fill: '#161d18', opacity: on ? .92 : .05 }, g);
      });
      if (i === dp && s != null) el('rect', { x: dx + w + 3.2, y: y + h - t - .3, width: t + .6, height: t + .6, rx: 1, fill: '#161d18', opacity: .92 }, g);
    }
  }

  function balanza(g) {
    var x0 = BX0, w = BW, cx = BCX, top = BTOP;
    sombra(g, cx, w + 6, .34);
    [x0 + 30, x0 + w - 30].forEach(function (px) { el('rect', { x: px - 16, y: APOYO - 7, width: 32, height: 7, rx: 2, fill: '#49545e' }, g); el('rect', { x: px - 16, y: APOYO - 7, width: 32, height: 2, fill: '#6d7984' }, g); });
    var carc = 'M' + (x0 + 10) + ' ' + (APOYO - 6) + ' Q' + x0 + ' ' + (APOYO - 6) + ' ' + x0 + ' ' + (APOYO - 16) + ' L' + (x0 + 6) + ' ' + (top + 14) + ' Q' + (x0 + 8) + ' ' + top + ' ' + (x0 + 24) + ' ' + top + ' L' + (x0 + w - 24) + ' ' + top + ' Q' + (x0 + w - 8) + ' ' + top + ' ' + (x0 + w - 6) + ' ' + (top + 14) + ' L' + (x0 + w) + ' ' + (APOYO - 16) + ' Q' + (x0 + w) + ' ' + (APOYO - 6) + ' ' + (x0 + w - 10) + ' ' + (APOYO - 6) + ' Z';
    el('path', { d: carc, fill: 'url(#gCarc)' }, g); el('path', { d: carc, fill: 'url(#gCarcLat)' }, g); el('path', { d: carc, fill: 'none', stroke: '#98a4ae' }, g);
    el('path', { d: 'M' + (x0 + 22) + ' ' + (top + 1.5) + ' L' + (x0 + w - 22) + ' ' + (top + 1.5), stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    el('line', { x1: x0 + 5, y1: top + 22, x2: x0 + w - 5, y2: top + 22, stroke: '#b5bfc7' }, g); el('line', { x1: x0 + 5, y1: top + 23, x2: x0 + w - 5, y2: top + 23, stroke: '#fff' }, g);
    el('rect', { x: x0 + 9, y: top + 27, width: 3.4, height: 74, rx: 1.7, fill: '#fff', opacity: .85 }, g);
    el('rect', { x: x0 + w - 11, y: top + 30, width: 2, height: 70, rx: 1, fill: '#fff', opacity: .5 }, g);
    el('rect', { x: x0 + 4, y: APOYO - 13, width: w - 8, height: 7, rx: 3, fill: '#8f9ba6', opacity: .55 }, g);
    el('line', { x1: x0 + 8, y1: APOYO - 13, x2: x0 + w - 8, y2: APOYO - 13, stroke: '#fff', opacity: .8 }, g);
    el('rect', { x: x0 + 10.5, y: top + 30.5, width: w - 21, height: 65, rx: 10, fill: '#fff', opacity: .9 }, g);
    el('rect', { x: x0 + 12, y: top + 32, width: w - 24, height: 62, rx: 9, fill: 'url(#gPanel)' }, g);
    el('path', { d: 'M' + (x0 + 150) + ' ' + (top + 33) + ' L' + (x0 + w - 70) + ' ' + (top + 33) + ' L' + (x0 + w - 130) + ' ' + (top + 93) + ' L' + (x0 + 90) + ' ' + (top + 93) + ' Z', fill: '#fff', opacity: .045 }, g);
    el('rect', { x: x0 + 20, y: top + 40, width: 192, height: 46, rx: 3, fill: 'url(#gLCD)' }, g);
    el('rect', { x: x0 + 20, y: top + 40, width: 192, height: 46, rx: 3, fill: 'none', stroke: '#0d1114', 'stroke-width': 1.5, opacity: .7 }, g);
    el('rect', { x: x0 + 20, y: top + 40, width: 192, height: 4, fill: '#000', opacity: .2 }, g); el('rect', { x: x0 + 20, y: top + 40, width: 3, height: 46, fill: '#000', opacity: .12 }, g);
    el('line', { x1: x0 + 16, y1: top + 93, x2: x0 + w - 16, y2: top + 93, stroke: '#7a8792', opacity: .5 }, g);
    el('path', { d: 'M' + (x0 + 22) + ' ' + (top + 42) + ' L' + (x0 + 210) + ' ' + (top + 42) + ' L' + (x0 + 204) + ' ' + (top + 52) + ' L' + (x0 + 22) + ' ' + (top + 52) + ' Z', fill: '#fff', opacity: .13 }, g);
    sieteSeg(g, x0 + 48, top + 47, lab.bal.on ? coma(lectura(), 2) : null, 17, 32, 3.8);
    if (lab.bal.on) {
      txt(g, x0 + 200, top + 80, 'g', { 'text-anchor': 'start', 'font-size': 17, 'font-weight': 700, fill: '#161d18' });
      el('circle', { cx: x0 + 31, cy: top + 51, r: 3.8, fill: '#161d18', opacity: .9 }, g);
      if (lab.bal.tara) txt(g, x0 + 24, top + 81, _t('TARA'), { 'font-size': 11, 'font-weight': 700, fill: '#161d18', 'letter-spacing': -.3 });
    }
    [['ON', x0 + 220, 'on'], ['TARA', x0 + 274, 'tara']].forEach(function (t) {
      var k = el('g', { role: 'button', tabindex: 0, 'aria-label': t[0] === 'ON' ? _t('Encender o apagar la balanza') : _t('Tarar la balanza'), 'data-tecla': t[2], style: 'cursor:pointer' }, g);
      el('rect', { x: t[1], y: top + 45, width: 48, height: 38, rx: 6, fill: '#0c1115' }, k);
      el('rect', { x: t[1], y: top + 43, width: 48, height: 38, rx: 6, fill: 'url(#gTecla)', stroke: '#005a80', 'stroke-width': 2 }, k);
      el('rect', { x: t[1] + 3, y: top + 45, width: 42, height: 5, rx: 2.5, fill: '#fff', opacity: .9 }, k);
      txt(k, t[1] + 24, top + 67.5, _t(t[0]), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#14202b' });
    });
    txt(g, x0 + 18, top + 17, _t('Máx 200 g'), { 'font-size': 15, fill: '#3a4855' }); txt(g, x0 + 104, top + 17, 'd = 0,01 g', { 'font-size': 15, fill: '#3a4855' });
    el('circle', { cx: x0 + w - 24, cy: top + 12, r: 6.5, fill: '#dcebdf', stroke: '#7f8c97' }, g); el('circle', { cx: x0 + w - 23, cy: top + 11.4, r: 2.1, fill: '#fff', stroke: '#93a79a', 'stroke-width': .5 }, g);
    el('rect', { x: cx - 98, y: top + 1, width: 196, height: 7, rx: 3, fill: '#1d2a35', opacity: .13, filter: 'url(#fS2)' }, g);
    el('rect', { x: cx - 24, y: top - 11, width: 48, height: 11, fill: 'url(#gTapaN)' }, g);
    el('rect', { x: cx - 104, y: top - 21, width: 208, height: 11, rx: 3, fill: 'url(#gAcero)' }, g);
    el('rect', { x: cx - 104, y: top - 21, width: 208, height: 11, rx: 3, fill: 'url(#gAceroV)' }, g);
    el('rect', { x: cx - 104, y: top - 21, width: 208, height: 11, rx: 3, fill: 'none', stroke: '#6f7c87', 'stroke-width': .9 }, g);
    el('line', { x1: cx - 100, y1: top - 19.6, x2: cx + 100, y2: top - 19.6, stroke: '#fff', 'stroke-width': 1.2, opacity: .9 }, g);
    el('line', { x1: cx - 101, y1: top - 11.4, x2: cx + 101, y2: top - 11.4, stroke: '#4b5964', 'stroke-width': 1, opacity: .5 }, g);
  }


  // ---------- Envoltorio ----------

  LAB.balanzaDisolucion = function (padre, o) {
    o = o || {};
    var g = abrir(padre, o, BCX, APOYO); instalarDefs();
    lab = { bal: { on: o.encendida !== false, tara: !!o.tarada }, lectura: o.lectura || 0 };
    balanza(g); quitarFoco(g);
    return g;
  };


})();

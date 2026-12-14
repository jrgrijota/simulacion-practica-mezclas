/*
 * Erlenmeyer de 100 mL de boca estrecha (vidrio borosilicato), para la práctica de Mezclas.
 * Mismo lenguaje que la biblioteca de materiales: 2 px = 1 mm, vista frontal, luz arriba a la izquierda.
 * Medidas reales (DIN 1773 / ISO 1773): base Ø 64 mm, cuello Ø ext. 22 mm, alto 105 mm, pared 1,5 mm, fondo 2,5 mm.
 * Llamada: LAB.erlenmeyerMezclas(svg, {x, y, volumen (mL de líquido; 0), color ('#b7d6ea'), gotas (false), escala})
 * (x, y): centro de la base. Devuelve el <g>; g._lab = {yBoca, yNivel, rCuello, nivel(mL)} para colocar embudo, láser, etc.
 * La escala (25, 50, 75) sale de integrar el volumen con la forma interior, no está puesta a ojo.
 */
(function () {
  'use strict';
  var LAB = window.LAB = window.LAB || {}; LAB._n = LAB._n || 0;
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  LAB.erlenmeyerMezclas = function (padre, o) {
    o = o || {};
    var P = 'lab' + (++LAB._n) + '-', s = o.escala || 1;
    function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) { var v = a[k]; if (typeof v === 'string') v = v.replace(/url\(#/g, 'url(#' + P); if (k === 'id') v = P + v; e.setAttribute(k, v); } if (p) p.appendChild(e); return e; }
    function txt(p, x, y, t, a) { var e = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); e.textContent = t; return e; }
    var g = el('g', { 'class': 'material-lab', transform: 'translate(' + (o.x || 0) + ' ' + (o.y || 0) + ') scale(' + s + ')' }, padre);
    var defs = el('defs', {}, g);
    function grad(id, horiz, stops, extra) { var lg = el('linearGradient', Object.assign({ id: id, x1: 0, y1: 0, x2: horiz ? 1 : 0, y2: horiz ? 0 : 1 }, extra || {}), defs); stops.forEach(function (st) { el('stop', { offset: st[0], 'stop-color': st[1], 'stop-opacity': st[2] == null ? 1 : st[2] }, lg); }); }

    // ---------- Geometría (px; origen en el centro de la base, y negativa hacia arriba) ----------
    var B = 64, RC = 22, H = 210, TALON = 9, PEND = 0.28;         // semiancho de la base, radio ext. del cuello, alto, radio del talón, pendiente del cono
    var YT = -H, YN = -150, YH = -121, RH = 30;                    // boca, fin del cuello, fin del hombro (donde empieza el cono recto)
    var PARED = 3, FONDO = 5;
    // contorno exterior (d = 0) o interior (d = PARED); el fondo interior queda a FONDO px
    function forma(d, cerrar) {
      var b = d ? -FONDO : 0, k = d * 1.04, t = Math.max(3, TALON - d);
      var xi = B - 3 - k, yi = -TALON - 2;                          // donde el cono llega al talón
      var p = 'M' + (-(RC - d)) + ' ' + YT + ' L' + (-(RC - d)) + ' ' + YN +
        ' C' + (-(RC - d)) + ' ' + (YN + 12) + ' ' + (-(RH - k - 3.4)) + ' ' + (YH - 12) + ' ' + (-(RH - k)) + ' ' + YH +
        ' L' + (-xi) + ' ' + yi + ' Q' + (-(B - k * .4)) + ' ' + b + ' ' + (-(B - t - 3 - k * .3)) + ' ' + b +
        ' L' + (B - t - 3 - k * .3) + ' ' + b + ' Q' + (B - k * .4) + ' ' + b + ' ' + xi + ' ' + yi +
        ' L' + (RH - k) + ' ' + YH + ' C' + (RH - k - 3.4) + ' ' + (YH - 12) + ' ' + (RC - d) + ' ' + (YN + 12) + ' ' + (RC - d) + ' ' + YN +
        ' L' + (RC - d) + ' ' + YT;
      return cerrar === false ? p : p + ' Z';
    }
    // radio interior (px) a la altura y (negativa)
    function rInt(y) {
      if (y > -TALON - 2) return B - 3 - PARED * 1.04 - 2 * Math.pow((y + TALON + 2) / (TALON + 2 - FONDO), 2);
      if (y >= YH) return (RH - PARED * 1.04) + (y - YH) * ((B - 3 - RH) / (-TALON - 2 - YH));
      if (y >= YN) { var u = (YH - y) / (YH - YN); return (RH - PARED * 1.04) - (RH - RC) * (u * u * (3 - 2 * u)); }
      return RC - PARED;
    }
    // altura (y) a la que llega un volumen en mL: se integra π·r² con la forma interior (2 px = 1 mm)
    function nivel(mL) { var v = 0, y = -FONDO; while (v < mL && y > YT) { var r = rInt(y) / 2; v += Math.PI * r * r * 0.25 / 1000; y -= 0.5; } return y; }

    // ---------- Degradados ----------
    grad('gReborde', false, [[0, '#ffffff'], [.35, '#e3edf3'], [.75, '#a9bfcd'], [1, '#6f8ea3']]);
    grad('gFondo', false, [[0, '#dbe8f0', .2], [.5, '#9db7c8', .75], [1, '#6c8ba0', .9]]);
    grad('gLiq', true, [[0, '#4d86ad', .55], [.07, '#8fbcd9', .35], [.22, '#d4e8f4', .12], [.6, '#d4e8f4', .08], [.9, '#8fbcd9', .3], [1, '#3f779f', .6]]);
    grad('gBrillo', false, [[0, '#fff', 0], [.15, '#fff', .95], [.8, '#fff', .9], [1, '#fff', 0]]);
    var cpE = el('clipPath', { id: 'cExt' }, defs); el('path', { d: forma(0) }, cpE);
    var cpI = el('clipPath', { id: 'cInt' }, defs); el('path', { d: forma(PARED) }, cpI);
    var fb = el('filter', { id: 'fSuave', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs); el('feGaussianBlur', { stdDeviation: 2.2 }, fb);
    var fs = el('filter', { id: 'fSombra', x: '-50%', y: '-400%', width: '200%', height: '900%' }, defs); el('feGaussianBlur', { stdDeviation: 5 }, fs);

    // ---------- Sombras: de contacto y la luz que el vidrio concentra en la mesa ----------
    el('ellipse', { cx: 6, cy: 6, rx: B + 4, ry: 5, fill: '#1f2e3a', opacity: .26, filter: 'url(#fSombra)' }, g);
    el('ellipse', { cx: 0, cy: 1.6, rx: B - 6, ry: 1.6, fill: '#18232c', opacity: .4, filter: 'url(#fSuave)' }, g);
    el('ellipse', { cx: 20, cy: 6, rx: 26, ry: 2.2, fill: '#fff', opacity: .55, filter: 'url(#fSuave)' }, g);

    // ---------- Cuerpo de vidrio ----------
    el('path', { d: forma(0), fill: '#e7f0f5', opacity: .34 }, g);
    // líquido (dentro de la forma interior)
    var gi = el('g', { 'clip-path': 'url(#cInt)' }, g), yL = null, V = o.volumen || 0;
    if (V > 0) {
      yL = nivel(V); var rl = rInt(yL), col = o.color || '#b7d6ea';
      el('rect', { x: -B, y: yL, width: 2 * B, height: -yL, fill: col, opacity: .62 }, gi);
      el('rect', { x: -B, y: yL, width: 2 * B, height: -yL, fill: 'url(#gLiq)' }, gi);
      // superficie: vista casi de canto, con el menisco subiendo por el vidrio
      el('ellipse', { cx: 0, cy: yL + .6, rx: rl, ry: 2.6, fill: '#eef7fc', opacity: .8 }, gi);
      el('path', { d: 'M' + (-rl) + ' ' + (yL - 2.6) + ' Q' + (-rl + 5) + ' ' + (yL + .4) + ' ' + (-rl + 12) + ' ' + (yL + .6) + ' L' + (rl - 12) + ' ' + (yL + .6) + ' Q' + (rl - 5) + ' ' + (yL + .4) + ' ' + rl + ' ' + (yL - 2.6), fill: 'none', stroke: '#4b7fa3', 'stroke-width': 1.1, opacity: .85 }, gi);
      el('path', { d: 'M' + (-rl + 8) + ' ' + (yL + 3.4) + ' L' + (rl - 8) + ' ' + (yL + 3.4), stroke: '#fff', 'stroke-width': 1, opacity: .7, 'stroke-linecap': 'round' }, gi);
    }
    if (o.gotas) [[-34, -30, 2.4], [24, -52, 2], [38, -22, 2.6], [-12, -88, 1.8]].forEach(function (q) {
      el('ellipse', { cx: q[0], cy: q[1], rx: q[2], ry: q[2] * 1.4, fill: '#e9f4fa', stroke: '#7fa7c2', 'stroke-width': .6 }, gi);
      el('circle', { cx: q[0] - q[2] * .3, cy: q[1] - q[2] * .5, r: q[2] * .3, fill: '#fff' }, gi);
    });

    // bordes: el vidrio se ve más oscuro donde la pared está de canto (trazos anchos recortados al contorno)
    var gb = el('g', { 'clip-path': 'url(#cExt)' }, g);
    el('path', { d: forma(0), fill: 'none', stroke: '#43657c', 'stroke-width': 18, opacity: .06, 'stroke-linejoin': 'round' }, gb);
    el('path', { d: forma(0), fill: 'none', stroke: '#3c5d74', 'stroke-width': 13, opacity: .13, 'stroke-linejoin': 'round' }, gb);
    el('path', { d: forma(0), fill: 'none', stroke: '#35556b', 'stroke-width': 6, opacity: .22, 'stroke-linejoin': 'round' }, gb);
    // fondo grueso, ligeramente cóncavo por debajo
    el('path', { d: 'M' + (-(B - 13)) + ' ' + (-FONDO) + ' L' + (B - 13) + ' ' + (-FONDO) + ' Q' + (B - 5) + ' ' + (-FONDO + 1) + ' ' + (B - 10) + ' -0.6 Q0 -2.6 ' + (-(B - 10)) + ' -0.6 Q' + (-(B - 5)) + ' ' + (-FONDO + 1) + ' ' + (-(B - 13)) + ' ' + (-FONDO) + ' Z', fill: 'url(#gFondo)' }, gb);
    el('line', { x1: -(B - 16), y1: -FONDO + .2, x2: B - 16, y2: -FONDO + .2, stroke: '#fff', 'stroke-width': 1.1, opacity: .85 }, gb);
    el('path', { d: 'M' + (-(B - 12)) + ' -0.9 Q0 -3 ' + (B - 12) + ' -0.9', fill: 'none', stroke: '#31506a', 'stroke-width': .9, opacity: .55 }, gb);

    // contorno exterior y cara interior (grosor de la pared)
    el('path', { d: forma(PARED, false), fill: 'none', stroke: '#8eaabb', 'stroke-width': .8, opacity: .75 }, g);
    el('path', { d: forma(0, false), fill: 'none', stroke: '#3a5a71', 'stroke-width': 1.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + (-(B - 12)) + ' 0 L' + (B - 12) + ' 0', stroke: '#3a5a71', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, g);

    // ---------- Reflejos ----------
    // brillo largo del lado de la luz, paralelo a la pared del cono
    var x1 = -(RH - 8.5), y1 = YH + 4, x2 = -(B - 15), y2 = -20;
    el('path', { d: 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2, stroke: '#fff', 'stroke-width': 9, opacity: .3, 'stroke-linecap': 'round', filter: 'url(#fSuave)' }, g);
    el('path', { d: 'M' + (x1 - .6) + ' ' + (y1 + 4) + ' L' + (x2 + .6) + ' ' + (y2 - 6) + ' L' + (x2 + 4) + ' ' + (y2 - 4) + ' L' + (x1 + 2.2) + ' ' + (y1 + 4) + ' Z', fill: '#fff', opacity: .92 }, g);
    // brillo del cuello y del hombro
    el('rect', { x: -(RC - 6), y: YT + 12, width: 3, height: YN - YT - 10, rx: 1.5, fill: 'url(#gBrillo)' }, g);
    el('path', { d: 'M' + (-(RC - 6.5)) + ' ' + (YN + 6) + ' Q' + (-(RC - 5)) + ' ' + (YN + 18) + ' ' + (-(RH - 9)) + ' ' + (YH - 2), fill: 'none', stroke: '#fff', 'stroke-width': 2.2, opacity: .75, 'stroke-linecap': 'round' }, g);
    // reflejo secundario, tenue, del lado contrario
    var gx1 = RH - 7, gx2 = B - 12;
    el('path', { d: 'M' + gx1 + ' ' + (YH + 10) + ' L' + gx2 + ' -26', stroke: '#fff', 'stroke-width': 5, opacity: .16, 'stroke-linecap': 'round', filter: 'url(#fSuave)' }, g);
    el('path', { d: 'M' + (gx1 + 1) + ' ' + (YH + 22) + ' L' + (gx2 - .5) + ' -34', stroke: '#fff', 'stroke-width': 1.3, opacity: .6, 'stroke-linecap': 'round' }, g);
    el('rect', { x: RC - 7, y: YT + 14, width: 1.6, height: YN - YT - 14, rx: .8, fill: '#fff', opacity: .5 }, g);
    // el talón recoge luz
    el('path', { d: 'M' + (-(B - 7)) + ' -12 Q' + (-(B - 4)) + ' -4 ' + (-(B - 16)) + ' -3.2', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: .8, 'stroke-linecap': 'round' }, g);

    // ---------- Boca con reborde reforzado ----------
    el('path', { d: 'M' + (-(RC + 1)) + ' ' + (YT + 6) + ' Q' + (-(RC + 4.6)) + ' ' + (YT + 5) + ' ' + (-(RC + 4.6)) + ' ' + (YT + 1) + ' Q' + (-(RC + 4.6)) + ' ' + (YT - 3) + ' ' + (-(RC)) + ' ' + (YT - 3) + ' L' + RC + ' ' + (YT - 3) + ' Q' + (RC + 4.6) + ' ' + (YT - 3) + ' ' + (RC + 4.6) + ' ' + (YT + 1) + ' Q' + (RC + 4.6) + ' ' + (YT + 5) + ' ' + (RC + 1) + ' ' + (YT + 6) + ' Z', fill: 'url(#gReborde)', stroke: '#3a5a71', 'stroke-width': 1.1, 'stroke-linejoin': 'round', opacity: .96 }, g);
    el('line', { x1: -(RC - 1), y1: YT - .9, x2: RC - 8, y2: YT - .9, stroke: '#fff', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g);
    el('line', { x1: -(RC - 2), y1: YT + 4.4, x2: RC - 2, y2: YT + 4.4, stroke: '#5c7d93', 'stroke-width': .7, opacity: .6 }, g);

    // ---------- Serigrafía: escala aproximada y campo para rotular ----------
    var AZ = '#14305c';
    [25, 50, 75].forEach(function (v) {
      var y = nivel(v);
      el('line', { x1: -13, y1: y, x2: 9, y2: y, stroke: AZ, 'stroke-width': 1.3 }, g);
      txt(g, 13, y + 4.6, String(v), { 'font-size': 13, 'font-weight': 700, fill: AZ });
    });
    // campo esmerilado para escribir, con la capacidad encima
    el('rect', { x: -20, y: YH + 4, width: 40, height: 17, rx: 2.5, fill: '#fafcfd', opacity: .82, stroke: '#c2d0da', 'stroke-width': .6 }, g);
    txt(g, 0, YH + 16.6, '100 mL', { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: AZ });

    g._lab = { yBoca: YT - 3, yCuello: YN, rCuello: RC - PARED, yNivel: yL, nivel: nivel, rInt: rInt };
    return g;
  };
})();

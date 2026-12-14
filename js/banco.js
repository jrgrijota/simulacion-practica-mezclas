// Práctica «Mezclas: disolver, saturar y separar» · simulaciencia.es
// Piezas propias del banco (las que no están en la biblioteca de material): tabla de solubilidad,
// frasco de la muestra, cápsula de porcelana, imán y bolsa, puntero láser, placa calefactora,
// tubo con leche en gradilla, papel de filtro y los granos de la mezcla.
// Mismo lenguaje que la biblioteca: 2 px = 1 mm, vista frontal, luz arriba a la izquierda.
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', FAM = i18n.t("system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif");
  var D = window.BANCO = {};
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; }
  D.el = el; D.txt = txt;
  // azar con semilla: cada montón sale siempre igual (no parpadea al redibujar)
  function azar(sem) { var s = sem; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  D.azar = azar;
  var n2 = function (v) { return v.toFixed(1); };

  D.defs = function (svg) {
    var defs = el('defs', {}, svg);
    defs.innerHTML =
      '<linearGradient id="gCarc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".12" stop-color="#f1f4f6"/><stop offset=".7" stop-color="#e2e7eb"/><stop offset="1" stop-color="#c2cbd2"/></linearGradient>' +
      '<linearGradient id="gCarcLat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e9aa4" stop-opacity=".4"/><stop offset=".07" stop-color="#8e9aa4" stop-opacity="0"/><stop offset=".93" stop-color="#6f7c87" stop-opacity="0"/><stop offset="1" stop-color="#6f7c87" stop-opacity=".45"/></linearGradient>' +
      '<linearGradient id="gPanel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4651"/><stop offset="1" stop-color="#252d35"/></linearGradient>' +
      '<linearGradient id="gAcero" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9eaab4"/><stop offset=".18" stop-color="#e9eef1"/><stop offset=".34" stop-color="#fbfcfd"/><stop offset=".6" stop-color="#cfd7dd"/><stop offset=".85" stop-color="#e3e8ec"/><stop offset="1" stop-color="#96a2ad"/></linearGradient>' +
      '<linearGradient id="gTecla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset="1" stop-color="#d5dce2"/></linearGradient>' +
      '<linearGradient id="gVidrio" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#48657a" stop-opacity=".70"/><stop offset=".05" stop-color="#8fa9ba" stop-opacity=".40"/><stop offset=".11" stop-color="#ffffff" stop-opacity=".10"/><stop offset=".17" stop-color="#ffffff" stop-opacity=".70"/><stop offset=".23" stop-color="#ffffff" stop-opacity=".08"/><stop offset=".78" stop-color="#eaf2f7" stop-opacity=".05"/><stop offset=".88" stop-color="#ffffff" stop-opacity=".30"/><stop offset=".93" stop-color="#93abbb" stop-opacity=".35"/><stop offset="1" stop-color="#405d72" stop-opacity=".75"/></linearGradient>' +
      '<linearGradient id="gAgua" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6f9fbf" stop-opacity=".55"/><stop offset=".15" stop-color="#bcdcef" stop-opacity=".35"/><stop offset=".5" stop-color="#e3f1f9" stop-opacity=".28"/><stop offset=".85" stop-color="#b3d4ea" stop-opacity=".35"/><stop offset="1" stop-color="#6893b3" stop-opacity=".6"/></linearGradient>' +
      '<linearGradient id="gPorc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8c0c6"/><stop offset=".2" stop-color="#f4f5f2"/><stop offset=".4" stop-color="#ffffff"/><stop offset=".75" stop-color="#e6e8e4"/><stop offset="1" stop-color="#a7b0b7"/></linearGradient>' +
      '<linearGradient id="gPorcV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#56636e" stop-opacity=".28"/></linearGradient>' +
      '<linearGradient id="gAlu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f3"/><stop offset=".5" stop-color="#b9c2c9"/><stop offset="1" stop-color="#8d98a1"/></linearGradient>' +
      '<linearGradient id="gPapelF" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9ece8"/><stop offset=".5" stop-color="#fbfcf9"/><stop offset="1" stop-color="#dde1dc"/></linearGradient>' +
      '<linearGradient id="gRojo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2574c"/><stop offset=".35" stop-color="#c0352b"/><stop offset="1" stop-color="#7d1d17"/></linearGradient>' +
      '<linearGradient id="gAzulI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f86c9"/><stop offset=".35" stop-color="#2c5f9f"/><stop offset="1" stop-color="#173a66"/></linearGradient>' +
      '<linearGradient id="gNegro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a646d"/><stop offset=".3" stop-color="#2a3138"/><stop offset="1" stop-color="#11161a"/></linearGradient>' +
      '<linearGradient id="gLeche" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9c4c9"/><stop offset=".3" stop-color="#e4e8e6"/><stop offset=".6" stop-color="#eef0ec"/><stop offset="1" stop-color="#aab6bd"/></linearGradient>' +
      '<linearGradient id="gHaya" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2bf8c"/><stop offset=".5" stop-color="#c99a5e"/><stop offset="1" stop-color="#a8773f"/></linearGradient>' +
      '<linearGradient id="gTapaN" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#11161a"/><stop offset=".2" stop-color="#4a545d"/><stop offset=".5" stop-color="#262d33"/><stop offset="1" stop-color="#0c1013"/></linearGradient>' +
      '<filter id="fS" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<filter id="fS2" x="-50%" y="-400%" width="200%" height="900%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
      '<filter id="fMuro" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="fBrillo" x="-100%" y="-300%" width="300%" height="700%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
      '<filter id="fVapor" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="fMano" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#1b2f40" flood-opacity=".22"/></filter>';
    return defs;
  };

  D.sombra = function (g, cx, y, w, op) {
    op = op == null ? .3 : op;
    el('ellipse', { cx: cx, cy: y + 6, rx: w / 2, ry: 5, fill: '#1f2e3a', opacity: op, filter: 'url(#fS)' }, g);
    el('ellipse', { cx: cx, cy: y + 1.5, rx: w / 2 * .9, ry: 1.6, fill: '#18232c', opacity: op * 1.1, filter: 'url(#fS2)' }, g);
  };
  function sombraMuro(g, d, op, dx, dy) { el('path', { d: d, fill: '#1d2c38', opacity: op, filter: 'url(#fMuro)', transform: 'translate(' + dx + ' ' + dy + ')' }, g); }

  // ===== Granos de la mezcla =====
  var ARENA = ['#c9a66b', '#b48a4f', '#dcc08a', '#9c7443', '#e4d1a4', '#a88355'], LIMA = ['#2c3238', '#474f57', '#1b2025', '#5d666e'];
  D.ARENA = ARENA;
  D.grano = function (g, x, y, r, i, ang) {
    return el('ellipse', { cx: n2(x), cy: n2(y), rx: n2(r), ry: n2(r * .78), fill: ARENA[i % 6], transform: 'rotate(' + (ang | 0) + ' ' + n2(x) + ' ' + n2(y) + ')' }, g);
  };
  // arena repartida en un rectángulo (más densa abajo)
  D.arena = function (g, x1, x2, ytop, ybot, n, r0, sem) {
    var r = azar(sem || 11);
    for (var i = 0; i < n; i++) { var x = x1 + r() * (x2 - x1), y = ytop + Math.pow(r(), .6) * (ybot - ytop), rr = (r0 || 1.6) * (.6 + r() * .8); D.grano(g, x, y, rr, i, r() * 180); }
  };
  // cristal cúbico de sal con tres caras
  D.salCubo = function (g, x, y, k, a, op) {
    var t = el('g', { transform: i18n.t("translate({0} {1}) rotate({2})", { 0: n2(x), 1: n2(y), 2: (a | 0) }), opacity: op == null ? 1 : op }, g);
    el('rect', { x: -k / 2, y: -k / 2, width: k, height: k, fill: '#f6fafc', stroke: '#9fb3c2', 'stroke-width': Math.max(.4, k / 14) }, t);
    el('path', { d: 'M' + (-k / 2) + ' ' + (-k / 2) + ' L' + (-k / 2 + k * .28) + ' ' + (-k / 2 - k * .22) + ' L' + (k / 2 + k * .28) + ' ' + (-k / 2 - k * .22) + ' L' + (k / 2) + ' ' + (-k / 2) + ' Z', fill: '#ffffff', stroke: '#b6c7d3', 'stroke-width': Math.max(.3, k / 18) }, t);
    el('path', { d: 'M' + (k / 2) + ' ' + (-k / 2) + ' L' + (k / 2 + k * .28) + ' ' + (-k / 2 - k * .22) + ' L' + (k / 2 + k * .28) + ' ' + (k / 2 - k * .22) + ' L' + (k / 2) + ' ' + (k / 2) + ' Z', fill: '#d9e4eb', stroke: '#b6c7d3', 'stroke-width': Math.max(.3, k / 18) }, t);
    el('line', { x1: -k / 2 + k * .15, y1: -k / 2 + k * .2, x2: -k / 2 + k * .15, y2: k / 2 - k * .2, stroke: '#fff', 'stroke-width': Math.max(.5, k / 10), opacity: .9 }, t);
  };
  D.limadura = function (g, x, y, l, a, i) {
    return el('line', { x1: n2(x - l / 2), y1: n2(y), x2: n2(x + l / 2), y2: n2(y), stroke: LIMA[i % 4], 'stroke-width': 1.3, 'stroke-linecap': 'round', transform: 'rotate(' + (a | 0) + ' ' + n2(x) + ' ' + n2(y) + ')' }, g);
  };
  D.limaduras = function (g, cx, cy, n, ancho, alto, sem) {
    var r = azar(sem || 5);
    for (var i = 0; i < n; i++) { var u = r() * 2 - 1, x = cx + u * ancho, y = cy - r() * alto * (1 - u * u), l = 2 + r() * 3.2; D.limadura(g, x, y, l, r() * 180, i); }
  };
  // Montón de mezcla en forma de lomo (sobre el vidrio de reloj): arena, sal y limaduras en gramos
  D.monton = function (g, cx, cy, m, sem, mojada) {
    var tot = m.are + m.sal + m.fe; if (tot < 0.004) return;
    var a = Math.min(58, 10 + 13 * Math.sqrt(tot)), h = Math.min(24, 2.5 + 5 * Math.sqrt(tot)), r = azar(sem || 31), i;
    var nA = Math.round(m.are * 34), nS = Math.round(m.sal * 9), nF = Math.round(m.fe * 60);
    function pos() { var u = r() * 2 - 1; return [cx + u * a, cy - r() * h * (1 - u * u)]; }
    for (i = 0; i < nA; i++) { var p = pos(); D.grano(g, p[0], p[1], 1.5 * (.6 + r() * .8), i, r() * 180); }
    if (mojada > 0.02 && nA) el('path', { d: 'M' + (cx - a) + ' ' + cy + ' Q' + cx + ' ' + (cy - 2.1 * h) + ' ' + (cx + a) + ' ' + cy + ' Z', fill: '#4a3820', opacity: Math.min(.3, mojada * .3) }, g);
    for (i = 0; i < nS; i++) { var q = pos(); D.salCubo(g, q[0], q[1], 1.8 + r() * 1.8, r() * 50 - 25); }
    for (i = 0; i < nF; i++) { var f = pos(); D.limadura(g, f[0], f[1], 2 + r() * 3.2, r() * 180, i); }
  };

  // ===== Tabla de solubilidad plastificada (pared) =====
  D.tabla = function (g0, x, y) {
    var w = 262, h = 262;
    sombraMuro(g0, 'M' + x + ' ' + y + ' h' + w + ' v' + h + ' h' + (-w) + ' Z', .16, 6, 6);
    var g = el('g', {}, g0);
    el('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: '#fdfdfb', stroke: '#c9d0d5' }, g);
    el('rect', { x: x + 1, y: y + 1, width: w - 2, height: h - 2, rx: 4, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: .8 }, g);
    el('path', { d: 'M' + (x + w - 70) + ' ' + (y + 2) + ' L' + (x + w - 2) + ' ' + (y + 2) + ' L' + (x + w - 2) + ' ' + (y + 60) + ' Z', fill: '#fff', opacity: .55 }, g);
    [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]].forEach(function (c) {
      el('circle', { cx: c[0], cy: c[1], r: 4, fill: 'url(#gAcero)', stroke: '#7d8a95', 'stroke-width': .8 }, g); el('line', { x1: c[0] - 2.6, y1: c[1], x2: c[0] + 2.6, y2: c[1], stroke: '#6b7883', 'stroke-width': 1 }, g);
    });
    txt(g, x + 20, y + 34, i18n.t("SOLUBILIDAD EN AGUA"), { 'font-size': 15, 'font-weight': 700, 'letter-spacing': 1.2, fill: '#14202b' });
    txt(g, x + 20, y + 53, i18n.t("gramos por 100 g de agua"), { 'font-size': 15, fill: '#3a4855' });
    el('line', { x1: x + 16, y1: y + 62, x2: x + w - 16, y2: y + 62, stroke: '#14202b', 'stroke-width': 1.4 }, g);
    txt(g, x + w - 72, y + 80, '20 °C', { 'font-size': 15, 'font-weight': 650, 'text-anchor': 'end', fill: '#14202b' });
    txt(g, x + w - 18, y + 80, '80 °C', { 'font-size': 15, 'font-weight': 650, 'text-anchor': 'end', fill: '#14202b' });
    [[i18n.t("Sal común"), '36', '38', true], [i18n.t("Azúcar"), '204', '362'], [i18n.t("Nitrato de potasio"), '32', '169'], [i18n.t("Arena"), '0', '0'], [i18n.t("Hierro"), '0', '0']].forEach(function (f, i) {
      var yy = y + 106 + i * 26;
      el('rect', { x: x + 10, y: yy - 18, width: w - 20, height: 24, fill: f[3] ? '#fff2c2' : (i % 2 ? '#fff' : '#f1f4f5'), opacity: f[3] ? .9 : 1 }, g);
      txt(g, x + 18, yy, f[0], { 'font-size': 15, fill: '#1e2b36', 'font-weight': f[3] ? 650 : 400 });
      txt(g, x + w - 72, yy, f[1], { 'font-size': 15, 'text-anchor': 'end', 'font-weight': 650, fill: '#1e2b36' });
      txt(g, x + w - 18, yy, f[2], { 'font-size': 15, 'text-anchor': 'end', fill: '#1e2b36' });
    });
    txt(g, x + 20, y + h - 18, i18n.t("100 g de agua ≈ 100 mL"), { 'font-size': 15, fill: '#3a4855' });
  };

  // ===== Frasco de la muestra (boca ancha, vidrio; la tapa negra espera al lado) =====
  // (cx, base): centro de la base. o: {id, m: {are, sal, fe} gramos dentro, clip: id único}
  D.frasco = function (g0, cx, base, o) {
    var bw = 72, bh = 100, ty = base - bh, g = el('g', {}, g0);
    var cuerpo = 'M' + (cx - bw / 2 + 8) + ' ' + base + ' Q' + (cx - bw / 2) + ' ' + base + ' ' + (cx - bw / 2) + ' ' + (base - 8) + ' L' + (cx - bw / 2) + ' ' + (ty + 14) + ' Q' + (cx - bw / 2) + ' ' + (ty + 4) + ' ' + (cx - 28) + ' ' + (ty + 2) + ' L' + (cx - 28) + ' ' + (ty - 6) + ' L' + (cx + 28) + ' ' + (ty - 6) + ' L' + (cx + 28) + ' ' + (ty + 2) + ' Q' + (cx + bw / 2) + ' ' + (ty + 4) + ' ' + (cx + bw / 2) + ' ' + (ty + 14) + ' L' + (cx + bw / 2) + ' ' + (base - 8) + ' Q' + (cx + bw / 2) + ' ' + base + ' ' + (cx + bw / 2 - 8) + ' ' + base + ' Z';
    var cp = el('clipPath', { id: o.clip }, g); el('path', { d: cuerpo }, cp);
    el('path', { d: cuerpo, fill: '#eef4f8', opacity: .45 }, g);
    var gi = el('g', { 'clip-path': 'url(#' + o.clip + ')' }, g), m = o.m, tot = m.are + m.sal + m.fe;
    if (tot > 0.5) {   // lleno: la mezcla se ve a través del vidrio, por encima y por debajo de la etiqueta
      var alto = Math.min(86, 12 + tot * 2.9), yt = base - 3 - alto, r = azar(17), i;
      el('rect', { x: cx - bw / 2, y: yt, width: bw, height: alto + 3, fill: '#bf9c62' }, gi);
      D.arena(gi, cx - bw / 2, cx + bw / 2, yt, base - 2, Math.round(m.are * 42), 1.6, 13);
      for (i = 0; i < Math.round(m.sal * 14); i++) D.salCubo(gi, cx - bw / 2 + 4 + r() * (bw - 8), yt + 2 + r() * (alto - 3), 1.8 + r() * 1.9, r() * 50 - 25);
      for (i = 0; i < Math.round(m.fe * 55); i++) D.limadura(gi, cx - bw / 2 + 3 + r() * (bw - 6), yt + 1 + r() * (alto - 2), 2 + r() * 3.2, r() * 180, i);
    } else {         // vacío: polvo pegado en el fondo
      D.arena(gi, cx - bw / 2, cx + bw / 2, base - 6, base - 1, 26, 1.3, 13);
      if (tot > 0.004) D.limaduras(gi, cx, base - 2, Math.max(10, Math.round(m.fe * 60)), 30, 4 + m.fe * 3, 9);
      else D.limaduras(gi, cx, base - 2, 6, 30, 3, 9);
    }
    el('path', { d: cuerpo, fill: 'url(#gVidrio)', opacity: .85 }, g);
    el('path', { d: cuerpo, fill: 'none', stroke: '#5f7d92', 'stroke-width': 1.3 }, g);
    el('line', { x1: cx - bw / 2 + 7, y1: ty + 18, x2: cx - bw / 2 + 7, y2: base - 12, stroke: '#fff', 'stroke-width': 2.2, opacity: .75, 'stroke-linecap': 'round' }, g);
    el('rect', { x: cx - 31, y: ty - 14, width: 62, height: 10, rx: 2, fill: '#eaf2f6', 'fill-opacity': .5, stroke: '#7f9db2', 'stroke-width': 1.2 }, g);   // rosca
    for (var k = 0; k < 5; k++) el('line', { x1: cx - 29, y1: ty - 12 + k * 2, x2: cx + 29, y2: ty - 12 + k * 2 + 1, stroke: '#9db3c3', 'stroke-width': .7 }, g);
    el('rect', { x: cx - 30, y: ty + 30, width: 60, height: 46, rx: 2, fill: '#fdfdfb', stroke: '#c9d0d5' }, g);
    el('rect', { x: cx - 30, y: ty + 30, width: 60, height: 8, fill: '#7c2d4f' }, g);
    txt(g, cx, ty + 55, i18n.t("Mezcla"), { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 650, fill: '#14202b' });
    txt(g, cx, ty + 71, o.id, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#14202b' });
    return g;
  };

  // ===== Cápsula de porcelana (Ø 60 mm) =====
  // (cx, yb): centro de la base. o: {vol (mL), sal (g), are (g), seca (0-1), hum}
  D.CAPSULA = { r: 60, h: 26, cap: 25 };
  D.capsula = function (g, cx, yb, o) {
    o = o || {};
    var r = 60, h = 26;
    var cuerpo = 'M' + (cx - r) + ' ' + (yb - h) + ' Q' + (cx - r + 4) + ' ' + yb + ' ' + cx + ' ' + yb + ' Q' + (cx + r - 4) + ' ' + yb + ' ' + (cx + r) + ' ' + (yb - h) + ' Z';
    if (!o.aire) el('ellipse', { cx: cx, cy: yb + 1, rx: 20, ry: 2, fill: '#141c23', opacity: .35, filter: 'url(#fS2)' }, g);
    el('path', { d: cuerpo, fill: 'url(#gPorc)', stroke: '#8f999f', 'stroke-width': 1 }, g);
    el('path', { d: cuerpo, fill: 'url(#gPorcV)' }, g);
    el('path', { d: 'M' + (cx - r) + ' ' + (yb - h) + ' L' + (cx - r - 6) + ' ' + (yb - h - 3) + ' L' + (cx - r + 2) + ' ' + (yb - h - 1), fill: '#f4f5f2', stroke: '#8f999f', 'stroke-width': .8 }, g);   // pico
    el('ellipse', { cx: cx, cy: yb - h, rx: r, ry: 4.5, fill: '#eceee9', stroke: '#8f999f', 'stroke-width': 1 }, g);
    el('ellipse', { cx: cx, cy: yb - h + .6, rx: r - 3, ry: 3.2, fill: '#dfe2dd' }, g);
    var vol = o.vol || 0, sal = o.sal || 0, i, rr;
    if (vol > 0.05) {     // líquido: llena la boca según el volumen (25 mL = hasta el borde)
      var k = Math.min(1, .35 + .65 * Math.sqrt(vol / 25));
      el('ellipse', { cx: cx, cy: yb - h + .8, rx: (r - 4) * k, ry: 3.1 * k, fill: o.are > 0.02 ? '#b9b497' : '#a9cde4', opacity: .9 }, g);
      el('ellipse', { cx: cx - 8 * k, cy: yb - h + .2, rx: (r - 22) * k, ry: 1 * k, fill: '#fff', opacity: .55 }, g);
      if (sal > 0.05 && vol < 6) {   // la costra empieza a asomar en el borde del líquido
        el('ellipse', { cx: cx, cy: yb - h + .8, rx: (r - 4) * k + 3, ry: 3.1 * k + .7, fill: 'none', stroke: '#fafcfd', 'stroke-width': 2.2, opacity: 1 - vol / 6 }, g);
      }
    } else if (sal > 0.02) {   // costra blanca y cristales cúbicos
      var w = Math.min(r - 5, 16 + 13 * Math.sqrt(sal));
      el('ellipse', { cx: cx, cy: yb - h + .5, rx: w, ry: 3.2 * w / (r - 5), fill: o.hum > 0.03 ? '#e9eff2' : '#fafcfd' }, g);
      rr = azar(77);
      for (i = 0; i < Math.round(Math.min(40, sal * 4.2)); i++) { var u = rr() * 2 - 1; D.salCubo(g, cx + u * (w - 5), yb - h - .5 - rr() * 2.2, 2.2 + rr() * 2.4, rr() * 40 - 20); }
      if (o.are > 0.02) D.arena(g, cx - w * .6, cx + w * .6, yb - h - 1.5, yb - h + 1.5, Math.round(o.are * 30), 1.2, 3);
    }
    el('path', { d: 'M' + (cx - r + 8) + ' ' + (yb - h + 5) + ' Q' + (cx - r + 14) + ' ' + (yb - 6) + ' ' + (cx - 20) + ' ' + (yb - 3), fill: 'none', stroke: '#fff', 'stroke-width': 2.4, opacity: .85, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + (cx + r - 9) + ' ' + (yb - h + 6) + ' Q' + (cx + r - 14) + ' ' + (yb - 7) + ' ' + (cx + 26) + ' ' + (yb - 3.5), fill: 'none', stroke: '#fff', 'stroke-width': 1.1, opacity: .5, 'stroke-linecap': 'round' }, g);
  };

  // ===== Imán de barra y bolsa de plástico (tumbados en la encimera) =====
  // (x, y): esquina inferior izquierda del imán. fe: gramos de limaduras pegadas directamente al imán.
  D.iman = function (g, x, y, fe, aire) {
    if (!aire) el('ellipse', { cx: x + 52, cy: y + 1, rx: 52, ry: 2.4, fill: '#141c23', opacity: .35, filter: 'url(#fS2)' }, g);
    el('rect', { x: x, y: y - 16, width: 52, height: 16, rx: 2, fill: 'url(#gRojo)' }, g);
    el('rect', { x: x + 52, y: y - 16, width: 52, height: 16, rx: 2, fill: 'url(#gAzulI)' }, g);
    el('rect', { x: x, y: y - 3.5, width: 104, height: 3.5, rx: 1.6, fill: '#0b1116', opacity: .28 }, g);
    txt(g, x + 9, y - 3.5, 'N', { 'font-size': 12, 'font-weight': 700, fill: '#fff' }); txt(g, x + 88, y - 3.5, 'S', { 'font-size': 12, 'font-weight': 700, fill: '#fff' });
    el('line', { x1: x + 2, y1: y - 14, x2: x + 102, y2: y - 14, stroke: '#fff', 'stroke-width': 1.2, opacity: .5 }, g);
    if (fe > 0.004) D.barbas(g, x, y, fe, 0);
  };
  // limaduras erizadas en los polos (siguen las líneas de campo): d = separación por la bolsa
  D.barbas = function (g, x, y, fe, d) {
    var n = Math.max(4, Math.round(fe * 30)), r = azar(5), i;
    [[x - d, -1], [x + 104 + d, 1]].forEach(function (p) {
      for (i = 0; i < n; i++) {
        var a = (r() - .5) * 2.6, l0 = r() * (5 + 2.6 * Math.sqrt(fe) * 2.4), yy = y - 8 + Math.sin(a) * 9, xx = p[0] + p[1] * (Math.cos(a) * l0 * .9);
        D.limadura(g, xx, yy, 2.4 + r() * 3.4, p[1] > 0 ? a * 57.3 : 180 - a * 57.3, i);
      }
    });
  };
  // bolsa con cierre de zip. dentro: gramos de hierro guardado; (x, y) = esquina inferior izquierda del hueco del imán
  D.bolsa = function (g, x, y, dentro, aire) {
    if (!aire) el('ellipse', { cx: x + 52, cy: y + 1, rx: 62, ry: 2.4, fill: '#141c23', opacity: .22, filter: 'url(#fS2)' }, g);
    var d = 'M' + (x - 8) + ' ' + (y - 24) + ' L' + (x + 112) + ' ' + (y - 26) + ' Q' + (x + 118) + ' ' + (y - 12) + ' ' + (x + 114) + ' ' + y + ' L' + (x - 10) + ' ' + y + ' Q' + (x - 14) + ' ' + (y - 12) + ' ' + (x - 8) + ' ' + (y - 24) + ' Z';
    el('path', { d: d, fill: '#eaf2f6', opacity: .55, stroke: '#9db1bf', 'stroke-width': 1 }, g);
    if (dentro > 0.004) D.limaduras(g, x + 52, y - 2, Math.round(dentro * 60), 44, 4 + 2 * Math.sqrt(dentro), 23);
    el('path', { d: 'M' + (x - 4) + ' ' + (y - 21) + ' L' + (x + 108) + ' ' + (y - 23), stroke: '#fff', 'stroke-width': 1.6, opacity: .9 }, g);
    el('path', { d: 'M' + (x - 7) + ' ' + (y - 24.6) + ' L' + (x + 111) + ' ' + (y - 26.6), stroke: '#6fa3c4', 'stroke-width': 2, opacity: .85, 'stroke-linecap': 'round' }, g);   // cierre
    el('path', { d: 'M' + (x + 8) + ' ' + (y - 5) + ' Q' + (x + 40) + ' ' + (y - 9) + ' ' + (x + 70) + ' ' + (y - 4), fill: 'none', stroke: '#fff', 'stroke-width': 1, opacity: .7 }, g);
  };

  // ===== Puntero láser (apunta hacia la izquierda). (x, y): punta de la lente abajo =====
  D.laser = function (g, x, y, on, aire) {
    if (!aire) el('ellipse', { cx: x + 68, cy: y + 1, rx: 58, ry: 2.2, fill: '#141c23', opacity: .35, filter: 'url(#fS2)' }, g);
    el('rect', { x: x + 8, y: y - 22, width: 120, height: 22, rx: 6, fill: 'url(#gNegro)' }, g);
    el('rect', { x: x, y: y - 18, width: 12, height: 14, rx: 2, fill: 'url(#gAcero)', stroke: '#5f6b75', 'stroke-width': .8 }, g);
    el('rect', { x: x + 88, y: y - 26, width: 18, height: 6, rx: 2, fill: on ? '#ff5a4d' : '#c0352b' }, g);
    el('line', { x1: x + 16, y1: y - 18, x2: x + 122, y2: y - 18, stroke: '#fff', 'stroke-width': 1.3, opacity: .35 }, g);
    for (var i = 0; i < 6; i++) el('line', { x1: x + 100 + i * 4, y1: y - 15, x2: x + 100 + i * 4, y2: y - 3, stroke: '#000', 'stroke-width': 1, opacity: .35 }, g);   // estriado de agarre
    el('rect', { x: x + 30, y: y - 17, width: 46, height: 12, rx: 1.5, fill: '#f2d33b' }, g);
    txt(g, x + 53, y - 7.5, i18n.t('CLASE 2'), { 'font-size': 9, 'font-weight': 700, 'text-anchor': 'middle', fill: '#14202b' });
    if (on) { el('circle', { cx: x - 1, cy: y - 11, r: 3.4, fill: '#ff3b2f', filter: 'url(#fBrillo)' }, g); el('circle', { cx: x - 1, cy: y - 11, r: 1.4, fill: '#ffd0cc' }, g); }
  };

  // ===== Placa calefactora con agitación. (cx, base). o: {mando (0-6), tp (0-6)} =====
  D.PLACA = { w: 128, alto: 58, plato: 68 };
  D.placa = function (g0, cx, base, o) {
    var w = 128, g = el('g', {}, g0), top = base - 58;
    D.sombra(g, cx, base, w + 6, .32);
    var cuerpo = 'M' + (cx - w / 2 + 10) + ' ' + base + ' Q' + (cx - w / 2) + ' ' + base + ' ' + (cx - w / 2) + ' ' + (base - 10) + ' L' + (cx - w / 2 + 3) + ' ' + (top + 8) + ' Q' + (cx - w / 2 + 4) + ' ' + top + ' ' + (cx - w / 2 + 12) + ' ' + top + ' L' + (cx + w / 2 - 12) + ' ' + top + ' Q' + (cx + w / 2 - 4) + ' ' + top + ' ' + (cx + w / 2 - 3) + ' ' + (top + 8) + ' L' + (cx + w / 2) + ' ' + (base - 10) + ' Q' + (cx + w / 2) + ' ' + base + ' ' + (cx + w / 2 - 10) + ' ' + base + ' Z';
    sombraMuro(g, cuerpo, .1, 8, -4);
    [cx - w / 2 + 14, cx + w / 2 - 28].forEach(function (x) { el('rect', { x: x, y: base - 3, width: 14, height: 4.5, rx: 1.5, fill: '#1b2126' }, g); });   // tacos de goma
    el('path', { d: cuerpo, fill: 'url(#gCarc)', stroke: '#98a4ae' }, g); el('path', { d: cuerpo, fill: 'url(#gCarcLat)' }, g);
    el('path', { d: 'M' + (cx - w / 2 + 12) + ' ' + (top + 1.5) + ' L' + (cx + w / 2 - 12) + ' ' + (top + 1.5), stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    // plato de aluminio cepillado (se oscurece un punto con el calor)
    el('rect', { x: cx - w / 2 + 4, y: top - 10, width: w - 8, height: 11, rx: 2.5, fill: 'url(#gAlu)', stroke: '#76838e', 'stroke-width': .9 }, g);
    for (var i = 0; i < 6; i++) el('line', { x1: cx - w / 2 + 8, y1: top - 8 + i * 1.6, x2: cx + w / 2 - 8, y2: top - 8 + i * 1.6, stroke: '#fff', opacity: .25, 'stroke-width': .6 }, g);
    if (o.tp > 0.3) el('rect', { x: cx - w / 2 + 4, y: top - 10, width: w - 8, height: 11, rx: 2.5, fill: '#c0452b', opacity: Math.min(.3, o.tp * .05) }, g);
    el('rect', { x: cx - w / 2 + 10, y: top + 12, width: w - 20, height: 36, rx: 5, fill: 'url(#gPanel)' }, g);
    el('rect', { x: cx - w / 2 + 11, y: top + 13, width: w - 22, height: 3, rx: 1.5, fill: '#fff', opacity: .12 }, g);
    function mando(mx, nivel, dato) {
      var k = el('g', dato ? { 'data-arr': dato, style: 'cursor:grab' } : {}, g);
      el('circle', { cx: mx, cy: top + 29, r: 19, fill: 'transparent' }, k);
      for (var j = 0; j <= 6; j++) { var b = (-210 + j * 40) * Math.PI / 180; el('circle', { cx: mx + Math.cos(b) * 15.6, cy: top + 29 + Math.sin(b) * 15.6, r: j <= nivel && nivel > 0 && dato === 'calor' ? 1.5 : 1, fill: j <= nivel && nivel > 0 && dato === 'calor' ? '#ff8a5c' : '#8793a0' }, k); }
      el('circle', { cx: mx, cy: top + 30, r: 12.5, fill: '#0c1115' }, k); el('circle', { cx: mx, cy: top + 29, r: 12, fill: 'url(#gTecla)', stroke: '#005a80', 'stroke-width': 1.8 }, k);
      for (var q = 0; q < 14; q++) { var a = q * Math.PI / 7; el('line', { x1: mx + Math.cos(a) * 9.5, y1: top + 29 + Math.sin(a) * 9.5, x2: mx + Math.cos(a) * 11.5, y2: top + 29 + Math.sin(a) * 11.5, stroke: '#8d99a3', 'stroke-width': .8 }, k); }
      var an = (-210 + nivel * 40) * Math.PI / 180; el('line', { x1: mx, y1: top + 29, x2: mx + Math.cos(an) * 8, y2: top + 29 + Math.sin(an) * 8, stroke: '#14202b', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, k);
      el('circle', { cx: mx - 3, cy: top + 25, r: 3, fill: '#fff', opacity: .55 }, k);
    }
    mando(cx - 30, o.mando || 0, 'calor'); mando(cx + 30, 0, 'agitar');
    // iconos grabados: llama (calor) y espiral (agitar)
    el('path', { d: 'M' + (cx - 30) + ' ' + (top + 8.5) + ' q-3.4 -3.6 0 -7 q.6 2.4 1.8 3.2 q.8 -1.2 .4 -2.4 q3 3 .2 6.2 Z', fill: '#e6eaee', opacity: .0 }, g);
    var led = o.mando > 0;
    if (led) el('circle', { cx: cx, cy: top + 22, r: 6, fill: '#ff3b2f', opacity: .55, filter: 'url(#fBrillo)' }, g);
    el('circle', { cx: cx, cy: top + 22, r: 3.5, fill: led ? '#ff5142' : '#5b2420', stroke: '#1a0d0b' }, g);
    if (led) el('circle', { cx: cx - 1, cy: top + 21, r: 1.1, fill: '#ffd9d4' }, g);
    txt(g, cx - 30, top + 46.5, i18n.t('CALOR'), { 'font-size': 7, 'font-weight': 700, 'letter-spacing': .6, 'text-anchor': 'middle', fill: '#c9d2d9' });
    txt(g, cx + 30, top + 46.5, i18n.t('AGITAR'), { 'font-size': 7, 'font-weight': 700, 'letter-spacing': .6, 'text-anchor': 'middle', fill: '#c9d2d9' });
    return g;
  };
  // vapor sobre la cápsula: fuerza 0-1, t en segundos
  D.vapor = function (g, cx, y, fuerza, t) {
    for (var i = 0; i < 5; i++) {
      var f = ((t * .45 + i * .2) % 1), x = cx - 34 + i * 17 + Math.sin(t * 1.7 + i * 2.1) * 7, yy = y - 6 - f * 96, r = 9 + f * 16;
      el('ellipse', { cx: n2(x + Math.sin(f * 5 + i) * 8), cy: n2(yy), rx: n2(r * .8), ry: n2(r), fill: '#fff', opacity: n2(Math.max(0, fuerza * .5 * Math.sin(f * Math.PI))), filter: 'url(#fVapor)' }, g);
    }
  };

  // ===== Gradilla de haya con un tubo de agua con unas gotas de leche (referencia del efecto Tyndall) =====
  D.TUBO = { tr: 15, th: 196, liq: 118 };
  D.tubo = function (g0, cx, apoyo, clip) {
    var g = el('g', {}, g0), tb = apoyo - 8, th = 196, tr = 15;
    D.sombra(g, cx, apoyo, 76, .28);
    var tubo = 'M' + (cx - tr) + ' ' + (tb - th) + ' L' + (cx - tr) + ' ' + (tb - tr) + ' A' + tr + ' ' + tr + ' 0 0 0 ' + (cx + tr) + ' ' + (tb - tr) + ' L' + (cx + tr) + ' ' + (tb - th);
    var cp = el('clipPath', { id: clip }, g); el('path', { d: tubo + ' Z' }, cp);
    [cx - 33, cx + 29].forEach(function (x) { el('rect', { x: x, y: apoyo - 96, width: 4, height: 96, fill: 'url(#gHaya)', stroke: '#8a5f2e', 'stroke-width': .6 }, g); });   // patas (detrás del tubo)
    var gi = el('g', { 'clip-path': 'url(#' + clip + ')' }, g);
    el('rect', { x: cx - tr, y: tb - 118, width: 2 * tr, height: 118, fill: 'url(#gLeche)' }, gi);
    el('line', { x1: cx - tr, y1: tb - 118, x2: cx + tr, y2: tb - 118, stroke: '#a8b8c3', 'stroke-width': 1.2 }, gi);
    var haz = el('g', { id: 'haz-tubo' }, gi);   // aquí se pinta el haz del láser
    el('path', { d: tubo, fill: 'url(#gVidrio)', opacity: .8 }, g);
    el('path', { d: tubo, fill: 'none', stroke: '#4f6d82', 'stroke-width': 1.4 }, g);
    el('rect', { x: cx - tr - 2.5, y: tb - th - 4, width: 2 * tr + 5, height: 6, rx: 3, fill: '#e8f1f6', stroke: '#4f6d82', 'stroke-width': 1.1 }, g);
    el('line', { x1: cx - tr + 5, y1: tb - th + 8, x2: cx - tr + 5, y2: tb - 24, stroke: '#fff', 'stroke-width': 2.4, opacity: .8, 'stroke-linecap': 'round' }, g);
    [[apoyo - 96, 10], [apoyo - 34, 10]].forEach(function (q) {   // listones de haya
      el('rect', { x: cx - 36, y: q[0], width: 72, height: q[1], rx: 2, fill: 'url(#gHaya)', stroke: '#8a5f2e', 'stroke-width': .8 }, g);
      el('line', { x1: cx - 34, y1: q[0] + 2, x2: cx + 34, y2: q[0] + 2, stroke: '#f3dcb6', 'stroke-width': 1, opacity: .8 }, g);
      el('path', { d: 'M' + (cx - 30) + ' ' + (q[0] + 6) + ' q14 -2.4 28 0 t30 0', fill: 'none', stroke: '#a8773f', 'stroke-width': .5, opacity: .6 }, g);   // veta
    });
    el('rect', { x: cx - 22, y: tb - 170, width: 44, height: 22, rx: 2, fill: '#fdfdfb', stroke: '#c9d0d5' }, g);
    txt(g, cx, tb - 154, i18n.t('leche'), { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 650, fill: '#14202b' });
    return haz;
  };

  // ===== Papel de filtro =====
  // dentro del embudo: cono. (cx, ey) = unión del cono del embudo con el vástago
  D.PAPEL = { R: 48, h: 47 };
  D.papelCono = function (g, cx, ey, humedo) {
    var boca = ey - 61, R = 60, pp = 'M' + (cx - R + 12) + ' ' + (boca + 10) + ' L' + cx + ' ' + (ey - 4) + ' L' + (cx + R - 12) + ' ' + (boca + 10) + ' Z';
    el('path', { d: pp, fill: 'url(#gPapelF)', stroke: '#b7bdb6', 'stroke-width': 1 }, g);
    if (humedo) el('path', { d: pp, fill: '#9aa79f', opacity: .22 }, g);
    el('path', { d: 'M' + (cx - 10) + ' ' + (boca + 10) + ' L' + cx + ' ' + (ey - 4) + ' M' + (cx + 22) + ' ' + (boca + 10) + ' L' + (cx + 2) + ' ' + (ey - 6), stroke: '#c8cec6', 'stroke-width': 1 }, g);
  };
  // abierto sobre el plato de la placa, con la arena encima. o: {m: {are, sal, fe}, agua (0-1 de humedad), quemado (0-1)}
  D.papelAbierto = function (g, cx, yv, o) {
    el('path', { d: 'M' + (cx - 52) + ' ' + (yv - 5) + ' L' + (cx + 52) + ' ' + (yv - 5) + ' L' + (cx + 44) + ' ' + yv + ' L' + (cx - 44) + ' ' + yv + ' Z', fill: 'url(#gPapelF)', stroke: '#b7bdb6', 'stroke-width': .8 }, g);
    if (o.agua > 0.02) el('path', { d: 'M' + (cx - 40) + ' ' + (yv - 5) + ' L' + (cx + 40) + ' ' + (yv - 5) + ' L' + (cx + 36) + ' ' + yv + ' L' + (cx - 36) + ' ' + yv + ' Z', fill: '#8c9a92', opacity: Math.min(.4, o.agua * .4) }, g);
    if (o.quemado > 0.02) { el('path', { d: 'M' + (cx - 52) + ' ' + (yv - 5) + ' l10 0 l-3 5 l-5 0 Z M' + (cx + 52) + ' ' + (yv - 5) + ' l-10 0 l3 5 l5 0 Z', fill: '#7a4a1e', opacity: Math.min(.85, o.quemado) }, g); }
    el('line', { x1: cx - 2, y1: yv - 5, x2: cx, y2: yv, stroke: '#c8cec6', 'stroke-width': 1 }, g);
    D.monton(g, cx, yv - 5.5, o.m, 41, o.agua);
  };
})();

// Práctica «Mezclas: disolver, saturar y separar» · simulaciencia.es
// Banco de laboratorio en SVG a una sola escala (2 px/mm), vista frontal ortográfica.
// Sin ruido oculto: las masas finales salen de lo que de verdad pasa en el banco (limaduras que
// quedan en la mezcla, sal sin disolver, arena en el vaso, papel que rebosa, sal que salta…).
(function () {
  'use strict';
  const D = window.BANCO, el = D.el, txt = D.txt, LAB = window.LAB;
  const W = 946, H = 692, APOYO = 552, CANTO = APOYO + 12, FRENTE = APOYO + 11;
  const MCX = 46, BCX = 262, PLATO = APOYO - 133, VCX = 494, ECX = 628, PCX = 764, LCX = 887;
  const VTOP = APOYO - 140, EY = APOYO - 197, BOCA = EY - 61, EYV = APOYO - 91;      // embudo: sobre el erlenmeyer o apoyado en el vaso
  const PLACA_Y = APOYO - 68;                                                         // plato de la placa
  const PICO = { x: -57, y: -142 }, T_EMB = { x: ECX - 15, y: BOCA - 32 };            // pico del vaso y dónde se apoya para verter
  const PX_ML = 93.84;                                                                // px² de alzado por mL en el vaso (Ø int. 46 mm)
  const VID_M = 28.36, CAP_M = 41.37, IMAN_M = 58.4, BOLSA_M = 2.1;                   // g
  const SOL = window.SOLUBILIDAD, PAPEL_ML = 14.2, CAP_ML = D.CAPSULA.cap, PELICULA = 0.8;
  const BOLX = 104, IMX = 232, VIDX = 414, VARX = [500, 700], LASX = 812;             // sitios de reposo en el frente de la encimera
  const LUPA = { x: 470, y: 170, r: 100, z: 5 };
  const LAV_PUNTA = { x: -86, y: -292 };

  // ===== Utilidades =====
  const $ = s => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const vaciar = g => { while (g.firstChild) g.removeChild(g.firstChild); };
  const DEC = i18n.lang === 'en' ? '.' : ',';
  const coma = (v, d) => v.toFixed(d).replace('.', DEC).replace('-', '−');
  const g2 = v => coma(v, 2) + ' g';
  function num(s) { s = String(s).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-'); if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN; return parseFloat(s); }
  const comp = (are, sal, fe) => ({ are: are || 0, sal: sal || 0, salR: 0, fe: fe || 0, agua: 0 });
  const masa = c => c.are + c.sal + c.salR + c.fe + c.agua;
  function mover(de, a, f) { ['are', 'sal', 'salR', 'fe', 'agua'].forEach(k => { const q = de[k] * f; de[k] -= q; a[k] += q; }); }

  // ===== Estado =====
  const P = new URLSearchParams(location.search);
  const st = { nivel: P.get('nivel') === 'libre' ? 'libre' : 'guiada', curso: P.get('curso') === '2' ? 2 : 3, mez: null, zona: 'pesar', fijo: P.get('fijo') === '1' };
  (function () {
    const m = (P.get('mezcla') || '').toUpperCase();
    if (m && !P.get('nivel') && MEZCLAS.libre[+m]) st.nivel = 'libre';
    if (st.nivel === 'guiada') st.mez = MEZCLAS.guiada[m] ? m : 'P1';
    else st.mez = MEZCLAS.libre[+m] ? String(+m) : '1';
    if (st.fijo && m && !(MEZCLAS.guiada[m] || MEZCLAS.libre[+m])) st.fijo = false;
  })();
  const guiada = () => st.nivel === 'guiada';
  function datos() { const d = guiada() ? MEZCLAS.guiada[st.mez] : MEZCLAS.libre[st.mez]; return { fe: d[0], are: d[1], sal: d[2], tot: d[0] + d[1] + d[2] }; }
  const nombreMez = (id, nivel) => (nivel || st.nivel) === 'guiada' ? i18n.t("Mezcla {0}", { 0: id }) : i18n.t('Mezcla n.º {0}', { 0: id });
  const aguaPeor = () => (datos().are + datos().sal) / SOL;                 // mL si todo lo que no es hierro fuera sal
  const aguaGuion = () => Math.ceil(aguaPeor() / 10) * 10;                    // la que da el guion en 2.º ESO
  const movil = window.matchMedia('(max-width:900px)');

  let lab, cu, drag = null, tSim = 0;
  function reiniciarLab() {
    const d = datos(); drag = null;
    lab = {
      epi: false, bal: { on: false, tara: 0 },
      frasco: comp(d.are, d.sal, d.fe),
      vid: { en: 'plato', c: comp(), dePapel: false },
      cap: { en: 'placa', vol: 0, sal: 0, are: 0, hum: 0 },
      iman: { en: 'mesa', bolsa: false, feB: 0, feN: 0, rascado: false },
      bolsa: { dentro: 0 },
      vaso: { c: comp(), salD: 0, vw: 0, susp: 0, reposo: 0, vertido: false, decanto: 0, aguaEchada: 0 },
      varilla: 'vaso', agita: 0,
      emb: { en: 'erlen', papel: true, pool: 0, poolSal: 0, c: comp(), rebosado: 0, enjAgua: 0, gota: 0 },
      papel: { en: 'embudo', c: comp(), pegado: comp(), agua0: 1, quemado: 0 },
      erl: { vol: 0, sal: 0, are: 0 },
      placa: { mando: 0, tp: 0, min: 0, minEvap: 0 },
      lav: 420, saltado: 0, motas: [], laser: { en: 'mesa', tubo: 0, filt: 0, visto: null },
      visor: { x: BCX - 60, y: PLATO - 14 }, mirada: 0,
      anim: null, chorro: null, snap: {}, tubo: false, avisos: {}
    };
  }

  // ===== SVG y capas =====
  const svg = $('#svg');
  D.defs(svg);
  const gFondo = el('g', { id: 'fondo' }, svg), escena = el('g', { id: 'escena' }, svg), capaMano = el('g', { id: 'mano' }, svg);
  const capaLupa = el('g', {}, svg), capaZonas = el('g', {}, svg), capaVisor = el('g', {}, svg);
  function dibujarFondo() {
    vaciar(gFondo);
    LAB.fondoDisolucion(gFondo, { placas: [{ x: MCX, texto: lab.tubo ? i18n.t("Tubo") : i18n.t("Mezcla") }, { x: BCX, texto: i18n.t("Balanza · división 0,01 g") }, { x: VCX, texto: i18n.t("Vaso") }, { x: ECX, texto: i18n.t("Filtrado") }, { x: PCX, texto: i18n.t("Placa") }, { x: LCX, texto: i18n.t("Agua") }] });
    D.tabla(gFondo, 18, 18);
  }
  // Piezas: cada una es un <g> que solo se redibuja cuando cambia su firma; moverla es cambiar su transform
  const ORDEN = ['frasco', 'balanza', 'placa', 'erlLiq', 'erlen', 'vasoLiq', 'vaso', 'varilla', 'embudo', 'capsula', 'vapor', 'papel', 'vidrio', 'lavador', 'bolsa', 'iman', 'laser', 'efectos'];
  const piezas = {};
  ORDEN.forEach((id, i) => { piezas[id] = { g: el('g', { 'data-p': id }, escena), firma: null, i: i }; });
  function pieza(id, firma, enMano, fn, tr) {
    const p = piezas[id], dest = enMano ? capaMano : escena;
    if (p.g.parentNode !== dest) {
      if (enMano) capaMano.appendChild(p.g);
      else { let sig = null; for (let j = p.i + 1; j < ORDEN.length && !sig; j++) if (piezas[ORDEN[j]].g.parentNode === escena) sig = piezas[ORDEN[j]].g; escena.insertBefore(p.g, sig); }
    }
    firma = String(firma);
    if (p.firma !== firma) { vaciar(p.g); if (fn) fn(p.g); p.firma = firma; }
    const t = tr || ''; if (p.tr !== t) { p.g.setAttribute('transform', t); p.tr = t; }
  }
  const tras = (x, y) => 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')';

  // ===== Geometría de líquidos inclinados =====
  // Recorta un polígono con la horizontal y = yL (se queda lo de abajo) y devuelve área y polígono
  function bajo(poly, yL) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], ia = a[1] >= yL, ib = b[1] >= yL;
      if (ia) out.push(a);
      if (ia !== ib) { const t = (yL - a[1]) / (b[1] - a[1]); out.push([a[0] + t * (b[0] - a[0]), yL]); }
    }
    return out;
  }
  function area(p) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }
  function nivelDe(poly, A) {   // altura de la superficie para que el área mojada sea A
    let lo = Infinity, hi = -Infinity; poly.forEach(q => { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); });
    for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (area(bajo(poly, m)) > A) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const girar = (q, ang, o, d) => { const c = Math.cos(ang), s = Math.sin(ang), x = q[0] - o.x, y = q[1] - o.y; return [d.x + x * c - y * s, d.y + x * s + y * c]; };
  const VASO_INT = [[-46, -140], [46, -140], [46, -8], [-46, -8]];
  // vaso apoyado por el pico en T_EMB e inclinado ang grados: interior en coordenadas del banco
  function vasoInclinado(ang) { const a = -ang * Math.PI / 180; return { poly: VASO_INT.map(q => girar(q, a, PICO, T_EMB)), yPico: girar([-50, -140], a, PICO, T_EMB)[1] }; }
  function capVaso(ang) { const v = vasoInclinado(ang); return area(bajo(v.poly, v.yPico)) / PX_ML; }
  // Erlenmeyer: perfil interior y tabla volumen ↔ área de alzado (se saca de la pieza de la biblioteca)
  const ERL = (function () {
    const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), g = LAB.erlenmeyerMezclas(tmp, { x: 0, y: 0 }), L = g._lab, izq = [], der = [], tab = [];
    let v = 0, A = 0;
    for (let y = -5; y >= -210; y -= 1) { const r = L.rInt(y); izq.push([-r, y]); der.unshift([r, y]); const rm = r / 2; v += Math.PI * rm * rm * 0.5 / 1000; A += 2 * r; tab.push([v, A]); }
    const areaDe = mL => { for (let i = 0; i < tab.length; i++) if (tab[i][0] >= mL) return tab[i][1]; return tab[tab.length - 1][1]; };
    return { poly: izq.concat(der), nivel: L.nivel, rInt: L.rInt, yBoca: L.yBoca, areaDe: areaDe, max: tab[tab.length - 1][0] };
  })();

  // ===== Lecturas y medidas =====
  const contVid = () => masa(lab.vid.c);
  const contCap = () => lab.cap.sal + lab.cap.are + lab.cap.vol + lab.cap.hum;
  function masaPlato() {
    let m = 0;
    if (lab.vid.en === 'plato') { m += VID_M + contVid(); if (lab.iman.en === 'vidrio') m += BOLSA_M + lab.iman.feB + (lab.iman.bolsa ? IMAN_M : 0); }
    if (lab.cap.en === 'plato') m += CAP_M + contCap();
    return m;
  }
  const lectura = () => Math.round((masaPlato() - lab.bal.tara) * 100) / 100;
  const retenido = () => 0.4 + 0.25 * (lab.emb.c.are + lab.emb.c.sal);          // mL que no escurren del papel y la arena
  const capPapel = () => Math.max(3, PAPEL_ML - 0.3 * (lab.emb.c.are + lab.emb.c.sal));
  const turbio = () => lab.erl.are > 0.02;
  const filtradoHecho = () => lab.vaso.vertido && lab.erl.vol > 5 && lab.vaso.vw <= 1.3 && lab.emb.pool <= retenido() + 0.3;
  const todoEvaporado = () => lab.erl.vol < 0.6 && lab.cap.vol < 0.05 && lab.cap.sal > 0.05;

  // ===== Dibujo de cada pieza =====
  function dibVaso(g, ang) {
    const v = lab.vaso, c = v.c, r = D.azar(11), k = clamp(ang / 60, 0, 1), hs = (2 + c.are * 1.25) * (1 + 1.6 * k), alto = Math.max(0, v.vw * 1.02 - 2);
    LAB.vasoDisolucion(g, { x: 0, y: 0, agua: ang < 3 ? v.vw : 0, soluto: 0, varilla: false });
    const idc = 'cVa' + (++nClip), cpv = el('clipPath', { id: idc }, g); el('path', { d: 'M-46 -140 L46 -140 L46 -12 Q46 -8 42 -8 L-42 -8 Q-46 -8 -46 -12 Z' }, cpv);
    const gi = el('g', { opacity: .93, 'clip-path': 'url(#' + idc + ')' }, g), nA = Math.min(620, Math.round(c.are * 50)), nS = Math.round(c.sal * 5.5), nF = Math.round(c.fe * 60);
    const sitio = () => { const u = r(), w = r(), ux = r(), uy = r(), pe = Math.pow(r(), .5); const xs = -44 + 88 * u * (1 - .68 * k), ys = -9 - Math.pow(w, 1.4) * hs * (1 - .55 * k * u); const s = alto > 3 ? clamp(v.susp * 1.6 - pe * .6, 0, 1) : 0; return [xs + ((-43 + 86 * ux) - xs) * s, ys + ((-10 - uy * alto) - ys) * s]; };
    for (let i = 0; i < nA; i++) { const q = sitio(); D.grano(gi, q[0], q[1], 1.7 * (.6 + r() * .8), i, r() * 180); }
    if (c.are > 0.3 && v.vw > 1) el('rect', { x: -45, y: -9 - hs, width: 90 * (1 - .6 * k), height: hs + 1, fill: '#4a3820', opacity: .2 * (1 - v.susp) }, gi);
    for (let i = 0; i < nF; i++) { const q = sitio(); D.limadura(gi, q[0], q[1], 2 + r() * 3, r() * 180, i); }
    for (let i = 0; i < nS; i++) { const u = r() * 2 - 1; D.salCubo(gi, u * 40 * (1 - .5 * k) - 20 * k, -9 - hs - r() * 3.5 * (1 - u * u), 1.8 + r() * 1.8, r() * 50 - 25); }
    if (v.susp > 0.05 && v.vw > 2 && ang < 3) el('rect', { x: -46, y: -8 - v.vw * 1.02, width: 92, height: v.vw * 1.02, fill: '#b89c6a', opacity: .22 * v.susp }, gi);
    if (v.vw > 1 && ang < 3 && nA + nS > 0) el('rect', { x: -46, y: -9 - hs - 5, width: 92, height: hs + 6, fill: '#cfe4f1', opacity: .16 }, gi);
    el('line', { x1: -41, y1: -26, x2: -41, y2: -12, stroke: '#fff', 'stroke-width': 2, opacity: .5, 'stroke-linecap': 'round' }, g);
  }
  function liquido(g, poly, yL, color) {
    const p = bajo(poly, yL); if (p.length < 3) return;
    const d = 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L') + ' Z';
    let x1 = Infinity, x2 = -Infinity; p.forEach(q => { if (Math.abs(q[1] - yL) < .6) { x1 = Math.min(x1, q[0]); x2 = Math.max(x2, q[0]); } });
    el('path', { d: d, fill: color || '#a9cde4', opacity: .6 }, g); el('path', { d: d, fill: 'url(#gAgua)', opacity: .5 }, g);
    if (x2 > x1) { el('line', { x1: x1, y1: yL, x2: x2, y2: yL, stroke: '#5f93b5', 'stroke-width': 1.3 }, g); el('line', { x1: x1 + 8, y1: yL + 2.6, x2: x2 - 8, y2: yL + 2.6, stroke: '#fff', 'stroke-width': 1, opacity: .7 }, g); }
  }
  function dibEmbudo(g) {
    const e = lab.emb, c = e.c;
    if (e.papel) {
      D.papelCono(g, 0, 0, e.pool > 0.3 || c.are > 0.1);
      const hT = D.PAPEL.h, yA = -4, cap = capPapel(), solido = 0.3 * (c.are + c.sal), hs = hT * Math.cbrt(clamp(solido / PAPEL_ML, 0, 1));
      const hl = hT * Math.cbrt(clamp((solido + Math.max(0, e.pool - retenido() * .6)) / PAPEL_ML, 0, 1.25));
      if (e.pool > retenido() + 0.25) {   // líquido sobre la arena
        const xl = 48 * hl / hT, yl = yA - hl;
        el('path', { d: 'M' + (-xl) + ' ' + yl + ' L0 ' + yA + ' L' + xl + ' ' + yl + ' Z', fill: e.pool > cap - .2 ? '#93bcd8' : '#a9cde4', opacity: .55 }, g);
        el('line', { x1: -xl, y1: yl, x2: xl, y2: yl, stroke: '#6f9fbf', 'stroke-width': 1.2 }, g);
      }
      if (solido > 0.02) {
        const xs = 48 * hs / hT, id = 'cAr' + (++nClip), cp = el('clipPath', { id: id }, g); el('path', { d: 'M' + (-xs) + ' ' + (yA - hs) + ' L0 ' + yA + ' L' + xs + ' ' + (yA - hs) + ' Z' }, cp);
        const ga = el('g', { 'clip-path': 'url(#' + id + ')' }, g), r = D.azar(23);
        el('rect', { x: -xs, y: yA - hs, width: 2 * xs, height: hs, fill: '#a98857' }, ga);
        D.arena(ga, -xs, xs, yA - hs, yA, Math.round(c.are * 26) + 6, 1.6, 23);
        el('rect', { x: -xs, y: yA - hs, width: 2 * xs, height: hs, fill: '#4a3820', opacity: .22 }, ga);
        for (let i = 0; i < Math.round(c.sal * 6); i++) D.salCubo(ga, (r() * 2 - 1) * xs * .7, yA - hs + 2 + r() * hs * .5, 2 + r() * 1.8, r() * 50 - 25);
        for (let i = 0; i < Math.round(c.fe * 50); i++) D.limadura(ga, (r() * 2 - 1) * xs * .7, yA - hs + 2 + r() * hs * .7, 2 + r() * 3, r() * 180, i);
      }
      if (e.rebosado > 0.3) el('path', { d: 'M-50 -52 L-6 -2 L-5.4 30 M50 -52 L6 -2 L5.4 30', fill: 'none', stroke: '#b7a37a', 'stroke-width': 2, opacity: .7 }, g);   // reguero turbio entre el papel y el vidrio
    }
    LAB.embudoDisolucion(g, { x: 0, y: 0 });
  }
  let nClip = 0;
  function dibVidrio(g, aire) {
    D.monton(g, 0, -3.5, lab.vid.c, 31, lab.vid.c.agua / Math.max(.3, lab.vid.c.are * .25));
    LAB.vidrioRelojDisolucion(g, { x: 0, y: 0, soluto: 0, enElAire: aire });
  }
  function dibGafas(g) {
    const on = lab.epi, k = el('g', { 'data-tecla': 'epi', role: 'button', tabindex: 0, 'aria-pressed': on, 'aria-label': on ? i18n.t("Quitarse las gafas") : i18n.t("Ponerse las gafas"), style: 'cursor:pointer' }, g), w = on ? 170 : 184;
    el('rect', { x: 14, y: 292, width: w, height: 32, rx: 16, fill: on ? '#f0faf4' : '#fff', 'fill-opacity': .95, stroke: on ? '#b9dcc8' : '#005a80', 'stroke-width': on ? 1 : 2 }, k);
    el('path', { d: 'M29 301h22v4c0 3-2 5-5 5-2.5 0-3.5-2-6-2s-3.5 2-6 2c-3 0-5-2-5-5z', fill: 'none', stroke: on ? '#17663f' : '#005a80', 'stroke-width': 2 }, k);
    txt(k, 62, 313.5, on ? i18n.t("Gafas puestas") : i18n.t("Ponte las gafas"), { 'font-size': 15, 'font-weight': 650, fill: on ? '#17663f' : '#005a80' });
  }

  // ===== Posiciones de lo que se mueve =====
  const enMano = k => drag && drag.mov && drag.tipo === k;
  const pos = (k, x0, y0) => enMano(k) ? { x: x0 + drag.x - drag.x0, y: y0 + drag.y - drag.y0 } : { x: x0, y: y0 };
  function sitioVid() { return lab.vid.en === 'plato' ? { x: BCX, y: PLATO } : { x: VIDX, y: FRENTE + 1 }; }
  function sitioCap() { return lab.cap.en === 'plato' ? { x: BCX, y: PLATO } : lab.cap.en === 'mesa' ? { x: VIDX, y: FRENTE + 1 } : { x: PCX, y: PLACA_Y }; }
  function sitioIman() { const i = lab.iman; if (i.en === 'vidrio') { const s = sitioVid(); return { x: s.x - 52, y: s.y - 8 }; } return { x: i.bolsa ? BOLX : IMX, y: FRENTE }; }
  const sitioEmb = () => lab.emb.en === 'erlen' ? { x: ECX, y: EY } : { x: VCX, y: EYV };

  // ===== Dibujar =====
  function dibujar() {
    const now = tSim, a = lab.anim, v = lab.vaso, e = lab.emb, c = lab.cap, im = lab.iman;
    // frasco de la mezcla o gradilla con el tubo
    if (lab.tubo) pieza('frasco', 'tubo', false, g => { D.tubo(g, MCX, APOYO, 'cTubo'); });
    else {
      const f = lab.frasco, pf = pos('frasco', MCX, APOYO); let tr = tras(pf.x - MCX, pf.y - APOYO);
      if (a && a.tipo === 'volcarFrasco') { const u = Math.sin(Math.PI * clamp((now - a.t0) / a.dur, 0, 1)); tr = tras(BCX + 78 - MCX, PLATO - 128 - APOYO + 100) + ' rotate(' + (-118 * Math.min(1, u * 1.5)).toFixed(1) + ' ' + MCX + ' ' + (APOYO - 100) + ')'; }
      pieza('frasco', 'f' + masa(f).toFixed(2) + enMano('frasco'), enMano('frasco') || (a && a.tipo === 'volcarFrasco'), g => { if (!enMano('frasco') && !a) D.sombra(g, MCX, APOYO, 80, .26); D.frasco(g, MCX, APOYO, { id: st.mez, m: f, clip: 'cMu' }); }, tr);
    }
    pieza('balanza', [lab.bal.on, lectura(), lab.bal.tara !== 0, lab.epi].join(), false, g => { LAB.balanzaDisolucion(g, { x: BCX, y: APOYO, lectura: lectura(), encendida: lab.bal.on, tarada: lab.bal.tara !== 0, textos: { 'Máx 200 g': i18n.t('Máx 200 g'), TARA: i18n.t('TARA'), 'Encender o apagar la balanza': i18n.t('Encender o apagar la balanza'), 'Tarar la balanza': i18n.t('Tarar la balanza') } }); dibGafas(g); });
    pieza('placa', [lab.placa.mando, Math.round(lab.placa.tp * 2)].join(), false, g => { D.placa(g, PCX, APOYO, lab.placa); });
    // erlenmeyer (en su sitio o volcándose en la cápsula)
    let trE = tras(ECX, APOYO), erlMano = enMano('erlen'), ang = 0;
    if (erlMano) trE = tras(ECX + drag.x - drag.x0, APOYO + Math.min(0, drag.y - drag.y0));
    if (a && a.tipo === 'trasvase') {
      const u = clamp((now - a.t0) / a.dur, 0, 1), k = Math.min(1, u * 4, (1 - u) * 4); ang = 100 * k;
      const lx = PCX - 30, ly = PLACA_Y - 44, px = a.de.x + (lx - 22 - a.de.x) * k, py = a.de.y + (ly + 210 - a.de.y) * k;   // el labio derecho (22, −210) va a (lx, ly)
      trE = tras(px, py) + ' rotate(' + ang.toFixed(1) + ' 22 -210)'; erlMano = true;
      const o = { x: 22, y: -210 }, dd = { x: px + 22, y: py - 210 }, poly = ERL.poly.map(q => girar(q, ang * Math.PI / 180, o, dd)), A = ERL.areaDe(lab.erl.vol), yL = Math.max(nivelDe(poly, A), dd.y + 1);
      pieza('erlLiq', 'l' + ang.toFixed(1) + lab.erl.vol.toFixed(1), true, g => { liquido(g, poly, yL, turbio() ? '#c3bb9a' : null); if (k >= 1 && lab.erl.vol > 0.1) el('path', { d: 'M' + (dd.x + 2) + ' ' + (dd.y + 2) + ' Q' + (dd.x + 8) + ' ' + (dd.y + 10) + ' ' + (dd.x + 9) + ' ' + (PLACA_Y - 26), fill: 'none', stroke: '#8fc0de', 'stroke-width': 3.2, 'stroke-linecap': 'round', opacity: .85 }, g); });
    } else pieza('erlLiq', '', false, null);
    pieza('erlen', [ang ? 0 : lab.erl.vol.toFixed(1), turbio(), lab.erl.vol < 0.6 && lab.erl.sal + lab.cap.sal > 0.1].join(), erlMano, g => { LAB.erlenmeyerMezclas(g, { x: 0, y: 0, volumen: ang ? 0 : lab.erl.vol, color: turbio() ? '#c9c2a0' : '#b7d6ea', gotas: lab.erl.vol < 0.6 && lab.cap.sal > 0.1 }); }, trE);
    // vaso: en su sitio, llevado en la mano o apoyado por el pico en el embudo
    const vm = enMano('vaso'), pin = vm && drag.pin;
    let trV = tras(VCX, APOYO), angV = 0;
    if (pin) { angV = drag.ang; trV = tras(T_EMB.x, T_EMB.y) + ' rotate(' + (-angV).toFixed(1) + ') ' + tras(-PICO.x, -PICO.y); }
    else if (vm) trV = tras(VCX + drag.x - drag.x0, APOYO + Math.min(0, drag.y - drag.y0));
    else if (a && a.tipo === 'volverVaso') { const u = 1 - Math.pow(1 - clamp((now - a.t0) / a.dur, 0, 1), 3); trV = tras(a.de.x + (VCX - a.de.x) * u, a.de.y + (APOYO - a.de.y) * u); }
    if (pin && angV >= 3 && v.vw > 0.05) {
      const vi = vasoInclinado(angV), yL = Math.max(nivelDe(vi.poly, v.vw * PX_ML), vi.yPico);
      pieza('vasoLiq', 'v' + angV.toFixed(1) + v.vw.toFixed(1), true, g => { liquido(g, vi.poly, yL, v.susp > .2 ? '#c2b894' : null); });
    } else pieza('vasoLiq', '', false, null);
    pieza('vaso', [v.vw.toFixed(1), v.c.are.toFixed(2), v.c.sal.toFixed(2), v.c.fe.toFixed(2), v.susp.toFixed(2), Math.round(angV)].join(), vm || !!(a && a.tipo === 'volverVaso'), g => dibVaso(g, angV), trV);
    // varilla: apoyada en el vaso, tumbada en la mesa o removiendo
    const vr = lab.varilla, vrm = enMano('varilla');
    pieza('varilla', vrm ? 'm' + drag.x.toFixed(0) + ',' + drag.y.toFixed(0) : vr, vrm, g => {
      if (vrm) { const dentro = Math.abs(drag.x - VCX) < 60 && drag.y < APOYO - 20 && !vm, xb = dentro ? clamp(drag.x - 30, VCX - 40, VCX + 40) : drag.x - 60, yb = dentro ? APOYO - 14 : drag.y + 150; LAB.varillaDisolucion(g, { xa: xb, ya: yb, xb: drag.x + 14, yb: drag.y - 40 }); }
      else if (vr === 'vaso') LAB.varillaDisolucion(g, { xa: VCX - 30, ya: APOYO - 14, xb: VCX + 58, yb: APOYO - 200 });
      else LAB.varillaDisolucion(g, { xa: VARX[0], ya: FRENTE - 3, xb: VARX[1], yb: FRENTE - 3 });
    });
    // embudo con su papel
    const pe = pos('embudo', sitioEmb().x, sitioEmb().y);
    pieza('embudo', [e.papel, e.pool.toFixed(1), e.c.are.toFixed(2), e.c.sal.toFixed(2), e.c.fe.toFixed(2), e.rebosado > .3].join(), enMano('embudo'), dibEmbudo, tras(pe.x, pe.y));
    // cápsula
    const pc = pos('capsula', sitioCap().x, sitioCap().y);
    pieza('capsula', [c.vol.toFixed(1), c.sal.toFixed(2), c.are.toFixed(2), c.hum > .03, enMano('capsula')].join(), enMano('capsula'), g => D.capsula(g, 0, 0, { vol: c.vol, sal: c.sal, are: c.are, hum: c.hum, aire: enMano('capsula') }), tras(pc.x, pc.y));
    const evap = c.en === 'placa' && c.vol + c.hum > 0.01 && lab.placa.tp > 0.8 && !enMano('capsula');
    pieza('vapor', evap ? 't' + Math.round(now * 30) : '', false, evap ? g => D.vapor(g, PCX, PLACA_Y - 26, clamp(lab.placa.tp / 5, .2, 1), now) : null);
    // papel fuera del embudo: abierto sobre la placa (o en la mano)
    const pp = lab.papel;
    if (pp.en === 'placa' || enMano('papel')) { const q = enMano('papel') ? { x: drag.x, y: drag.y + 10 } : { x: PCX, y: PLACA_Y }; pieza('papel', [masa(pp.c).toFixed(2), pp.c.agua.toFixed(1), pp.quemado.toFixed(1), masa(pp.pegado).toFixed(2), enMano('papel') && drag.de].join(), enMano('papel'), g => { if (enMano('papel') && drag.de === 'embudo') { D.papelCono(g, 0, 40, true); } else D.papelAbierto(g, 0, 0, { m: pp.en === 'placa' && !masa(pp.c) ? pp.pegado : pp.c, agua: pp.c.agua / pp.agua0, quemado: pp.quemado }); }, tras(q.x, q.y)); }
    else pieza('papel', '', false, null);
    // vidrio de reloj
    const pv = pos('vidrio', sitioVid().x, sitioVid().y); let trVi = tras(pv.x, pv.y);
    if (a && a.tipo === 'volcarVidrio') { const u = Math.sin(Math.PI * clamp((now - a.t0) / a.dur, 0, 1)); trVi = tras(VCX - 46, VTOP - 30) + ' rotate(' + (38 * u).toFixed(1) + ')'; }
    pieza('vidrio', [lab.vid.en, masa(lab.vid.c).toFixed(3), lab.vid.c.fe.toFixed(3), lab.vid.c.agua.toFixed(1), enMano('vidrio')].join(), enMano('vidrio') || !!(a && a.tipo === 'volcarVidrio'), g => dibVidrio(g, enMano('vidrio')), trVi);
    // frasco lavador
    const lm = enMano('lavador'), pl = pos('lavador', LCX, APOYO), tip = { x: pl.x + LAV_PUNTA.x, y: pl.y + LAV_PUNTA.y }, ch = lab.chorro;
    pieza('lavador', Math.round(lab.lav / 5), lm, g => LAB.frascoLavadorDisolucion(g, { x: 0, y: 0, agua: lab.lav, textos: { AGUA: i18n.t('AGUA'), destilada: i18n.t('destilada') } }), tras(pl.x, pl.y) + (ch ? ' rotate(-16 ' + LAV_PUNTA.x + ' ' + LAV_PUNTA.y + ')' : ''));
    // bolsa e imán
    const si = sitioIman(), pi = pos('iman', si.x, si.y), bm = enMano('bolsa'), pb = im.bolsa ? pi : im.en === 'vidrio' ? si : pos('bolsa', BOLX, FRENTE), aireI = enMano('iman') || im.en === 'vidrio';
    pieza('bolsa', [im.bolsa, lab.bolsa.dentro.toFixed(2), im.feB.toFixed(2), aireI, bm].join(), (im.bolsa && enMano('iman')) || bm, g => { D.bolsa(g, 0, 0, lab.bolsa.dentro, aireI || bm); if (im.feB > 0.004) D.barbas(g, 0, 0, im.feB, 3); }, tras(pb.x, pb.y));
    pieza('iman', [im.feN.toFixed(2), im.bolsa, aireI].join(), enMano('iman'), g => { D.iman(g, 0, 0, im.feN, aireI || im.bolsa); if (im.bolsa) el('path', { d: 'M-4 -21 L108 -23', stroke: '#fff', 'stroke-width': 1.6, opacity: .8 }, g); }, tras(pi.x, pi.y));
    // láser
    const lsm = enMano('laser'), pls = lsm ? { x: drag.x - 60, y: drag.y + 11 } : { x: LASX, y: FRENTE };
    pieza('laser', [lsm].join(), lsm, g => D.laser(g, 0, 0, lsm, lsm), tras(pls.x, pls.y));
    // efectos: chorros, gotas, motas de sal y haz del láser
    pieza('efectos', 'e' + Math.round(now * 60), false, g => {
      lab.motas.forEach(m => { el('rect', { x: m[0], y: m[1], width: 2, height: 2, fill: '#fff', stroke: '#b6c7d3', 'stroke-width': .4, transform: 'rotate(' + m[2] + ' ' + m[0] + ' ' + m[1] + ')' }, g); });
      lab.saltos = (lab.saltos || []).filter(s => now - s.t0 < .5); lab.saltos.forEach(s => { const u = (now - s.t0) / .5; el('rect', { x: s.x + s.vx * u, y: s.y - 46 * Math.sin(u * Math.PI) * s.h, width: 2.2, height: 2.2, fill: '#fff', stroke: '#9fb3c2', 'stroke-width': .4 }, g); });
      if (ch) { el('line', { x1: tip.x - 2, y1: tip.y + 3, x2: tip.x - 4, y2: Math.max(ch.y, tip.y + 8), stroke: '#8fc0de', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .85 }, g); el('line', { x1: tip.x - 2.6, y1: tip.y + 5, x2: tip.x - 4.4, y2: Math.max(ch.y, tip.y + 8) - 2, stroke: '#eef8fd', 'stroke-width': 1, opacity: .9 }, g); }
      if (pin && lab.flujo > 0.05) {   // chorro del vaso al papel
        const yF = BOCA + 10 + 47 - 47 * Math.cbrt(clamp((0.3 * (e.c.are + e.c.sal) + e.pool) / PAPEL_ML, 0, 1.2)), gr = clamp(1.6 + lab.flujo * .45, 1.8, 7);
        el('path', { d: 'M' + T_EMB.x + ' ' + T_EMB.y + ' Q' + (T_EMB.x - 4) + ' ' + (T_EMB.y + 8) + ' ' + (T_EMB.x - 4.5) + ' ' + (T_EMB.y + 22) + ' L' + (T_EMB.x - 4.5) + ' ' + Math.max(yF, T_EMB.y + 24), fill: 'none', stroke: v.susp > .3 ? '#b9b08e' : '#8fc0de', 'stroke-width': gr, opacity: .85, 'stroke-linecap': 'round' }, g);
        el('path', { d: 'M' + (T_EMB.x - 1) + ' ' + (T_EMB.y + 3) + ' Q' + (T_EMB.x - 4.6) + ' ' + (T_EMB.y + 10) + ' ' + (T_EMB.x - 5) + ' ' + (T_EMB.y + 22) + ' L' + (T_EMB.x - 5) + ' ' + Math.max(yF - 2, T_EMB.y + 24), fill: 'none', stroke: '#eef8fd', 'stroke-width': 1, opacity: .9, 'stroke-linecap': 'round' }, g);
      }
      if (e.en === 'erlen' && e.papel && e.pool > retenido() + 0.05 && !enMano('embudo')) {   // gotas del vástago
        const u = (now * 2.4) % 1, yT = EY + 76, yN = lab.erl.vol > 0.3 ? APOYO + ERL.nivel(lab.erl.vol) : APOYO - 6;
        el('path', { d: 'M' + (ECX + 1) + ' ' + yT + ' q3 6 0 10 q-3 -4 0 -10 Z', fill: turbio() ? '#b9b08e' : '#9cc6e2', stroke: '#6f9fbf', 'stroke-width': .6 }, g);
        el('ellipse', { cx: ECX + 2, cy: yT + 12 + (yN - yT - 14) * u * u, rx: 2.2, ry: 3.2, fill: turbio() ? '#b9b08e' : '#9cc6e2', stroke: '#6f9fbf', 'stroke-width': .6 }, g);
      }
      if (lsm) dibHaz(g, pls.x - 1, pls.y - 11);
    });
    dibujarLupa(); zonas(); actualizarChip();
  }

  // ===== Láser: el haz va hacia la izquierda; solo se ve donde hay partículas que lo dispersan =====
  function hazPor(x0, y) {   // tramos que atraviesa, de derecha a izquierda
    const t = [], v = lab.vaso; let fin = 0, tope = null;
    const corta = (x1, x2, tipo) => { if (x0 > x1 && (tope == null || x2 > tope)) t.push({ x1: Math.max(x1, tope == null ? -1 : tope), x2: Math.min(x2, x0), tipo: tipo }); };
    const tapa = x => { if (x < x0 && (tope == null || x > tope)) tope = x; };
    if (y > APOYO - 126 && y < APOYO + 4) tapa(BCX + 170);                                              // carcasa de la balanza
    else if (y > PLATO - 24 && y < APOYO) tapa(BCX + 104);
    if (y > APOYO - 68 && y < APOYO && x0 > PCX + 64) tapa(PCX + 64);                                   // placa
    if (lab.tubo && y > APOYO - 124 && y < APOYO - 12) corta(MCX - 13, MCX + 13, 'leche');
    if (!lab.tubo && y > APOYO - 100 && y < APOYO) tapa(MCX + 36);
    const ye = y - APOYO; if (!lab.anim && !enMano('erlen') && lab.erl.vol > 0.5 && ye < -6 && ye > ERL.nivel(lab.erl.vol)) { const r = ERL.rInt(ye); corta(ECX - r, ECX + r, turbio() ? 'turbio' : 'claro'); }
    if (!enMano('vaso') && v.vw > 1 && y < APOYO - 9 && y > APOYO - 8 - v.vw * 1.02) corta(VCX - 46, VCX + 46, v.susp > 0.15 ? 'turbio' : v.salD > 0 || v.vw > 0 ? 'claro' : 'claro');
    return { tramos: t.filter(q => tope == null || q.x2 > tope), tope: tope };
  }
  function dibHaz(g, x0, y) {
    const h = hazPor(x0, y);
    h.tramos.forEach(q => {
      const op = q.tipo === 'leche' ? .95 : q.tipo === 'turbio' ? .7 : .12;
      if (q.tipo !== 'claro') el('line', { x1: q.x1, y1: y, x2: q.x2, y2: y, stroke: '#ff3b2f', 'stroke-width': 5, opacity: .45, filter: 'url(#fBrillo)' }, g);
      el('line', { x1: q.x1, y1: y, x2: q.x2, y2: y, stroke: q.tipo === 'claro' ? '#ff3b2f' : '#ff6a5e', 'stroke-width': q.tipo === 'claro' ? 1.2 : 1.8, opacity: op }, g);
      [q.x1 - 3, q.x2 + 3].forEach(x => { el('circle', { cx: x, cy: y, r: 3.2, fill: '#ff3b2f', opacity: .6, filter: 'url(#fBrillo)' }, g); el('circle', { cx: x, cy: y, r: 1, fill: '#ff8a80' }, g); });
    });
    if (h.tope != null) { el('circle', { cx: h.tope, cy: y, r: 5, fill: '#ff3b2f', filter: 'url(#fBrillo)' }, g); el('circle', { cx: h.tope, cy: y, r: 2, fill: '#ffe1de' }, g); }
    lab.laser.visto = h.tramos.length ? h.tramos[h.tramos.length - 1].tipo === 'leche' ? 'leche' : h.tramos.some(q => q.x1 > ECX - 70 && q.x2 < ECX + 70) ? (turbio() ? 'turbio' : 'claro') : null : null;
  }

  // ===== Vista ampliada ×5: una lupa de verdad (amplía lo que hay bajo el recuadro) =====
  let lupaG = null, usoG = null, visorG = null;
  const lupaC = () => movil.matches ? { x: vistaX + 414, y: 112, r: 84 } : LUPA;
  function crearLupa() {
    vaciar(capaLupa); vaciar(capaVisor);
    const C = lupaC();
    visorG = el('g', {}, capaVisor);
    lupaG = LAB.lupaHooke(capaLupa, { x: C.x, y: C.y, radio: C.r, flecha: false, titulo: movil.matches ? '' : i18n.t('VISTA AMPLIADA ×5'), contenido: (gi, cx, cy, r) => {
      el('rect', { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, fill: '#e9eef2' }, gi);
      usoG = el('g', {}, gi);
      ['fondo', 'escena', 'mano'].forEach(id => { const u = el('use', { href: '#' + id }, usoG); u.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#' + id); });
    } });
    lupaG.style.pointerEvents = 'none';
  }
  function dibujarLupa() {
    if (!usoG) return;
    const C = lupaC(), vz = lab.visor, hz = C.r / LUPA.z;
    usoG.setAttribute('transform', i18n.t("scale({0}) translate({1} {2})", { 0: LUPA.z, 1: (-vz.x).toFixed(1), 2: (-vz.y).toFixed(1) }));
    vaciar(visorG);
    const dx = vz.x - C.x, dy = vz.y - C.y, dist = Math.hypot(dx, dy);
    if (dist > C.r + hz) {   // tirantes desde el recuadro hasta la lente
      const nx = -dy / dist, ny = dx / dist;
      [[1, -1], [-1, 1]].forEach(s => { el('line', { x1: vz.x + s[0] * nx * hz, y1: vz.y + s[0] * ny * hz, x2: C.x + s[0] * nx * C.r * .96 + dx / dist * C.r * .28, y2: C.y + s[0] * ny * C.r * .96 + dy / dist * C.r * .28, stroke: '#14202b', 'stroke-width': .9, opacity: .8 }, visorG); });
    }
    const k = el('g', { id: 'visor', role: 'slider', tabindex: 0, 'aria-valuenow': 0, 'aria-valuetext': i18n.t("Recuadro de la vista ampliada: arrástralo sobre lo que quieras mirar"), 'aria-label': i18n.t("Recuadro de la vista ampliada: arrástralo sobre lo que quieras mirar"), style: 'cursor:pointer' }, visorG);
    el('rect', { x: vz.x - hz, y: vz.y - hz, width: 2 * hz, height: 2 * hz, rx: 3, fill: 'none', stroke: 'transparent', 'stroke-width': 12, 'pointer-events': 'stroke' }, k);   // se coge por el marco o por el asa; por dentro se puede coger el material
    el('rect', { x: vz.x - hz, y: vz.y - hz, width: 2 * hz, height: 2 * hz, rx: 3, fill: 'none', stroke: '#fff', 'stroke-width': 3.4, opacity: .8, 'pointer-events': 'none' }, k);
    el('rect', { x: vz.x - hz, y: vz.y - hz, width: 2 * hz, height: 2 * hz, rx: 3, fill: 'none', stroke: '#005a80', 'stroke-width': 1.8, 'pointer-events': 'none' }, k);
    const ax = vz.x + hz + 8, ay = vz.y - hz - 8;   // asa con una lupa pequeña
    el('circle', { cx: ax, cy: ay, r: 17, fill: 'transparent' }, k);
    el('circle', { cx: ax, cy: ay, r: 11.5, fill: '#005a80', stroke: '#fff', 'stroke-width': 1.6 }, k);
    el('circle', { cx: ax - 1.4, cy: ay - 1.4, r: 4.2, fill: 'none', stroke: '#fff', 'stroke-width': 1.7 }, k);
    el('line', { x1: ax + 1.8, y1: ay + 1.8, x2: ax + 5.4, y2: ay + 5.4, stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, k);
  }
  function moverVisor(x, y) { const hz = lupaC().r / LUPA.z; lab.visor.x = clamp(x, hz, W - hz); lab.visor.y = clamp(y, hz, CANTO + 2); }
  function miraMezcla() {   // ¿el recuadro está sobre la mezcla?
    const v = lab.visor;
    if (masa(lab.frasco) > 1 && !lab.tubo && Math.abs(v.x - MCX) < 34 && v.y > APOYO - 96 && v.y < APOYO + 4) return true;
    const s = sitioVid(); if (masa(lab.vid.c) > 1 && Math.abs(v.x - s.x) < 60 && Math.abs(v.y - (s.y - 12)) < 26) return true;
    return false;
  }

  // ===== Zonas que se pueden coger (transparentes, encima del dibujo) =====
  function zonas() {
    vaciar(capaZonas);
    if (drag && drag.mov) return;
    const z = (k, x, y, w, h, cur) => el('rect', { x: x, y: y, width: w, height: h, fill: 'transparent', 'data-arr': k, style: i18n.t("cursor:{0}", { 0: (cur || 'pointer') }) }, capaZonas);
    const im = lab.iman, e = lab.emb, se = sitioEmb(), sv = sitioVid(), sc = sitioCap(), si = sitioIman();
    if (!lab.tubo && masa(lab.frasco) > 0.5) z('frasco', MCX - 38, APOYO - 116, 76, 116);
    z('lavador', LCX - 60, APOYO - 250, 120, 250); z('lavador', LCX - 96, APOYO - 312, 96, 70);
    z('erlen', ECX - 62, APOYO - 150, 124, 150);
    z('vaso', VCX - 54, VTOP + (e.en === 'vaso' ? 40 : 0), 108, 140 - (e.en === 'vaso' ? 40 : 0));
    if (lab.varilla === 'vaso' && e.en !== 'vaso') z('varilla', VCX + 22, VTOP - 64, 50, 76); else if (lab.varilla === 'mesa') z('varilla', VARX[0] - 4, FRENTE - 12, VARX[1] - VARX[0] + 8, 18);
    z('embudo', se.x - 62, se.y - 64, 124, 20); z('embudo', se.x - 14, se.y + 6, 28, 70); z('embudo', se.x - 62, se.y - 44, 22, 40); z('embudo', se.x + 40, se.y - 44, 22, 40);
    if (e.papel) z('papel', se.x - 40, se.y - 44, 80, 48); else z('embudo', se.x - 40, se.y - 44, 80, 48);
    if (lab.papel.en === 'placa') z('papel', PCX - 56, PLACA_Y - 30, 112, 30);
    z('capsula', sc.x - 64, sc.y - 34, 128, 36);
    z('vidrio', sv.x - 84, sv.y - 30, 168, 36);
    if (im.en === 'vidrio') z('iman', si.x - 6, si.y - 28, 116, 30);
    else { z('iman', si.x - (im.bolsa ? 12 : 4), si.y - 26, im.bolsa ? 128 : 112, 30); if (!im.bolsa) z('bolsa', BOLX - 12, FRENTE - 26, 128, 30); }
    z('laser', LASX - 2, FRENTE - 28, 132, 30);
  }

  // ===== Rótulo de estado =====
  const chip = $('#chip'), pistaN = $('#pista');
  function actualizarChip() {
    let s = null, mal = false; const v = lab.vaso, c = lab.cap, L = lab.laser;
    if (lab.rebosa > tSim) { s = i18n.t("El líquido rebosa el papel"); mal = true; }
    else if (lab.salta > tSim) { s = i18n.t("La sal salta: baja el calor"); mal = true; }
    else if (enMano('laser') && L.visto === 'leche') s = i18n.t("En el tubo con leche el haz se ve");
    else if (enMano('laser') && L.visto === 'claro') s = i18n.t("El haz apenas se ve en el filtrado");
    else if (enMano('laser') && L.visto === 'turbio') { s = i18n.t("El haz se ve en el filtrado"); mal = true; }
    else if (enMano('iman') && lab.captando) s = i18n.t("Las limaduras saltan al imán");
    else if (c.en === 'placa' && (c.vol > 0.05 || c.hum > 0.01) && lab.placa.tp > 0.8) s = i18n.t("Evaporando · reloj: {0} min", { 0: Math.round(lab.placa.minEvap) });
    else if (lab.papel.en === 'placa' && lab.papel.c.agua > 0.05 && lab.placa.tp > 0.5) s = i18n.t("La arena se seca");
    else if (v.vw > 2 && v.c.sal > 0.05 && v.salD >= SOL * v.vw * .985 && !v.vertido) { s = i18n.t("Quedan cristales sin disolver"); mal = true; }
    else if (v.vw > 2 && v.c.sal > 0.05 && !v.vertido) { s = i18n.t("Remueve con la varilla"); mal = true; }
    else if (lab.bal.on && masaPlato() > 0 && !drag) s = i18n.t("Balanza estable");
    chip.hidden = !s; if (s) { const t = (mal ? '! ' : '✓ ') + s; if (chip.textContent !== t) chip.textContent = t; chip.classList.toggle('mal', mal); }
  }

  // ===== Técnico y avisos =====
  const vivo = $('#vivo');
  function anunciar(s) { vivo.textContent = ''; setTimeout(() => { vivo.textContent = s; }, 30); }
  function tecnico(tipo, s) { if (cu) cu.tecnico = { tipo: tipo, s: s }; }
  function aviso(tipo, s) { tecnico(tipo, s); pintarCuaderno(); anunciar(s); }
  function unaVez(clave, tipo, s) { if (lab.avisos[clave]) return; lab.avisos[clave] = 1; aviso(tipo, s); }

  // ===== Acciones =====
  function teclaBalanza(t) {
    if (t === 'epi') { lab.epi = !lab.epi; if (lab.epi) aviso('bien', i18n.t("Gafas puestas. Al final de la evaporación la sal salta.")); return; }
    if (t === 'on') { lab.bal.on = !lab.bal.on; lab.bal.tara = 0; }
    else if (lab.bal.on) {
      lab.bal.tara = masaPlato();
      if (guiada()) { if (lab.vid.en === 'plato' && pasoActual() === 1 && contVid() === 0) aviso('bien', i18n.t("Tarado: la balanza marca 0,00 g con el vidrio de reloj encima. Lo que eches ahora es solo mezcla.")); else if (lab.cap.en === 'plato' && contCap() === 0) aviso('bien', i18n.t("Tarado con la cápsula vacía. Cuando vuelva con la sal, la balanza dará solo la masa de la sal.")); }
    }
    todo();
  }
  function animar(tipo, dur, extra, fin) { lab.anim = Object.assign({ tipo: tipo, t0: tSim, dur: dur, fin: fin }, extra || {}); }
  function volcarFrasco() {
    if (lab.vid.en !== 'plato') { aviso('mal', i18n.t("Pon antes el vidrio de reloj en el plato de la balanza: la mezcla se pesa sobre él.")); return; }
    animar('volcarFrasco', 1.1, null, () => { mover(lab.frasco, lab.vid.c, 1); lab.vid.dePapel = false; if (guiada() && !lab.bal.on) aviso('mal', i18n.t("La balanza está apagada: pulsa ON. Y recuerda que sin tarar pesa también el vidrio de reloj.")); });
  }
  function volcarVidrio() {
    const c = lab.vid.c;
    if (lab.emb.en === 'vaso') { aviso('mal', i18n.t("El embudo está apoyado en el vaso. Llévalo antes al erlenmeyer.")); return; }
    if (masa(c) < 0.005) return;
    if (guiada() && c.fe > 0.02 && c.are > 0.5 && !lab.avisos.feQueda) { lab.avisos.feQueda = 1; aviso('mal', i18n.t("Mira la mezcla con la lupa antes de volcarla: quedan limaduras. Si las vuelcas, acabarán con la arena. (Vuelve a arrastrar el vidrio si quieres volcarla así.)")); return; }
    animar('volcarVidrio', .8, null, () => { if (c.are < 0.05 && c.fe > 0.02 && guiada()) aviso('mal', i18n.t("Has echado el hierro al vaso: se irá con la arena.")); mover(c, lab.vaso.c, 1); lab.vid.en = lab.cap.en === 'plato' ? 'mesa' : 'plato'; lab.vaso.vertido = false; });
  }
  function trasvasar(q) {   // q mL del vaso al papel de filtro
    const v = lab.vaso, e = lab.emb, f = q / v.vw, tarde = clamp((12 - (v.vw - q)) / 12, 0, 1), fs = f * (v.susp + (1 - v.susp) * tarde) * .88;
    if (v.susp < .25 && v.vw > 14 && v.c.are > 1) v.decanto += q;
    const ds = v.salD * f; v.salD -= ds; e.poolSal += ds; v.vw -= q; e.pool += q; mover(v.c, e.c, clamp(fs, 0, 1));
    v.vertido = true; if (filtradoPrevio) e.enjAgua += q;
  }
  let filtradoPrevio = false;
  function trasvaseCapsula(de) {
    const c = lab.cap, r = lab.erl, q = Math.min(r.vol, CAP_ML - c.vol);
    if (lab.emb.en === 'erlen') { aviso('mal', i18n.t("Quita antes el embudo del erlenmeyer: puedes apoyarlo en el vaso.")); return; }
    if (c.en !== 'placa') { aviso('mal', i18n.t("La cápsula no está en la placa.")); return; }
    if (r.vol < 0.3) return;
    if (q < 0.5) { aviso('mal', i18n.t("La cápsula está llena. Espera a que se evapore parte del agua y vuelve a llenarla.")); return; }
    animar('trasvase', 1.9, { de: de, q: q, v0: r.vol, s0: r.sal, a0: r.are, c0: c.vol }, () => { if (lab.erl.vol < 0.6) { lab.erl.vol = 0; } if (guiada() && lab.erl.vol > 1) unaVez('porciones', 'info', i18n.t("La cápsula es pequeña: se llena, se deja evaporar y se vuelve a llenar hasta acabar el filtrado.")); });
  }

  // ===== Simulación: lo que pasa con el tiempo =====
  function simular(dt) {
    const v = lab.vaso, e = lab.emb, c = lab.cap, pl = lab.placa, r = lab.erl, a = lab.anim, im = lab.iman;
    if (a) {
      const u = clamp((tSim - a.t0) / a.dur, 0, 1);
      if (a.tipo === 'trasvase') { const k = clamp((u - .25) / .5, 0, 1), f = a.q / a.v0 * k; r.vol = a.v0 - a.q * k; r.sal = a.s0 * (1 - f); r.are = a.a0 * (1 - f); c.vol = a.c0 + a.q * k; c.sal += (a.s0 * f - (a.salMov || 0)); c.are += (a.a0 * f - (a.areMov || 0)); a.salMov = a.s0 * f; a.areMov = a.a0 * f; }
      if (u >= 1) { lab.anim = null; if (a.fin) a.fin(); todo(); }
    }
    // el vaso: reposo, remover y disolver
    const remueve = enMano('varilla') && lab.agita > 0.03 && Math.abs(drag.x - VCX) < 60;
    lab.agita = Math.max(0, lab.agita - dt * 1.4);
    if (remueve && v.vw > 1) { v.susp = Math.min(1, v.susp + lab.agita * dt * 3.5); v.reposo = 0; } else { v.reposo += dt; v.susp = Math.max(0, v.susp - dt / 4.5); }
    if (v.c.sal > 0 && v.vw > 0.5) { const lim = SOL * v.vw, d = Math.min(v.c.sal, Math.max(0, (0.03 + 2.6 * lab.agita) * (1 - v.salD / lim) * dt), Math.max(0, lim - v.salD)); v.c.sal -= d; v.salD += d; if (v.c.sal < 0.004) v.c.sal = 0; }
    // frasco lavador
    lab.chorro = null;
    if (enMano('lavador')) {
      const T = { x: LCX + drag.x - drag.x0 + LAV_PUNTA.x, y: APOYO + drag.y - drag.y0 + LAV_PUNTA.y };
      if (e.en !== 'vaso' && Math.abs(T.x - VCX) < 44 && T.y > VTOP - 260 && T.y < VTOP + 14) {
        if (v.vw < 118) { const q = 7 * dt; v.vw += q; lab.lav -= q; v.aguaEchada += q; v.susp = Math.max(v.susp, .25); } else unaVez('lleno', 'mal', i18n.t("El vaso está lleno."));
        lab.chorro = { y: APOYO - 8 - v.vw * 1.02 };
      } else if (e.en === 'erlen' && e.papel && Math.abs(T.x - ECX) < 46 && T.y > BOCA - 200 && T.y < BOCA + 16) {
        const q = 5 * dt; e.pool += q; lab.lav -= q; if (lab.vaso.vertido) e.enjAgua += q; lab.chorro = { y: BOCA + 22 };
      } else if (c.en === 'placa' && Math.abs(T.x - PCX) < 54 && T.y > PLACA_Y - 190 && T.y < PLACA_Y - 16) { unaVez('aguaCap', 'mal', i18n.t("Si echas agua a la cápsula, tendrás que evaporarla también.")); const q = 5 * dt; if (c.vol < CAP_ML) { c.vol += q; lab.lav -= q; } lab.chorro = { y: PLACA_Y - 26 }; }
    }
    // verter del vaso al papel: sale lo que queda por encima del pico
    lab.flujo = 0;
    if (enMano('vaso') && drag.pin) {
      const cap = Math.max(capVaso(drag.ang), PELICULA);
      if (v.vw > cap + 0.01) { const q = Math.min((v.vw - cap) * (1 - Math.exp(-dt * 6)), 40 * dt); lab.flujo = q / dt; if (e.en === 'erlen' && e.papel) trasvasar(q); else { v.vw -= q; unaVez('sinPapel', 'mal', i18n.t("Estás vertiendo sin papel de filtro.")); r.vol += q; } }
    }
    // el papel filtra: gotea al erlenmeyer; si se llena, rebosa entre el papel y el vidrio y arrastra arena fina
    if (e.papel && e.en === 'erlen') {
      const cap = capPapel(), ret = retenido();
      if (e.pool > cap) { const ex = e.pool - cap, f = ex / e.pool, ar = Math.min(e.c.are * .5, 0.035 * ex); e.pool = cap; r.vol += ex; r.sal += e.poolSal * f; e.poolSal *= 1 - f; e.c.are -= ar; r.are += ar; e.rebosado += ex; lab.rebosa = tSim + 1.2; unaVez('rebosa', 'mal', i18n.t("Has vertido demasiado deprisa: el líquido ha rebosado el papel y ha pasado sin filtrar, con arena fina. Vierte despacio y sin llegar al borde del papel.")); }
      if (e.c.sal > 0 && e.pool > 0.3) { const d = Math.min(e.c.sal, Math.max(0, SOL * e.pool - e.poolSal) * (1 - Math.exp(-dt * .7))); e.c.sal -= d; e.poolSal += d; }
      if (e.pool > ret) { const q = Math.min(e.pool - ret, (2 + 3.5 * (1 - Math.min(1, e.c.are / 9))) * clamp((e.pool - ret) / 3, .2, 1) * dt), f = q / e.pool; e.pool -= q; r.vol += q; r.sal += e.poolSal * f; e.poolSal *= 1 - f; }
      if (r.vol > ERL.max - 4) { r.vol = ERL.max - 4; unaVez('erlLleno', 'mal', i18n.t("El erlenmeyer está lleno: has usado demasiada agua.")); }
    }
    const fh = filtradoHecho(); if (fh && !filtradoPrevio && guiada()) { if (lab.vaso.decanto > 8) unaVez('decanta', 'bien', i18n.t("Has dejado reposar la arena y has vertido primero el líquido claro: eso es decantar. Así el papel no se atasca.")); } filtradoPrevio = fh || filtradoPrevio;
    if (!lab.tubo && r.vol > 5 && masa(lab.frasco) < 0.5 && !enMano('frasco') && (!guiada() || pasoActual() >= 5)) { lab.tubo = true; dibujarFondo(); if (lab.visor.x < 90) lab.visor.y = Math.min(lab.visor.y, APOYO - 30); }
    // placa: el plato tarda en calentarse y en enfriarse
    pl.tp += clamp(pl.mando - pl.tp, -1.0 * dt, 1.5 * dt);
    if (pl.mando > 0 || pl.tp > 0.3) pl.min += dt;
    if (c.en === 'placa' && !enMano('capsula') && pl.tp > 0.8) {
      const q = 0.45 * pl.tp * dt;
      if (c.vol > 0) { c.vol = Math.max(0, c.vol - q); pl.minEvap += dt; if (c.vol === 0 && c.sal > 0.02) c.hum = 0.3; }
      else if (c.hum > 0) { c.hum = Math.max(0, c.hum - 0.15 * pl.tp * dt); pl.minEvap += dt; }
      if (c.sal > 0.3 && pl.tp > 2.5 && ((c.vol > 0 && c.vol < 2) || (c.vol === 0 && c.hum > 0))) {   // la sal casi seca crepita y salta
        const d = Math.min(c.sal * .2, 0.05 * (pl.tp - 2.5) * dt); c.sal -= d; lab.saltado += d; lab.salta = tSim + .8;
        if (Math.random() < dt * 14) { const dx = (Math.random() * 2 - 1); (lab.saltos = lab.saltos || []).push({ x: PCX + dx * 30, y: PLACA_Y - 28, vx: dx * 90, h: .6 + Math.random() * .8, t0: tSim }); if (lab.motas.length < 60) lab.motas.push([PCX + dx * 125 + (dx > 0 ? 20 : -20), FRENTE - 2 + Math.random() * 6, Math.round(Math.random() * 90)]); }
        unaVez('salta', 'mal', i18n.t("La sal está saltando fuera de la cápsula: baja el calor. Lo que salta ya no se pesa."));
      }
    }
    const pp = lab.papel;
    if (pp.en === 'placa' && pl.tp > 0.5 && masa(pp.c) > 0) { pp.c.agua = Math.max(0, pp.c.agua - 0.28 * pl.tp * dt); if (pl.tp > 4.2) { pp.quemado = Math.min(1, pp.quemado + dt * .25); unaVez('quema', 'mal', i18n.t("Demasiado calor: el papel se está tostando. Para secar basta calor suave.")); } }
    // imán: las limaduras saltan cuando pasa cerca de la mezcla
    lab.captando = false;
    if (enMano('iman') && !lab.imanSale && lab.vid.c.fe > 0) {
      const s = sitioVid(), cx = drag.x, cy = drag.y;   // (cx, cy) ≈ centro del imán
      if (Math.abs(cx - s.x) < 92 && cy > s.y - 70 && cy < s.y + 6) {
        const cerca = clamp(1 - (s.y - 14 - cy) / 56, .15, 1), d = lab.vid.c.fe * (1 - Math.exp(-dt * 2.6 * cerca));
        lab.vid.c.fe -= d; if (lab.vid.c.fe < 0.004) { im[im.bolsa ? 'feB' : 'feN'] += lab.vid.c.fe; lab.vid.c.fe = 0; }
        im[im.bolsa ? 'feB' : 'feN'] += d; lab.captando = true;
        if (!im.bolsa) unaVez('sinBolsa', 'mal', i18n.t("Las limaduras se pegan al imán y no hay forma de soltarlas todas. Con el imán dentro de la bolsa, basta sacarlo para que caigan."));
      }
    }
    // láser: cuánto tiempo se ha mirado cada cosa
    if (enMano('laser')) { const L = lab.laser; if (L.visto === 'leche') L.tubo += dt; if (L.visto === 'claro' || L.visto === 'turbio') L.filt += dt; }
    if (miraMezcla()) lab.mirada += dt;
  }

  // ===== Bucle =====
  let tPrev = 0, pasoPrev = -1, firmaCu = '';
  function bucle(t) {
    const dt = Math.min(.05, (t - tPrev) / 1000 || 0); tPrev = t; tSim += dt;
    simular(dt); dibujar();
    const f = firmaCuaderno(); if (f !== firmaCu) { firmaCu = f; pintarCuaderno(); }
    requestAnimationFrame(bucle);
  }
  // lo que, al cambiar, obliga a repintar guion, cuaderno y pista
  function firmaCuaderno() { return [guiada() ? pasoActual() : 0, pista(), lab.epi].join('|'); }

  // ===== Puntero =====
  function punto(ev) { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  let arrVisor = null, pan = null;
  function empezarArr(k) {
    const im = lab.iman, e = lab.emb;
    if (k === 'vaso') { if (e.en === 'vaso') { aviso('mal', i18n.t("El embudo está apoyado en el vaso.")); drag = null; return; } if (lab.varilla === 'vaso') lab.varilla = 'mesa'; }
    else if (k === 'erlen') { if (e.en === 'erlen') { aviso('mal', i18n.t("Para mover el erlenmeyer, quita antes el embudo: puedes apoyarlo en el vaso.")); drag = null; return; } }
    else if (k === 'frasco') { if (guiada() && pasoActual() === 0) { aviso('mal', i18n.t("Antes de volcarla, mira la mezcla con la lupa y contesta en el cuaderno.")); drag = null; return; } }
    else if (k === 'embudo') { if (e.pool > retenido() + 0.6) { aviso('mal', i18n.t("Espera a que termine de gotear.")); drag = null; return; } }
    else if (k === 'papel') {
      if (lab.papel.en === 'embudo') { if (e.pool > retenido() + 0.6) { aviso('mal', i18n.t("Espera a que termine de gotear.")); drag = null; return; } drag.de = 'embudo'; }
      else drag.de = 'placa';
    }
    else if (k === 'iman' && im.en === 'vidrio') {   // se saca el imán de la bolsa: las limaduras caen
      im.bolsa = false; drag.x0 = drag.x; drag.y0 = drag.y; const fe = im.feB; lab.vid.c.fe += fe; im.feB = 0; lab.imanSale = true;
      if (guiada()) aviso(lab.vid.c.are > 0.5 ? 'mal' : 'bien', lab.vid.c.are > 0.5 ? i18n.t("Las limaduras han vuelto a caer en la mezcla. Pasa antes la arena y la sal al vaso y suelta el hierro en el vidrio de reloj vacío.") : i18n.t("Sin el imán dentro, las limaduras caen de la bolsa al vidrio de reloj. Ya puedes pesar el hierro."));
    }
    else if (k === 'capsula' && lab.cap.en === 'placa' && lab.placa.tp > 3 && lab.cap.vol > 1) unaVez('quemas', 'mal', i18n.t("Cuidado: la cápsula está muy caliente. En el laboratorio se coge con pinzas."));
    else if (k === 'lavador' || k === 'laser') { /* se llevan en la mano */ }
  }
  function finArr() {
    if (!drag) return;
    const d = drag, k = d.tipo, im = lab.iman, e = lab.emb, c = lab.cap, vd = lab.vid; drag = null;
    if (!d.mov) { todo(); return; }
    const sobre = (x, y, cx, cy, rx, ry) => Math.abs(x - cx) < rx && Math.abs(y - cy) < ry;
    const enPlato = (x, y) => sobre(x, y, BCX, PLATO - 30, 130, 90), enPlaca = (x, y) => sobre(x, y, PCX, PLACA_Y - 30, 80, 90);
    if (k === 'frasco') { if (enPlato(d.x, d.y) || sobre(d.x, d.y, sitioVid().x, sitioVid().y - 40, 110, 90)) volcarFrasco(); }
    else if (k === 'vidrio') {
      const x = d.x, y = d.y;
      if (sobre(x, y, VCX, VTOP - 10, 80, 90)) volcarVidrio();
      else if (enPlato(x, y)) { if (c.en === 'plato') c.en = 'mesa'; vd.en = 'plato'; }
      else if (!im.bolsa && sobre(x, y, BOLX + 52, FRENTE - 20, 90, 60) && vd.c.fe > 0) {
        if (vd.c.are > 0.3) aviso('mal', i18n.t("En el vidrio hay arena además de hierro.")); else { lab.bolsa.dentro += vd.c.fe; vd.c.fe = 0; if (guiada()) aviso('bien', i18n.t("El hierro queda guardado en la bolsa y el vidrio de reloj, libre.")); }
      }
      else if (y > APOYO - 110 && vd.en === 'plato' && c.en !== 'mesa') vd.en = 'mesa';
    }
    else if (k === 'capsula') {
      if (enPlato(d.x, d.y) && c.en !== 'plato') { if (vd.en === 'plato') { if (im.en === 'vidrio') { aviso('mal', i18n.t("Sobre el vidrio de reloj está la bolsa con el imán.")); todo(); return; } vd.en = 'mesa'; } c.en = 'plato'; }
      else if (enPlaca(d.x, d.y) && c.en !== 'placa') { const pp = lab.papel; if (pp.en === 'placa' && masa(pp.c) > 0) aviso('mal', i18n.t("La placa está ocupada por el papel con la arena.")); else { if (pp.en === 'placa') pp.en = 'fuera'; c.en = 'placa'; } }
    }
    else if (k === 'iman') {
      const s = sitioVid();
      if (lab.imanSale) { lab.imanSale = false; im.en = 'mesa'; }   // imán fuera: la bolsa vuelve a su sitio
      else if (!im.bolsa && sobre(d.x, d.y, BOLX + 52, FRENTE - 12, 80, 46)) { if (lab.bolsa.dentro > 0) aviso('mal', i18n.t("En la bolsa ya está guardado el hierro.")); else { im.bolsa = true; im.feB = 0; if (guiada() && im.feN > 0.05) aviso('mal', i18n.t("El imán entra en la bolsa con las limaduras que ya tenía pegadas.")); } }
      else if (sobre(d.x, d.y, s.x, s.y - 20, 100, 60)) {
        if (im.bolsa && im.feB > 0.004 && vd.c.are > 0.3) { /* con la mezcla aún en el vidrio, la bolsa vuelve a la mesa con el hierro pegado */ }
        else if (im.bolsa && im.feB > 0.004) { im.en = 'vidrio'; if (guiada()) aviso('info', i18n.t("La bolsa descansa sobre el vidrio de reloj. Ahora tira del imán para sacarlo de la bolsa.")); }
        else if (!im.bolsa && im.feN > 0.02 && !im.rascado) { im.rascado = true; const q = im.feN * .7; im.feN -= q; vd.c.fe += q; aviso('mal', i18n.t("Rascando el imán caen algunas limaduras, pero {0} siguen pegados. Faltarán en el balance.", { 0: g2(im.feN) })); }
      }
    }
    else if (k === 'bolsa') { if (sobre(d.x, d.y, IMX + 52, FRENTE - 12, 90, 50) && im.en === 'mesa') { if (lab.bolsa.dentro > 0) aviso('mal', i18n.t("En la bolsa ya está guardado el hierro.")); else im.bolsa = true; } }
    else if (k === 'varilla') lab.varilla = Math.abs(d.x - VCX) < 70 && d.y < APOYO - 10 && e.en !== 'vaso' ? 'vaso' : 'mesa';
    else if (k === 'vaso') { if (d.pin) animar('volverVaso', .45, { de: { x: T_EMB.x - PICO.x, y: T_EMB.y - PICO.y } }); }
    else if (k === 'embudo') {
      if (sobre(d.x, d.y, VCX, VTOP - 20, 80, 110) && e.en !== 'vaso') { if (lab.vaso.vw > 60) aviso('mal', i18n.t("El vaso está muy lleno para apoyar el embudo.")); else { e.en = 'vaso'; if (lab.varilla === 'vaso') lab.varilla = 'mesa'; } }
      else if (sobre(d.x, d.y, ECX, BOCA, 80, 120) && e.en !== 'erlen') e.en = 'erlen';
    }
    else if (k === 'papel') {
      const pp = lab.papel, s = sitioVid();
      if (d.de === 'embudo') {
        if (enPlaca(d.x, d.y)) {
          if (c.en === 'placa') aviso('mal', i18n.t("La placa está ocupada por la cápsula. Llévala antes a la balanza."));
          else if (pp.en === 'fuera') aviso('mal', i18n.t("Ese papel ya está usado."));
          else { e.papel = false; pp.en = 'placa'; pp.c = e.c; e.c = comp(); pp.c.salR += e.poolSal; pp.c.agua += e.pool; pp.agua0 = Math.max(.5, pp.c.agua); e.pool = 0; e.poolSal = 0; if (guiada()) aviso('info', i18n.t("El papel se abre sobre la placa con la arena mojada (oscura). Calor suave hasta que se aclare.")); }
        } else if (sobre(d.x, d.y, s.x, s.y - 20, 100, 60)) aviso('mal', i18n.t("La arena está empapada: sécala antes sobre la placa, con el papel abierto."));
      } else if (sobre(d.x, d.y, s.x, s.y - 20, 110, 70)) {
        if (masa(vd.c) > 0.02) aviso('mal', vd.c.fe > 0.02 ? i18n.t("En el vidrio de reloj está el hierro. Guárdalo antes en la bolsa: arrastra el vidrio hasta ella.") : i18n.t("El vidrio de reloj no está vacío."));
        else if (masa(pp.c) > 0) { const pega = pp.c.agua > 0.3 ? .06 : .004; mover(pp.c, pp.pegado, pega); pp.pegado.agua = 0; mover(pp.c, vd.c, 1); vd.dePapel = true; if (guiada()) aviso(vd.c.agua > 0.15 ? 'mal' : 'bien', vd.c.agua > 0.15 ? i18n.t("La arena sigue húmeda: está oscura, se queda pegada al papel y pesa de más.") : i18n.t("La arena seca resbala del papel al vidrio de reloj.")); }
      }
    }
    else if (k === 'erlen') { if (sobre(d.x, d.y, PCX - 30, PLACA_Y - 60, 110, 130)) trasvaseCapsula({ x: ECX + d.x - d.x0, y: APOYO + Math.min(0, d.y - d.y0) }); }
    todo();
  }
  function mando(k, dx, dy) {   // girar un mando de la placa: arrastrar hacia la derecha o hacia arriba sube
    if (k === 'agitar') { unaVez('agitar', 'info', i18n.t("Ese mando es el del agitador magnético. Hoy no se usa: se remueve con la varilla.")); return; }
    const n = clamp(Math.round(drag.m0 + (dx - dy) / 14), 0, 6);
    if (n === lab.placa.mando) return;
    if (n > 0 && !lab.epi && guiada()) { unaVez('gafas', 'mal', i18n.t("Antes de encender la placa, ponte las gafas: toca «Ponte las gafas».")); lab.avisos.gafas = 0; return; }
    if (n > 0 && !lab.epi) lab.sinGafas = true;
    lab.placa.mando = n;
  }
  svg.addEventListener('pointerdown', ev => {
    const t = ev.target.closest('[data-tecla]'); if (t) { teclaBalanza(t.getAttribute('data-tecla')); ev.preventDefault(); return; }
    if (ev.target.closest('#visor')) { const p = punto(ev); arrVisor = { dx: lab.visor.x - p.x, dy: lab.visor.y - p.y }; try { svg.setPointerCapture(ev.pointerId); } catch (e) { } ev.preventDefault(); return; }
    const h = ev.target.closest('[data-arr]');
    if (!h && movil.matches && !drag) { pan = { cx: ev.clientX, x0: vistaX, mov: false }; cancelAnimationFrame(animVista); return; }
    if (!h || lab.anim || drag) return;
    const p = punto(ev), k = h.getAttribute('data-arr');
    drag = { tipo: k, x0: p.x, y0: p.y, x: p.x, y: p.y, px: p.x, mov: false, m0: lab.placa.mando };
    try { svg.setPointerCapture(ev.pointerId); } catch (e) { }
    ev.preventDefault();
  });
  svg.addEventListener('pointermove', ev => {
    if (arrVisor) { const p = punto(ev); moverVisor(p.x + arrVisor.dx, p.y + arrVisor.dy); return; }
    if (pan) { const dx = (ev.clientX - pan.cx) * 520 / svg.clientWidth; if (Math.abs(dx) > 4) pan.mov = true; if (pan.mov) ponerVista(pan.x0 - dx); return; }
    if (!drag) return;
    const p = punto(ev), k = drag.tipo;
    if (k === 'calor' || k === 'agitar') { if (Math.hypot(p.x - drag.x0, p.y - drag.y0) > 4) mando(k, p.x - drag.x0, p.y - drag.y0); return; }
    if (!drag.mov) { if (Math.hypot(p.x - drag.x0, p.y - drag.y0) < 5) return; drag.mov = true; empezarArr(k); if (!drag) { todo(); return; } }
    drag.px = drag.x; drag.x = p.x; drag.y = p.y;
    if (k === 'varilla') { if (Math.abs(p.x - VCX) < 60 && p.y < APOYO - 20) lab.agita = Math.min(1, lab.agita + Math.abs(drag.x - drag.px) / 90); }
    else if (k === 'vaso') moverVaso();
    if (movil.matches) {   // en el móvil, el banco pasa de una zona a otra al llegar al borde
      if (st.zona === 'pesar' && p.x > vistaX + 500) irZona('filtrar'); else if (st.zona === 'filtrar' && p.x < vistaX + 20) irZona('pesar');
    }
  });
  // El vaso: cuando su pico llega al embudo queda apoyado en él y se inclina al subir la mano
  function moverVaso() {
    const d = drag, e = lab.emb, gx = d.x0 - VCX, gy = d.y0 - APOYO, u = { x: gx - PICO.x, y: gy - PICO.y }, lu = Math.hypot(u.x, u.y);
    const base = { x: VCX + d.x - d.x0, y: APOYO + Math.min(0, d.y - d.y0) }, pico = { x: base.x + PICO.x, y: base.y + PICO.y };
    if (!d.pin) {
      if (e.en === 'erlen' && Math.hypot(pico.x - T_EMB.x, pico.y - T_EMB.y) < 34) { d.pin = true; d.ang = 0; if (guiada()) unaVez('pin', 'info', i18n.t("El pico del vaso se apoya en el embudo. Sube la mano poco a poco para inclinarlo: cuanto más lo inclinas, más deprisa cae.")); }
      return;
    }
    const dist = Math.hypot(d.x - T_EMB.x, d.y - T_EMB.y);
    if (dist > lu + 70 || (d.ang < 2 && dist > lu + 26)) { d.pin = false; return; }
    const a0 = Math.atan2(u.y, u.x), a1 = Math.atan2(d.y - T_EMB.y, d.x - T_EMB.x);
    let ang = (a0 - a1) * 180 / Math.PI; if (ang < -180) ang += 360; if (ang > 180) ang -= 360;
    d.ang = clamp(ang, 0, 112);
  }
  ['pointerup', 'pointercancel'].forEach(kk => svg.addEventListener(kk, () => {
    if (arrVisor) { arrVisor = null; pintarCuaderno(); }
    if (pan) { const p = pan; pan = null; if (p.mov) { const dd = vistaX - p.x0; irZona(Math.abs(dd) > 50 ? (dd > 0 ? 'filtrar' : 'pesar') : st.zona); } }
    if (drag && (drag.tipo === 'calor' || drag.tipo === 'agitar')) { if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < 1 && !drag.movido) { /* toque sin girar */ } drag = null; todo(); return; }
    finArr();
  }));
  svg.addEventListener('keydown', ev => {
    const t = ev.target.closest && ev.target.closest('[data-tecla]');
    if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); const k = t.getAttribute('data-tecla'); teclaBalanza(k); requestAnimationFrame(() => { const n = svg.querySelector('[data-tecla=' + k + ']'); if (n) n.focus(); }); return; }
    if (ev.target.closest && ev.target.closest('#visor') && ev.key.indexOf('Arrow') === 0) { ev.preventDefault(); const s = ev.shiftKey ? 12 : 3; moverVisor(lab.visor.x + (ev.key === 'ArrowLeft' ? -s : ev.key === 'ArrowRight' ? s : 0), lab.visor.y + (ev.key === 'ArrowUp' ? -s : ev.key === 'ArrowDown' ? s : 0)); requestAnimationFrame(() => { const o = svg.querySelector('#visor'); if (o) o.focus(); }); }
  });

  // ===== Guion (Guiada) =====
  function pasos() {
    const t3 = st.curso === 3, ag = aguaGuion();
    return [
      [i18n.t("Mirar la mezcla con la lupa"), i18n.t("Arrastra el recuadro azul (cógelo por su asa) hasta el frasco: la vista ampliada enseña lo que hay debajo. ¿Se distinguen sus componentes?")],
      [i18n.t("Pesar la mezcla"), i18n.t("Enciende la balanza (ON) y pulsa TARA con el vidrio de reloj en el plato: así solo cuenta la mezcla. Después lleva el frasco hasta el vidrio para volcarla.")],
      [i18n.t("Sacar el hierro con el imán y pesarlo"), i18n.t("Mete el imán en la bolsa y pásalo por encima de la mezcla. Vuelca la arena y la sal en el vaso, deja la bolsa sobre el vidrio de reloj y tira del imán: el hierro cae. ¿Por qué la bolsa? Sin ella las limaduras no se sueltan.")],
      [i18n.t("Disolver la sal en agua"), t3 ? i18n.t("¿Cuánta agua? Mira la tabla: si no basta, la sal se queda con la arena. Calcula el peor caso (como si todo fuera sal), échala con el frasco lavador y remueve con la varilla.") : i18n.t("Echa unos {0} mL de agua con el frasco lavador (mira las marcas del vaso) y remueve con la varilla. Con menos agua no cabe toda la sal: la disolución se satura y la sal se queda con la arena.", { 0: ag })],
      [i18n.t("Filtrar la arena"), i18n.t("Guarda el hierro en la bolsa (lleva el vidrio hasta ella). Lleva el vaso hasta apoyar su pico en el embudo y sube la mano para inclinarlo. Vierte despacio y sin pasar del borde del papel. El filtrado es el líquido que atraviesa el papel. Enjuaga el vaso y la arena dos veces con poca agua.")],
      [i18n.t("Comprobar el filtrado con el láser"), i18n.t("Lleva el láser primero al tubo con agua y unas gotas de leche y después al filtrado. Si se ve el haz, hay partículas: se ha colado arena fina.")],
      [i18n.t("Evaporar el agua y pesar la sal"), i18n.t("Tara la cápsula vacía y devuélvela a la placa. Apoya el embudo en el vaso, lleva el erlenmeyer hasta la cápsula y gira el mando CALOR. La cápsula se llena varias veces. Calor suave al final: la sal casi seca salta.")],
      [i18n.t("Secar y pesar la arena; cuadrar las masas"), i18n.t("Lleva el papel a la placa (calor suave) hasta que la arena se aclare. Tara el vidrio de reloj vacío y lleva el papel hasta él: la arena seca resbala.")]
    ];
  }
  function pasoActual() {
    const c = cu; if (!c) return 0;
    if (!c.asp.ok) return 0;
    if (!c.mmez.ok) return 1;
    if (!c.mfe.ok || !c.mas.ok) return 2;
    if ((st.curso === 3 && !c.vnec.ok) || !c.vecho.ok) return 3;
    if (!filtradoHecho() && !c.filt.ok && !c.pasoFiltrado) return 4;
    c.pasoFiltrado = true;
    if (!c.filt.ok) return 5;
    if (!c.msal.ok) return 6;
    if (!c.mare.ok || !c.suma.ok || (st.curso === 3 && !(c.pfe.ok && c.par.ok && c.psa.ok))) return 7;
    return 8;
  }
  // Pista: qué gesto toca ahora (solo en Guiada)
  function pista() {
    if (!guiada() || !cu) return '';
    const p = pasoActual(), v = lab.vaso, im = lab.iman, vd = lab.vid, c = lab.cap, e = lab.emb, pp = lab.papel, mano = '✋ ';
    if (drag && drag.mov) {
      if (drag.tipo === 'vaso') return drag.pin ? (lab.flujo > 0.05 ? i18n.t("Despacio: que el líquido no llegue al borde del papel") : i18n.t("{0}Sube la mano para inclinar el vaso", { 0: mano })) : e.en === 'erlen' ? i18n.t("{0}Acerca el pico del vaso al borde del embudo", { 0: mano }) : '';
      if (drag.tipo === 'iman') return im.bolsa ? (vd.c.fe > 0.004 ? i18n.t("{0}Pasa el imán por encima de la mezcla", { 0: mano }) : im.feB > 0 ? i18n.t("{0}Suéltalo sobre el vidrio de reloj", { 0: mano }) : '') : lab.imanSale ? '' : i18n.t("{0}Llévalo hasta la bolsa", { 0: mano });
      if (drag.tipo === 'laser') return lab.tubo ? i18n.t("Láser: el haz sale hacia la izquierda") : '';
      return '';
    }
    if (p === 0) return lab.mirada < .5 ? i18n.t("{0}Arrastra el recuadro azul hasta el frasco de la mezcla", { 0: mano }) : i18n.t("Contesta en el cuaderno: ¿qué aspecto tiene?");
    if (p === 1) return !lab.bal.on ? i18n.t("Pulsa ON en la balanza") : contVid() < 1 && lab.bal.tara === 0 ? i18n.t("Pulsa TARA: el vidrio de reloj no cuenta") : masa(lab.frasco) > 1 ? i18n.t("{0}Lleva el frasco hasta el vidrio de reloj para volcar la mezcla", { 0: mano }) : i18n.t("Apunta la masa de la mezcla en el cuaderno");
    if (p === 2) {
      if (vd.c.fe > 0.004 && vd.c.are > 0.5) return !im.bolsa && im.feN < .01 ? i18n.t("{0}Mete el imán en la bolsa: arrástralo hasta ella", { 0: mano }) : i18n.t("{0}Pasa el imán por encima de la mezcla, despacio", { 0: mano });
      if (vd.c.are > 0.5) return i18n.t("{0}Lleva el vidrio de reloj hasta el vaso para volcar la arena y la sal", { 0: mano });
      if (im.en === 'vidrio') return i18n.t("{0}Tira del imán para sacarlo de la bolsa", { 0: mano });
      if (im.feB > 0.004) return i18n.t("{0}Deja la bolsa con el imán sobre el vidrio de reloj", { 0: mano });
      if (vd.en !== 'plato') return i18n.t("{0}Lleva el vidrio de reloj al plato de la balanza", { 0: mano });
      return i18n.t("Apunta la masa del hierro y calcula la de arena + sal");
    }
    if (p === 3) return st.curso === 3 && !cu.vnec.ok ? i18n.t("Calcula con la tabla cuánta agua hace falta") : v.vw < 3 ? i18n.t("{0}Acerca el frasco lavador al vaso para echar agua", { 0: mano }) : v.c.sal > 0.05 ? (v.salD >= SOL * v.vw * .985 ? i18n.t("{0}Acerca el frasco lavador para echar más agua", { 0: mano }) : i18n.t("{0}Remueve: mueve la varilla a un lado y a otro", { 0: mano })) : i18n.t("Apunta el agua que has echado (marcas del vaso)");
    if (p === 4) return v.vw > 1.4 ? i18n.t("{0}Lleva el vaso hasta apoyar su pico en el embudo", { 0: mano }) : e.pool > retenido() + 0.3 ? i18n.t("Espera a que termine de gotear") : '';
    if (p === 5) return lab.laser.tubo < .4 ? i18n.t("{0}Lleva el láser hasta el tubo con leche (a su derecha)", { 0: mano }) : lab.laser.filt < .4 ? i18n.t("{0}Ahora, el láser a la derecha del erlenmeyer", { 0: mano }) : i18n.t("Contesta en el cuaderno: ¿cómo es el filtrado?");
    if (p === 6) {
      if (todoEvaporado() && c.hum < 0.01) return c.en === 'plato' ? i18n.t("Apunta la masa de la sal") : i18n.t("{0}Lleva la cápsula a la balanza", { 0: mano });
      if (c.sal + c.vol < 0.05 && lab.bal.tara !== CAP_M && c.en === 'placa' && lab.erl.vol > 1) return i18n.t("{0}Lleva la cápsula vacía a la balanza y pulsa TARA", { 0: mano });
      if (c.en === 'plato') return lab.bal.tara === CAP_M + 0 && contCap() === 0 ? i18n.t("{0}Devuelve la cápsula a la placa", { 0: mano }) : contCap() === 0 ? i18n.t("Pulsa TARA con la cápsula vacía") : i18n.t("{0}Devuelve la cápsula a la placa", { 0: mano });
      if (e.en === 'erlen' && lab.erl.vol > 0.6) return i18n.t("{0}Apoya el embudo en el vaso para liberar el erlenmeyer", { 0: mano });
      if (c.vol < 1 && lab.erl.vol > 0.6) return i18n.t("{0}Lleva el erlenmeyer hasta la cápsula para llenarla", { 0: mano });
      if (lab.placa.mando === 0 && c.vol > 0) return i18n.t("{0}Gira el mando CALOR: arrástralo hacia la derecha", { 0: mano });
      if (lab.erl.vol < 0.6 && c.vol < 4 && lab.placa.mando > 2) return i18n.t("Queda poca agua: baja el calor");
      return lab.erl.vol > 0.6 && c.vol < CAP_ML - 6 ? i18n.t("{0}Puedes rellenar la cápsula con el erlenmeyer", { 0: mano }) : '';
    }
    if (p === 7) {
      if (cu.mare.ok) return i18n.t("Suma las masas{0}", { 0: (st.curso === 3 ? i18n.t(" y calcula los porcentajes") : '') });
      if (vd.dePapel) return vd.en === 'plato' ? i18n.t("Apunta la masa de la arena") : i18n.t("{0}Lleva el vidrio de reloj al plato de la balanza", { 0: mano });
      if (pp.en === 'embudo') return c.en === 'placa' ? i18n.t("{0}Deja la cápsula en la balanza y lleva el papel a la placa", { 0: mano }) : i18n.t("{0}Lleva el papel de filtro del embudo a la placa", { 0: mano });
      if (pp.c.agua > 0.05) return lab.placa.mando === 0 ? i18n.t("{0}Calor suave para secar la arena", { 0: mano }) : i18n.t("La arena se aclara al secarse");
      if (vd.c.fe > 0.02) return i18n.t("{0}Guarda el hierro en la bolsa: lleva el vidrio hasta ella", { 0: mano });
      if (vd.en !== 'plato') return i18n.t("{0}Lleva el vidrio de reloj al plato (la cápsula le deja sitio) y pulsa TARA", { 0: mano });
      if (Math.abs(lab.bal.tara - VID_M) > 0.005) return i18n.t("Pulsa TARA con el vidrio de reloj vacío");
      return i18n.t("{0}Lleva el papel hasta el vidrio de reloj: la arena resbala", { 0: mano });
    }
    return '';
  }

  // ===== Cuaderno =====
  const campo = () => ({ v: '', ok: false, rara: false });
  function reiniciarCuaderno() {
    cu = { asp: { v: null, ok: false }, filt: { v: null, ok: false }, tecnico: null, guionAbierto: true, guionTocado: false, q: null, pasoFiltrado: false };
    ['mmez', 'mfe', 'mas', 'vnec', 'vecho', 'msal', 'mare', 'suma', 'pfe', 'par', 'psa'].forEach(k => { cu[k] = campo(); });
  }
  const cerca = (a, b, tol) => Math.abs(a - b) <= tol + 1e-9;
  function comprobar(id) {
    const c = cu[id], v = num(c.v), d = datos(), L = lectura();
    c.ok = false; c.rara = false;
    if (c.v === '') return;
    const mal = s => { c.rara = true; tecnico('mal', s); }, bien = s => { c.ok = true; tecnico('bien', s); };
    if (isNaN(v)) return mal(i18n.t("Escribe solo el número, con coma decimal. La unidad ya está al lado."));
    if (id === 'mmez') {
      if (lab.vid.en !== 'plato' || contVid() < 1 || masa(lab.frasco) > 1) return mal(i18n.t("Para pesar la mezcla tiene que estar sobre el vidrio de reloj, en el plato de la balanza."));
      if (!lab.bal.on) return mal(i18n.t("La balanza está apagada: pulsa ON."));
      if (cerca(v, contVid(), 0.011)) { lab.snap.mmez = contVid(); return bien(cerca(L, contVid(), 0.011) ? i18n.t("Bien: la masa de la mezcla, con los dos decimales de la balanza.") : i18n.t("Bien restado: la balanza no estaba tarada y marcaba también el vidrio de reloj.")); }
      if (cerca(v, contVid() + VID_M, 0.011)) return mal(i18n.t("Esa masa incluye el vidrio de reloj: no pulsaste TARA con él vacío. El vidrio pesa {0}: réstalo.", { 0: g2(VID_M) }));
      return mal(i18n.t("No coincide con la balanza. Copia la lectura con sus dos decimales."));
    }
    if (id === 'mfe') {
      const vc = lab.vid.c;
      if (lab.vid.en !== 'plato' || vc.fe < 0.01) return mal(i18n.t("Para pesar el hierro tiene que estar en el vidrio de reloj, sobre el plato."));
      if (lab.iman.en === 'vidrio') return mal(i18n.t("Sobre el vidrio están también la bolsa y el imán: tira del imán para sacarlo."));
      if (vc.are + vc.sal > 0.05) return mal(i18n.t("En el vidrio hay arena y sal además de hierro. Vuélcalas antes en el vaso."));
      if (cerca(v, vc.fe, 0.011)) { lab.snap.mfe = vc.fe; return bien(i18n.t("Bien: esa es la masa del hierro que has separado.{0}", { 0: (lab.iman.feN > 0.05 ? i18n.t(" (Parte sigue pegada al imán.)") : '') })); }
      if (cerca(v, vc.fe + VID_M, 0.011) || cerca(v, L, 0.011)) return mal(i18n.t("La balanza no marca solo el hierro: revisa la tara. El vidrio de reloj pesa {0}.", { 0: g2(VID_M) }));
      return mal(i18n.t("No coincide con la balanza."));
    }
    if (id === 'mas') {
      if (!cu.mmez.ok || !cu.mfe.ok) return mal(i18n.t("Antes hacen falta la masa de la mezcla y la del hierro."));
      if (cerca(v, num(cu.mmez.v) - num(cu.mfe.v), 0.011)) return bien(i18n.t("Bien: lo que no es hierro es arena y sal, {0} − {1}.", { 0: coma(num(cu.mmez.v), 2), 1: coma(num(cu.mfe.v), 2) }));
      return mal(i18n.t("Lo que queda al quitar el hierro: masa de la mezcla menos masa del hierro."));
    }
    if (id === 'vnec') {
      const mas = num(cu.mas.v), obj = mas / SOL;
      if (!cu.mas.ok) return mal(i18n.t("Antes calcula la masa de arena + sal."));
      if (cerca(v, obj, 1)) return bien(i18n.t("Bien: si los {0} g fueran todos sal harían falta {1} mL (36 g por cada 100). Con esa agua seguro que se disuelve toda.", { 0: coma(mas, 2), 1: coma(obj, 1) }));
      if (cerca(v, mas / 0.38, .8)) return mal(i18n.t("Has usado la solubilidad a 80 °C. El agua del frasco lavador está a 20 °C: 36 g por cada 100 g de agua."));
      if (cerca(v, mas * SOL, .5)) return mal(i18n.t("Al revés: 36 g de sal necesitan 100 g de agua, así que {0} g necesitan {1} · 100 / 36.", { 0: coma(mas, 2), 1: coma(mas, 2) }));
      if (cerca(v, 100, .5)) return mal(i18n.t("100 mL disuelven hasta 36 g de sal. ¿Cuánta agua hace falta para {0} g?", { 0: coma(mas, 2) }));
      return mal(i18n.t("No sabes cuánta sal hay, así que ponte en el peor caso: que los {0} g fueran todos sal. Cada 36 g necesitan 100 g de agua (100 mL).", { 0: coma(mas, 2) }));
    }
    if (id === 'vecho') {
      if (lab.vaso.vertido) { c.ok = true; return tecnico('info', i18n.t("Ya has empezado a verter, así que el vaso no tiene toda el agua que echaste. Queda apuntado lo que has escrito.")); }
      if (lab.vaso.vw < 1) return mal(i18n.t("Todavía no hay agua en el vaso."));
      if (!cerca(v, lab.vaso.vw, 5)) return mal(i18n.t("Mira las marcas del vaso (cada 20 mL): el nivel está cerca de {0} mL.", { 0: (Math.round(lab.vaso.vw / 5) * 5) }));
      const falta = (lab.vaso.c.sal + lab.vaso.salD) / SOL;
      if (lab.vaso.vw < falta - 0.5) { c.ok = true; return tecnico('mal', i18n.t("Apuntado. Pero con {0} mL no cabe toda la sal: la disolución se satura y quedan cristales en el fondo (míralos con la lupa). Si filtras así, esa sal se queda con la arena.", { 0: Math.round(lab.vaso.vw) })); }
      if (lab.vaso.vw > aguaPeor() * 1.6) { c.ok = true; return tecnico('info', i18n.t("Apuntado. Has echado bastante más agua de la necesaria: la sal se disuelve igual, pero la evaporación tardará más.")); }
      return bien(lab.vaso.c.sal > 0.05 ? i18n.t("Bien. Remueve hasta que no queden cristales (compruébalo con la lupa).") : i18n.t("Bien: hay agua de sobra para toda la sal y no quedan cristales. La disolución no está saturada."));
    }
    if (id === 'msal') {
      const cc = lab.cap, m = contCap();
      if (cc.en !== 'plato') return mal(i18n.t("Para pesar la sal, lleva la cápsula al plato de la balanza."));
      if (lab.erl.vol > 0.6) return mal(i18n.t("Aún queda filtrado en el erlenmeyer: ahí sigue parte de la sal."));
      if (cerca(v, m, 0.011)) { lab.snap.sal = { sal: cc.sal, are: cc.are, agua: cc.vol + cc.hum }; return bien(cerca(L, m, 0.011) ? i18n.t("Apuntado: lo que hay en la cápsula.") : i18n.t("Bien restada la cápsula.")); }
      if (cerca(v, m + CAP_M, 0.011)) return mal(i18n.t("Esa masa incluye la cápsula: no la taraste vacía. La cápsula pesa {0} (lo pone en su base): réstala.", { 0: g2(CAP_M) }));
      return mal(i18n.t("No coincide con la balanza."));
    }
    if (id === 'mare') {
      const vc = lab.vid.c;
      if (!lab.vid.dePapel || lab.vid.en !== 'plato') return mal(i18n.t("Para pesar la arena tiene que estar en el vidrio de reloj, sobre el plato."));
      if (cerca(v, masa(vc), 0.011)) { lab.snap.are = Object.assign({}, vc); return bien(cerca(L, masa(vc), 0.011) ? i18n.t("Apuntado: lo que hay en el vidrio de reloj.") : i18n.t("Bien restado el vidrio de reloj.")); }
      if (cerca(v, masa(vc) + VID_M, 0.011) || cerca(v, L, 0.011)) return mal(i18n.t("La balanza no marca solo la arena: revisa la tara. El vidrio de reloj pesa {0}.", { 0: g2(VID_M) }));
      return mal(i18n.t("No coincide con la balanza."));
    }
    if (id === 'suma') {
      if (!cu.mfe.ok || !cu.msal.ok || !cu.mare.ok) return mal(i18n.t("Antes hacen falta las tres masas."));
      if (cerca(v, num(cu.mfe.v) + num(cu.msal.v) + num(cu.mare.v), 0.011)) return bien(i18n.t("Bien sumado. Compárala con la masa de la mezcla."));
      return mal(i18n.t("Suma las masas de hierro, arena y sal."));
    }
    if (id === 'pfe' || id === 'par' || id === 'psa') {
      const m = num(cu[{ pfe: 'mfe', par: 'mare', psa: 'msal' }[id]].v), tot = num(cu.mmez.v), obj = m / tot * 100;
      if (isNaN(m)) return mal(i18n.t("Antes hace falta esa masa."));
      if (cerca(v, obj, 0.06)) return bien(i18n.t("Bien: {0} / {1} · 100.", { 0: coma(m, 2), 1: coma(tot, 2) }));
      if (cerca(v, m / tot, 0.006)) return mal(i18n.t("Te falta multiplicar por 100."));
      return mal(i18n.t("% en masa = masa de la sustancia / masa de la mezcla · 100, con un decimal."));
    }
  }
  function elegir(id, val) {
    const c = cu[id]; c.v = val; c.ok = false;
    if (id === 'asp') {
      if (lab.mirada < .5) { c.v = null; return tecnico('mal', i18n.t("Mira antes la mezcla con la lupa: arrastra el recuadro azul hasta el frasco.")); }
      if (val === 'het') { c.ok = true; tecnico('bien', i18n.t("Heterogénea: con la lupa se distinguen granos de arena, cristales blancos de sal y limaduras oscuras.")); } else tecnico('mal', i18n.t("Mira otra vez con la lupa: ¿todos los granos son iguales?"));
    } else {
      if (lab.laser.tubo < .4 || lab.laser.filt < .4) { c.v = null; return tecnico('mal', lab.laser.tubo < .4 ? i18n.t("Antes, apunta el láser al tubo con leche para ver cómo es un haz que sí se ve. Lleva el láser a su derecha.") : i18n.t("Apunta ahora el láser al filtrado: llévalo a la derecha del erlenmeyer, a la altura del líquido.")); }
      const buena = turbio() ? 'part' : 'dis';
      if (val === buena) { c.ok = true; tecnico(turbio() ? 'mal' : 'bien', turbio() ? i18n.t("Cierto: el haz se ve, así que lleva partículas. Se coló arena fina al rebosar el papel. En el laboratorio se volvería a filtrar; aquí seguimos, y esa arena acabará con la sal.") : i18n.t("Bien: el haz apenas se ve en el filtrado y en el tubo con leche sí (efecto Tyndall). El filtrado es una disolución: la sal está, pero en partículas demasiado pequeñas para desviar la luz.")); }
      else tecnico('mal', turbio() ? i18n.t("Compara con el tubo: en tu filtrado el haz también se ve.") : i18n.t("Compara con el tubo con leche: en el filtrado el haz apenas se ve."));
    }
  }
  function todo() { pintarCuaderno(); }

  function htmlGuion() {
    const ps = pasos(), d = datos();
    if (!guiada()) {
      return i18n.t("<section class=\"hoja libre\" id=\"hoja-guion\"><div class=\"cab\"><h2>Práctica libre</h2><span class=\"nota\">{0}</span></div><div class=\"obj\"><b>Objetivo:</b> separar la mezcla y averiguar cuánto lleva de cada sustancia ({1}).</div><ol class=\"proc\">{2}</ol><div class=\"obj\">El material se coge y se lleva con el puntero, como en el laboratorio. El recuadro azul elige lo que amplía la lupa.</div></section>", { 0: nombreMez(st.mez), 1: (st.curso === 3 ? i18n.t("masa y % en masa") : 'masa'), 2: ps.map((p, i) => '<li><i>' + (i + 1) + '</i>' + p[0] + '</li>').join('') });
    }
    const a = pasoActual(); void d;
    if (a >= 8 && !cu.guionTocado) cu.guionAbierto = false;
    const cab = i18n.t("<button class=\"cab\" id=\"b-guion\" aria-expanded=\"{0}\"><h2>Guion de la práctica</h2><span class=\"nota\"{1}>{2} {3}</span></button>", { 0: cu.guionAbierto, 1: (a >= 8 ? ' style="color:var(--bien);font-weight:650"' : ''), 2: (a >= 8 ? i18n.t("✓ 8 de 8") : i18n.t("Paso {0} de 8", { 0: (a + 1) })), 3: (cu.guionAbierto ? '▴' : '▾') });
    if (!cu.guionAbierto) return '<section class="hoja cerrada" id="hoja-guion">' + cab + '</section>';
    return '<section class="hoja" id="hoja-guion">' + cab +
      (a === 0 ? i18n.t("<div class=\"obj\"><b>Objetivo:</b> separar la mezcla y averiguar cuánto lleva de cada sustancia.</div>") : '') +
      '<ol class="proc">' + (a > 1 ? i18n.t("<li class=\"hecho\"><i>✓</i>Pasos 1 a {0} hechos</li>", { 0: Math.min(a, 8) }) : '') + ps.map((p, i) => i < a ? (a > 1 ? '' : '<li class="hecho"><i>✓</i>' + p[0] + '</li>') : i === a ? '<li class="ahora"><i>' + (i + 1) + '</i><div><b>' + p[0] + '</b><span>' + p[1] + '</span></div></li>' : '<li><i>' + (i + 1) + '</i>' + p[0] + '</li>').join('') + '</ol></section>';
  }
  function caja(id) {
    const c = cu[id], cls = 'caja' + (c.ok ? ' hecha' : c.rara ? ' rara' : '');
    return i18n.t("<input class=\"{0}\" id=\"c-{1}\" value=\"{2}\" inputmode=\"decimal\" autocomplete=\"off\"{3} aria-label=\"{4}\">", { 0: cls, 1: id, 2: c.v.replace(/"/g, ''), 3: (c.ok && guiada() ? ' readonly' : ''), 4: id });
  }
  const fila = (sim, nom, id, inc) => '<div class="fila"><div class="mag"><b>' + sim + '</b> <span>' + nom + '</span></div>' + caja(id) + '<div class="inc">' + inc + '</div><div class="tic">' + (cu[id].ok ? '✓' : '') + '</div></div>';
  const filaElige = (tit, sub, id, ops) => '<div class="fila2"><div><b>' + tit + '</b> <span>' + sub + '</span></div><div class="elige">' + ops.map(o => '<button data-e="' + id + '" data-v="' + o[0] + '" class="' + (cu[id].v === o[0] ? (cu[id].ok || !guiada() ? 'on' : 'mal') : '') + '" aria-pressed="' + (cu[id].v === o[0]) + '">' + o[1] + '</button>').join('') + '</div><div class="tic">' + (cu[id].ok ? '✓' : '') + '</div></div>';
  function htmlFilas(p) {
    let h = '';
    if (p < 3) h += filaElige(i18n.t("Aspecto"), i18n.t("de la mezcla"), 'asp', [['het', i18n.t("Heterogénea")], ['hom', i18n.t("Homogénea")]]);
    if (p >= 1) h += fila('m', i18n.t("de la mezcla"), 'mmez', i18n.t("± 0,01 g"));
    if (p >= 2) { h += fila('m', i18n.t("del hierro"), 'mfe', i18n.t("± 0,01 g")); h += fila('m', i18n.t("arena + sal"), 'mas', 'g'); }
    if (p >= 3) { if (st.curso === 3) h += fila('V', i18n.t("de agua necesaria"), 'vnec', 'mL'); h += fila('V', i18n.t("de agua que echo"), 'vecho', '± 5 mL'); }
    if (p >= 5) h += filaElige(i18n.t("El filtrado"), 'es…', 'filt', [['dis', i18n.t("Disolución")], ['part', i18n.t("Lleva partículas")]]);
    if (p >= 6) h += fila('m', i18n.t("de la sal"), 'msal', i18n.t("± 0,01 g"));
    if (p >= 7) { h += fila('m', i18n.t("de la arena"), 'mare', i18n.t("± 0,01 g")); h += fila(i18n.t("Suma"), i18n.t("de las tres"), 'suma', 'g'); if (st.curso === 3) { h += fila('%', i18n.t("de hierro"), 'pfe', '%'); h += fila('%', i18n.t("de arena"), 'par', '%'); h += fila('%', i18n.t("de sal"), 'psa', '%'); } }
    return h;
  }
  // Informe del técnico: composición real y causa visible de cada desvío
  function htmlInforme() {
    const d = datos(), mf = num(cu.mfe.v), ma = num(cu.mare.v), ms = num(cu.msal.v), tot = num(cu.mmez.v), suma = mf + ma + ms, rec = suma / tot * 100, S = lab.snap, sa = S.are || comp(), ss = S.sal || { sal: 0, are: 0, agua: 0 };
    const pc = m => coma(m / tot * 100, 1) + ' %';
    let h = i18n.t("<table class=\"t3\"><tr><th>Sustancia</th><th>Cómo la separo</th><th>Masa</th><th>% en masa</th></tr><tr><td>Hierro</td><td>Imán</td><td>{0}</td><td class=\"calc\">{1}</td></tr><tr><td>Arena</td><td>Filtrar y secar</td><td>{2}</td><td class=\"calc\">{3}</td></tr><tr><td>Sal</td><td>Evaporar</td><td>{4}</td><td class=\"calc\">{5}</td></tr><tr><td>Suma</td><td></td><td class=\"calc\">{6}</td><td class=\"calc\">{7} %</td></tr></table>", { 0: g2(mf), 1: pc(mf), 2: g2(ma), 3: pc(ma), 4: g2(ms), 5: pc(ms), 6: g2(suma), 7: coma(rec, 1) });
    const dif = suma - tot;
    h += i18n.t("<div class=\"res{0}\"><b>Recuperado: {1} %</b> de {2}. {3}</div>", { 0: (Math.abs(rec - 100) > 3 ? ' flojo' : ''), 1: coma(rec, 1), 2: g2(tot), 3: (Math.abs(dif) < 0.005 ? i18n.t("Cuadra.") : dif < 0 ? i18n.t("Faltan {0}.", { 0: g2(-dif) }) : i18n.t("Sobran {0}.", { 0: g2(dif) })) });
    const L = [], u = 0.025, lim = v => v > u, im = lab.iman;
    // hierro
    if (lim(im.feN)) L.push(i18n.t("Del hierro, {0} siguen pegados al imán: sin bolsa las limaduras no se sueltan.", { 0: g2(im.feN) }));
    if (lim(sa.fe)) L.push(i18n.t("En tu arena hay {0} de limaduras que el imán no llegó a recoger.", { 0: g2(sa.fe) }));
    // arena
    if (lim(sa.agua)) L.push(i18n.t("Tu arena llevaba todavía {0} de agua: estaba húmeda (más oscura) y por eso pesa de más.", { 0: g2(sa.agua) }));
    if (lim(sa.sal)) L.push(i18n.t("Con la arena se quedaron {0} de sal sin disolver: faltó agua, la disolución se saturó.", { 0: g2(sa.sal) }));
    if (lim(sa.salR)) L.push(i18n.t("A la arena le quedaron {0} de sal del líquido que la empapaba, por enjuagarla poco.", { 0: g2(sa.salR) }));
    if (lim(lab.vaso.c.are)) L.push(i18n.t("En el vaso se quedaron {0} de arena: hay que arrastrarla con un poco de agua.", { 0: g2(lab.vaso.c.are) }));
    if (lim(masa(lab.papel.pegado))) L.push(i18n.t("Pegados al papel se quedaron {0} de arena.", { 0: g2(masa(lab.papel.pegado)) }));
    if (lim(ss.are)) L.push(i18n.t("Al rebosar el papel pasaron {0} de arena fina al filtrado: están pesados con la sal.", { 0: g2(ss.are) }));
    // sal
    if (lim(lab.saltado)) L.push(i18n.t("De la sal, {0} saltaron fuera de la cápsula al final de la evaporación (los puntitos blancos de la encimera).", { 0: g2(lab.saltado) }));
    if (lim(ss.agua)) L.push(i18n.t("La sal no estaba seca del todo: {0} de lo que pesaste era agua.", { 0: g2(ss.agua) }));
    if (lim(lab.vaso.salD)) L.push(i18n.t("En las gotas que mojan el vaso se quedaron {0} de sal.", { 0: g2(lab.vaso.salD) }));
    h += i18n.t("<div class=\"fia\"><b>Informe del técnico</b><p>La {0} llevaba {1} de hierro, {2} de arena y {3} de sal.</p>{4}{5}<p>Echaste {6} mL de agua al vaso (hacían falta {7} mL para esta sal) y la evaporación llevó {8} min de reloj.{9}</p></div>", { 0: nombreMez(st.mez).toLowerCase(), 1: g2(d.fe), 2: g2(d.are), 3: g2(d.sal), 4: (L.length ? '<ul>' + L.map(s => '<li>' + s + '</li>').join('') + '</ul>' : i18n.t("<p>Tus tres masas coinciden con la composición real: separación limpia.</p>")), 5: (lab.vaso.decanto > 8 ? i18n.t("<p>Dejaste reposar la arena y vertiste primero el líquido claro: eso se llama <b>decantar</b>.</p>") : ''), 6: Math.round(lab.vaso.aguaEchada), 7: coma(d.sal / SOL, 1), 8: Math.round(lab.placa.minEvap), 9: (lab.vaso.aguaEchada > d.sal / SOL * 2.2 ? i18n.t(" Con menos agua habrías tardado menos.") : '') });
    h += st.curso === 2
      ? pregunta('q', i18n.t("<b>Para pensar:</b> la sal que has recuperado, ¿es una sustancia pura?"), [i18n.t("Sí: es un solo tipo de sustancia, cloruro de sodio"), i18n.t("No: es una mezcla, porque salió de una mezcla"), i18n.t("No: al disolverse se convirtió en otra sustancia")], 0, i18n.t("Eso es: separar una mezcla da sustancias puras. Disolver y evaporar son cambios físicos: la sal sigue siendo sal."), i18n.t("Piensa qué hay en la cápsula al final: solo cristales de sal. Disolver y evaporar no cambian la sustancia."))
      : pregunta('q', i18n.t("<b>Para pensar:</b> mientras estaba disuelta no la veías. ¿Dónde estaba la sal?"), [i18n.t("Repartida por toda el agua, en partículas demasiado pequeñas para verlas"), i18n.t("Había desaparecido y volvió a formarse al calentar"), i18n.t("Se había quedado toda en el papel de filtro")], 0, i18n.t("Eso es: seguía ahí. Por eso atravesó el papel, el láser casi no la detecta y reaparece al evaporar el agua. Su masa se conserva."), i18n.t("Si hubiera desaparecido, no podrías recuperarla. Recuerda el láser y lo que quedó en la cápsula."));
    return h;
  }
  function pregunta(id, enun, ops, buena, bien, mal) {
    const v = cu[id];
    return '<div class="opc"><p>' + enun + '</p><div class="opciones">' + ops.map((o, i) => i18n.t("<label class=\"{0}\"><input type=\"radio\" name=\"q-{1}\" value=\"{2}\"{3} data-buena=\"{4}\" data-bien=\"{5}\" data-mal=\"{6}\"> {7}</label>", { 0: (v === i ? (i === buena ? 'bien' : 'mal') : ''), 1: id, 2: i, 3: (v === i ? ' checked' : ''), 4: buena, 5: bien, 6: mal, 7: o })).join('') + '</div></div>';
  }
  function htmlCuaderno() {
    let h; const d = datos();
    const tec = cu.tecnico ? i18n.t("<p class=\"tecnico {0}\" role=\"status\">{1}</p>", { 0: (cu.tecnico.tipo === 'bien' ? '' : cu.tecnico.tipo), 1: cu.tecnico.s }) : '';
    if (!guiada()) {
      h = i18n.t("<section class=\"hoja crece\" id=\"hoja-cuaderno\"><div class=\"cab\"><h2>Tu hoja</h2><span class=\"nota\">Aquí no se corrige</span></div>{0}", { 0: tec });
      h += i18n.t("<div class=\"scroll\" id=\"cu-scroll\"><p class=\"obj\">Apunta tus medidas y cálculos en el guion en papel. Estas casillas son solo para exportarlas; nadie las revisa.</p>{0}", { 0: htmlFilas(8) });
      h += i18n.t("<p class=\"obj\"><b>Material:</b> balanza de 0,01 g, vaso de 100 mL, erlenmeyer de 100 mL, embudo con papel de filtro, cápsula de porcelana ({0}), vidrio de reloj ({1}), placa calefactora, imán y bolsa, láser y tubo con leche.</p>", { 0: g2(CAP_M), 1: g2(VID_M) });
      h += i18n.t("</div><div class=\"pie\"><span class=\"nota\">{0}</span><button class=\"bot\" id=\"b-csv\">⤓ Exportar CSV</button></div></section>", { 0: nombreMez(st.mez) });
      return h;
    }
    const p = pasoActual(), fin = p >= 8; void d;
    h = i18n.t("<section class=\"hoja crece\" id=\"hoja-cuaderno\"><div class=\"cab\"><h2>Cuaderno</h2><span class=\"nota\">{0}</span></div>{1}", { 0: (fin ? nombreMez(st.mez) : i18n.t("Tú escribes; el técnico revisa")), 1: tec });
    h += '<div class="scroll" id="cu-scroll">' + (fin ? htmlInforme() : htmlFilas(p));
    h += i18n.t("</div><div class=\"pie\"><span class=\"nota\">{0}</span><button class=\"bot\" id=\"b-csv\">⤓ Exportar CSV</button></div></section>", { 0: (fin || (p >= 7 && st.curso === 3) ? i18n.t('% = masa / {0} · 100', { 0: cu.mmez.ok ? coma(num(cu.mmez.v), 2) + ' g' : i18n.t("masa de la mezcla") }) : p === 3 && st.curso === 3 ? i18n.t("Sal: 36 g por 100 g de agua") : p === 4 ? i18n.t("Enjuaga la arena 2 veces con poca agua") : nombreMez(st.mez)) });
    return h;
  }
  const col = $('#col');
  function pintarCuaderno() {
    if (!cu) return;
    const activo = document.activeElement, idFoco = activo && activo.id, selIni = activo && activo.selectionStart;
    const aMedias = activo && activo.classList && activo.classList.contains('caja') ? activo.value : null;
    const sc = $('#cu-scroll'), top = sc ? sc.scrollTop : 0, nFilas = col.querySelectorAll('.fila,.fila2').length;
    col.innerHTML = htmlGuion() + htmlCuaderno();
    const sc2 = $('#cu-scroll'); if (sc2) sc2.scrollTop = nFilas && guiada() && col.querySelectorAll('.fila,.fila2').length > nFilas ? sc2.scrollHeight : top;
    const bg = $('#b-guion'); if (bg) bg.onclick = () => { cu.guionAbierto = !cu.guionAbierto; cu.guionTocado = true; pintarCuaderno(); };
    col.querySelectorAll('input.caja').forEach(inp => {
      inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); confirmar(inp); } });
      inp.addEventListener('change', () => confirmar(inp));
    });
    col.querySelectorAll('.elige button').forEach(b => { b.onclick = () => { const id = b.dataset.e; if (cu[id].ok && guiada()) return; if (guiada()) elegir(id, b.dataset.v); else cu[id].v = b.dataset.v; pintarCuaderno(); if (cu.tecnico) anunciar(cu.tecnico.s); }; });
    col.querySelectorAll('.opciones input').forEach(r => { r.onchange = () => { const id = r.name.slice(2), ok = r.value === r.dataset.buena; cu[id] = +r.value; tecnico(ok ? 'bien' : 'mal', ok ? r.dataset.bien : r.dataset.mal); pintarCuaderno(); anunciar(cu.tecnico.s); }; });
    const b = $('#b-csv'); if (b) b.onclick = exportarCSV;
    if (idFoco && document.getElementById(idFoco)) {
      const n = document.getElementById(idFoco); n.focus({ preventScroll: true });
      if (aMedias != null && n.value !== aMedias && !n.classList.contains('hecha')) n.value = aMedias;
      if (selIni != null && n.setSelectionRange) try { n.setSelectionRange(selIni, selIni); } catch (e) { }
    }
    const ps = pista(); pistaN.hidden = !ps; if (ps) pistaN.textContent = ps;
    firmaCu = firmaCuaderno();
  }
  function confirmar(inp) {
    const id = inp.id.slice(2), v = inp.value.trim(), c = cu[id];
    if (c.v === v && (c.ok || c.rara)) return;
    c.v = v;
    if (guiada()) { comprobar(id); if (cu.tecnico) anunciar(cu.tecnico.s); }
    pintarCuaderno();
  }
  function exportarCSV() {
    const E = { het: i18n.t("Heterogénea"), hom: i18n.t("Homogénea"), dis: i18n.t("Disolución"), part: i18n.t("Lleva partículas") };
    const filas = [[i18n.t("Mezcla"), guiada() ? st.mez : i18n.t('n.º {0}', { 0: st.mez })], [i18n.t("Curso"), i18n.t(st.curso + '.º ESO')], [], [i18n.t("Aspecto de la mezcla"), E[cu.asp.v] || ''], [i18n.t("m de la mezcla (g)"), cu.mmez.v], [i18n.t("m del hierro (g)"), cu.mfe.v], [i18n.t("m arena + sal (g)"), cu.mas.v]];
    if (st.curso === 3) filas.push([i18n.t("V de agua necesaria (mL)"), cu.vnec.v]);
    filas.push([i18n.t("V de agua que echo (mL)"), cu.vecho.v], [i18n.t("El filtrado es"), E[cu.filt.v] || ''], [i18n.t("m de la sal (g)"), cu.msal.v], [i18n.t("m de la arena (g)"), cu.mare.v], [i18n.t("Suma (g)"), cu.suma.v]);
    if (st.curso === 3) filas.push([i18n.t("% de hierro"), cu.pfe.v], [i18n.t("% de arena"), cu.par.v], [i18n.t("% de sal"), cu.psa.v]);
    if (guiada() && pasoActual() >= 8) { const d = datos(); filas.push([], [i18n.t("Composición real (g): hierro"), coma(d.fe, 2)], [i18n.t("arena"), coma(d.are, 2)], [i18n.t('sal'), coma(d.sal, 2)]); }
    const csv = '﻿' + filas.map(r => r.map(c => '"' + String(c == null ? '' : c) + '"').join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'mezclas-' + st.mez.toLowerCase() + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }

  // ===== Cabecera y arranque =====
  function enlace() { const u = new URL(location.href); u.search = ''; u.searchParams.set('nivel', st.nivel); u.searchParams.set('curso', st.curso); u.searchParams.set('mezcla', st.mez); if ($('#c-fijo').checked) u.searchParams.set('fijo', '1'); return u; }
  function pintarCabecera() {
    document.querySelectorAll('#nivel button').forEach(b => { b.classList.toggle('on', b.dataset.v === st.nivel); b.setAttribute('aria-pressed', b.dataset.v === st.nivel); });
    document.querySelectorAll('#curso button').forEach(b => { b.classList.toggle('on', +b.dataset.v === st.curso); b.setAttribute('aria-pressed', +b.dataset.v === st.curso); });
    const s = $('#mezcla'), ids = Object.keys(guiada() ? MEZCLAS.guiada : MEZCLAS.libre);
    s.innerHTML = ids.map(id => i18n.t("<option value=\"{0}\"{1}>{2}</option>", { 0: id, 1: (id === st.mez ? ' selected' : ''), 2: nombreMez(id) })).join('');
    $('#enlace-clase').value = enlace().toString();
    document.body.classList.toggle('fijo', st.fijo);
    const u = enlace(); if (st.fijo) u.searchParams.set('fijo', '1');
    try { history.replaceState(null, '', '?' + u.searchParams.toString()); } catch (e) { }
  }
  // En el móvil el banco se ve por partes y se desliza con el dedo
  const XP = 0, XF = 426; let vistaX = XP, animVista = null;
  function ponerVista(x) { vistaX = clamp(x, XP, XF); svg.setAttribute('viewBox', vistaX.toFixed(1) + ' 0 520 ' + (CANTO + 12)); crearLupa(); }
  function irZona(z) {
    const de = vistaX, a = z === 'pesar' ? XP : XF, t0 = performance.now();
    if (st.zona !== z) { st.zona = z; document.querySelectorAll('#partes button').forEach(b => b.classList.toggle('on', b.dataset.z === z)); }
    cancelAnimationFrame(animVista);
    (function paso(t) { const u = clamp((t - t0) / 240, 0, 1), e = 1 - Math.pow(1 - u, 3); ponerVista(de + (a - de) * e); if (u < 1) animVista = requestAnimationFrame(paso); })(t0);
  }
  function ajustarVista() {
    if (movil.matches) ponerVista(st.zona === 'pesar' ? XP : XF);
    else { svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); crearLupa(); }
    document.querySelectorAll('#partes button').forEach(b => b.classList.toggle('on', b.dataset.z === st.zona));
  }
  function empezar() {
    reiniciarLab(); reiniciarCuaderno(); filtradoPrevio = false;
    Object.keys(piezas).forEach(k => { piezas[k].firma = null; });
    dibujarFondo(); pintarCabecera(); ajustarVista(); pintarCuaderno();
  }
  $('#b-epi').hidden = true;
  document.querySelectorAll('#nivel button').forEach(b => { b.onclick = () => { if (st.nivel === b.dataset.v) return; st.nivel = b.dataset.v; st.mez = guiada() ? 'P1' : '1'; empezar(); }; });
  document.querySelectorAll('#curso button').forEach(b => { b.onclick = () => { if (st.curso === +b.dataset.v) return; st.curso = +b.dataset.v; empezar(); }; });
  $('#mezcla').onchange = function () { st.mez = this.value; empezar(); };
  $('#b-reiniciar').onclick = () => { empezar(); anunciar(i18n.t("Material limpio. Empiezas de nuevo.")); };
  $('#b-ajustes').onclick = function () { const p = $('#pop-ajustes'); p.hidden = !p.hidden; this.setAttribute('aria-expanded', !p.hidden); $('#enlace-clase').value = enlace().toString(); };
  $('#c-fijo').onchange = () => { $('#enlace-clase').value = enlace().toString(); };
  $('#b-copiar').onclick = function () { const i = $('#enlace-clase'); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand('copy'); } this.textContent = i18n.t("Copiado"); const b = this; setTimeout(() => { b.textContent = i18n.t("Copiar enlace"); }, 1500); };
  $('#b-pantalla').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); };
  document.querySelectorAll('#partes button').forEach(b => { b.onclick = () => irZona(b.dataset.z); });
  document.querySelectorAll('.pestanas button').forEach(b => { b.onclick = () => { document.body.dataset.p = b.dataset.p; document.querySelectorAll('.pestanas button').forEach(q => q.classList.toggle('on', q === b)); }; });
  document.body.dataset.p = 'banco';
  window.addEventListener('resize', ajustarVista);
  if (movil.addEventListener) movil.addEventListener('change', () => { ajustarVista(); pintarCuaderno(); });
  empezar();
  requestAnimationFrame(t => { tPrev = t; requestAnimationFrame(bucle); });
  window.__lab = () => ({ lab: lab, cu: cu, st: st, paso: guiada() ? pasoActual() : null, lectura: lectura(), pista: pista(), datos: datos(), T_EMB: T_EMB, sitios: { vid: sitioVid(), cap: sitioCap(), iman: sitioIman(), emb: sitioEmb() } });
})();

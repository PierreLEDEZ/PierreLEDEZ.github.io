// Moteur de carte du site Relevé. La carte reste en place d'une section à l'autre ; chaque section lui donne un « mode »
// (accueil, parcours, contact) ou lui demande de s'effacer (compétences, projets).
// La géométrie vient de /releve/carte-data.js (window.CARTE_SVG, chargé par main.js) ; les textes, les étapes et les
// adresses des pages viennent de « cfg », écrit par le gabarit Astro dans la langue de la page.
// Une seule projection pour tout : 10 km = 400 unités, origine au centre de Rennes (comme l'outil qui trace les chemins).
//
// Fluidité : la carte est dessinée sur deux calques superposés. Le calque de fond (côtes, eau, grands axes) suit chaque
// image d'un vol. Le calque fin (rues, bois, bâtiments, chemins) est masqué dès que la vue bouge et ne revient, en fondu,
// qu'à l'arrêt, et seulement pour la ville affichée. Glisser la carte déplace les deux calques sans les redessiner.
export function Carte(cfg, go) {
  var LAT0 = 48.11, LON0 = -1.68, K = .04, COS = Math.cos(LAT0 * Math.PI / 180);
  function P(lat, lon) { return [400 + (lon - LON0) * COS * 111320 * K, 400 - (lat - LAT0) * 110540 * K]; }
  function V(lat, lon, w, f) { var p = P(lat, lon); return { x: p[0], y: p[1], w: w, f: f }; }
  var VIEWS = { ocean: { x: -104000, y: -2000, w: 300000 }, bzh: { x: -3300, y: 520, w: 15000 }, rennes: V(48.125, -1.68, 1050), brest: V(48.378, -4.535, 900), lannion: V(48.745, -3.46, 760), sher: V(45.3768, -71.9403, 1000) };
  var Z = cfg.carte.zoomLieu || 150;
  // Chaque lieu : sa position, le dessin de ville et le dessin rapproché auxquels il appartient, la vue utilisée quand on le choisit.
  var PLACES = {
    siradel: { name: 'Siradel', city: 'Rennes', ll: [48.16009, -1.68773], g: 'c-rennes', d: 'd-siradel', view: V(48.16009, -1.68773, Z) },
    cerv: { name: 'CERV', left: true, city: 'Plouzané, près de Brest', ll: [48.3616, -4.5708], g: 'c-brest', d: 'd-techno', view: V(48.3611, -4.5687, Z * .75) },
    orange: { name: 'Orange', city: 'Lannion', ll: [48.7555, -3.468], g: 'c-lannion', d: 'd-orange', view: V(48.7555, -3.468, Z) },
    imeon: { name: 'Imeon Energy', city: 'Brest', ll: [48.4253, -4.4825], g: 'c-brest', d: 'd-imeon', view: V(48.4253, -4.4825, Z) },
    ubo: { name: 'UBO, faculté des sciences', city: 'Brest', ll: [48.3987, -4.4996], g: 'c-brest', d: 'd-ubo', view: V(48.3987, -4.4996, Z) },
    sher: { name: 'Université de Sherbrooke', city: 'Sherbrooke, Québec', ll: [45.37838, -71.92518], g: 'c-sher', d: 'd-sher', view: V(45.37838, -71.92518, Z) },
    enib: { name: 'ENIB', city: 'Plouzané, près de Brest', ll: [48.3606, -4.5666], g: 'c-brest', d: 'd-techno', view: V(48.3611, -4.5687, Z * .75) },
    // Pas une étape : le centre de Rennes, sans plus de précision.
    moi: { name: 'Moi', me: true, city: 'Rennes', ll: [48.1113, -1.68], g: 'c-rennes', view: V(48.1113, -1.68, 520) }
  };
  // noms et villes dans la langue de la page
  Object.keys(PLACES).forEach(function (k) { var p = cfg.places[k]; if (p) { PLACES[k].name = p.name; PLACES[k].city = p.city; } });
  // Étapes du parcours, sur deux pistes. a et b : début et fin en années décimales (b absent = aujourd'hui).
  var STEPS = cfg.steps, SHORT = {};
  STEPS.forEach(function (x) { SHORT[x.id] = x.short; });
  // [nom, lat, lon, niveau] : w = échelle de l'océan, b = échelle de la Bretagne, r = échelle d'une ville
  var TOWNS = [['Océan Atlantique', 44, -36, 'w', 'sea'], ['Montréal', 45.5019, -73.5674, 'w'], ['Paris', 48.8566, 2.3522, 'w'], ['Bretagne', 48.2, -3.0, 'w'],
    ['Quimper', 47.996, -4.097, 'b'], ['Lorient', 47.7483, -3.37, 'b'], ['Vannes', 47.6582, -2.7608, 'b'], ['Saint-Brieuc', 48.5142, -2.7603, 'b'], ['Saint-Malo', 48.6493, -2.0257, 'b'], ['Lannion', 48.7326, -3.4566, 'b'], ['Rennes', 48.1113, -1.68, 'b'], ['Brest', 48.3904, -4.4861, 'b'],
    ['Cesson-Sévigné', 48.1212, -1.603, 'r'], ['Saint-Grégoire', 48.1517, -1.6855, 'r'], ['Pacé', 48.1478, -1.7739, 'r'], ['Bruz', 48.0245, -1.7459, 'r'], ['Chantepie', 48.0892, -1.6163, 'r'], ['Betton', 48.1826, -1.6427, 'r'], ['Saint-Jacques-de-la-Lande', 48.0655, -1.7172, 'r'],
    ['Plouzané', 48.381, -4.621, 'r'], ['Guilers', 48.425, -4.558, 'r'], ['Le Relecq-Kerhuon', 48.409, -4.397, 'r'], ['Brest centre', 48.3904, -4.4861, 'r'],
    ['Lannion centre', 48.7326, -3.4566, 'r'], ['Ploubezre', 48.705, -3.448, 'r'], ['Pleumeur-Bodou', 48.772, -3.516, 'r'], ['Perros-Guirec', 48.814, -3.444, 'r'],
    ['Sherbrooke centre', 45.4042, -71.8929, 'r'], ['Lennoxville', 45.366, -71.857, 'r'], ['Rock Forest', 45.357, -71.997, 'r']];
  TOWNS.forEach(function (t) { if (cfg.ui.towns[t[0]]) t[0] = cfg.ui.towns[t[0]]; });
  // Ce que chaque section montre : part de la largeur où se pose le lieu visé, marge gauche sans étiquettes, lieux épinglés.
  var MODES = {
    accueil: { f: .64, left: .3, pins: ['siradel', 'moi'] },
    parcours: { f: .5, left: 0, pins: ['siradel', 'cerv', 'orange', 'imeon', 'ubo', 'sher', 'enib'] },
    contact: { f: .66, left: .34, pins: ['moi'] },
    cache: { f: .5, left: 0, pins: [] }
  };

  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  var box = $('map'), plan = $('plan'), svg = $('svg'), fin = $('svgf'), over = $('over'), card = $('card'), rail = $('rail'), ctl = $('ctl');
  svg.innerHTML = window.CARTE_SVG || '';
  var world = $('world'), bzh = $('bzh'), arc = $('arc'), plane = $('plane'),
      still = matchMedia('(prefers-reduced-motion: reduce)').matches, v = { x: 0, y: 0, w: 1, f: .5 }, marks = [], anim = 0, current = null, cities = {}, dets = {},
      mode = 'accueil', held = false, M = MODES.accueil, R = { width: 1, height: 1, left: 0, top: 0 }, moving = false, settleT = 0, drag = null, stepNow = null;

  // ---- deux calques : les couches fines quittent le calque de fond ----
  // Un tracé géant est redécoupé en une grille de tracés plus petits : le navigateur écarte alors d'un coup
  // tout ce qui est hors de la vue, au lieu de reparcourir la ville entière à chaque image.
  function tile(p, n) {
    var d = p.getAttribute('d') || ''; if (d.length < 12000) return;
    var subs = d.split('M'), pts = [], i, x0 = 1e12, x1 = -1e12, y0 = 1e12, y1 = -1e12;
    for (i = 0; i < subs.length; i++) {
      var m = /^\s*(-?[\d.]+)[ ,](-?[\d.]+)/.exec(subs[i]); if (!m) { pts.push(null); continue; }
      var x = +m[1], y = +m[2]; pts.push([x, y]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    var bins = {}, w = (x1 - x0) / n || 1, h = (y1 - y0) / n || 1;
    for (i = 0; i < subs.length; i++) { if (!pts[i]) continue; var k = Math.min(n - 1, Math.floor((pts[i][0] - x0) / w)) + '_' + Math.min(n - 1, Math.floor((pts[i][1] - y0) / h)); (bins[k] = bins[k] || []).push(subs[i]); }
    Object.keys(bins).forEach(function (k) { var q = document.createElementNS(NS, 'path'); q.setAttribute('class', p.getAttribute('class')); q.setAttribute('d', 'M' + bins[k].join('M')); p.parentNode.insertBefore(q, p); });
    p.parentNode.removeChild(p);
  }
  Array.prototype.slice.call(svg.querySelectorAll('.city path,.det path')).forEach(function (p) { tile(p, p.parentNode.getAttribute('class') === 'det' ? 5 : 7); });
  [['c-rennes', VIEWS.rennes], ['c-brest', VIEWS.brest], ['c-lannion', VIEWS.lannion], ['c-sher', VIEWS.sher]].forEach(function (c) {
    var g = $(c[0]); if (!g) return;
    var f = document.createElementNS(NS, 'g'); f.setAttribute('class', 'city');
    Array.prototype.slice.call(g.querySelectorAll('.rd2,.wd')).forEach(function (p) { f.appendChild(p); });
    fin.appendChild(f);
    cities[c[0]] = { el: g, fin: f, x: c[1].x, y: c[1].y };
  });
  Object.keys(PLACES).forEach(function (k) {
    var p = PLACES[k]; if (!p.d || dets[p.d]) return;
    var g = $(p.d); if (!g) return;
    fin.appendChild(g); dets[p.d] = { el: g, x: p.view.x, y: p.view.y };
  });
  var LAYERS = cfg.carte.couches || {};
  Object.keys(LAYERS).forEach(function (k) { if (LAYERS[k] === false) { svg.classList.add('sans-' + k); fin.classList.add('sans-' + k); } });

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function mark(e, ll, lvl) { var p = P(ll[0], ll[1]); e._x = p[0]; e._y = p[1]; e._l = lvl; over.appendChild(e); marks.push(e); return e; }
  TOWNS.forEach(function (t) { mark(el('span', 'tw' + (t[4] ? ' ' + t[4] : ''), t[0]), [t[1], t[2]], t[3]); });
  Object.keys(PLACES).forEach(function (id) {
    var p = PLACES[id], b = el('button', 'pin'); b.type = 'button'; b.setAttribute('aria-label', p.name + ', ' + p.city);
    b.appendChild(el('i')); b.appendChild(el('span', '', p.name));
    b.onclick = function () { if (mode === 'parcours') go(cfg.routes.parcours + '#' + id); else if (mode === 'accueil') document.dispatchEvent(new CustomEvent('lieu', { detail: id })); else select(id); };   // à l'accueil, l'épingle ouvre le panneau du poste actuel (site.js)
    p.pin = mark(b, p.ll, 'p'); b._id = id; if (p.left) { b.classList.add('lft'); b._left = true; } if (p.me) b.classList.add('me');
  });

  // la carte occupe toute la page : ses dimensions sont lues sans tenir compte du glissement en bandeau
  function measure() { R = { width: box.offsetWidth || 1, height: box.offsetHeight || 1, left: 0, top: 0 }; marks.forEach(function (e) { e._w = 0; }); }
  function box4(vb) { var h = vb.w * R.height / R.width; return [vb.x - vb.w * vb.f, vb.y - h / 2, vb.w, h]; }
  // opacité d'un groupe du calque de fond : portée par chaque tracé (variable --o), ce qui évite au navigateur
  // de composer le groupe entier à part à chaque image d'un vol
  function op(g, o) { o = Math.round(o * 50) / 50; if (g._o !== o) { g._o = o; g.style.setProperty('--o', o); } }
  // le calque de fond et les étiquettes, à chaque image
  function apply() {
    var h = v.w * R.height / R.width, s = R.width / v.w, cx = v.x + (.5 - v.f) * v.w;
    svg.setAttribute('viewBox', box4(v).join(' '));
    // trois niveaux de détail : côtes du monde, contour de la Bretagne, rues d'une ville, puis le détail d'un lieu
    var far = Math.max(0, Math.min(1, (v.w - 14000) / 16000)), near = Math.max(0, Math.min(1, (4600 - v.w) / 2800));
    world.style.display = far ? '' : 'none'; op(world, far);
    bzh.style.display = v.w < 140000 && near < 1 ? '' : 'none'; op(bzh, (1 - far * .6) * (1 - near));
    Object.keys(cities).forEach(function (id) { var c = cities[id], vis = near > 0 && Math.abs(c.x - cx) < v.w / 2 + 460 && Math.abs(c.y - v.y) < h / 2 + 460; c.el.style.display = vis ? '' : 'none'; op(c.el, near); c.vis = vis; c.near = near; });
    over.classList.toggle('near', v.w < 700); over.classList.toggle('ville', v.w < 2600);
    plane.setAttribute('r', (v.w * .005).toFixed(1));
    labels(0, 0);
  }
  function labels(dx, dy) {
    var s = R.width / v.w;
    marks.forEach(function (e) {
      var x = (e._x - v.x) * s + R.width * v.f + dx, y = (e._y - v.y) * s + R.height / 2 + dy;
      var show = e._l === 'p' ? e._in && (v.w < 26000 || e.classList.contains('on')) : e._l === 'w' ? v.w > 30000 : e._l === 'b' ? v.w > 3800 && v.w <= 30000 : v.w < 2600;
      show = show && x > R.width * M.left && x < R.width - 20 && y > 70 && y < R.height - 20;
      if (show !== e._s) { e._s = show; e.style.display = show ? '' : 'none'; }
      if (!show) return;
      if (e._left) { if (!e._w) e._w = e.offsetWidth; x -= e._w - 26; }
      e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    });
  }
  // le calque fin : seulement à l'arrêt, seulement ce qui est dans la vue
  function settle() {
    moving = false; clearTimeout(settleT);
    if (held) return;   // une section qui va effacer la carte n'a pas besoin du détail
    var h = v.w * R.height / R.width, cx = v.x + (.5 - v.f) * v.w, any = false, later = [];
    var close = Math.max(0, Math.min(1, (560 - v.w) / 260));
    Object.keys(cities).forEach(function (id) { var c = cities[id]; c.fin.style.display = c.vis ? '' : 'none'; c.fin.style.opacity = c.near; any = any || c.vis; });
    Object.keys(dets).forEach(function (id) { var d = dets[id], vis = close > 0 && Math.abs(d.x - cx) < v.w / 2 + 90 && Math.abs(d.y - v.y) < h / 2 + 90; d.el.style.display = 'none'; d.el.style.opacity = close; if (vis) later.push(d.el); });
    if (!any) { fin.style.display = 'none'; return; }
    fin.setAttribute('viewBox', box4(v).join(' '));
    fin.style.transition = 'none'; fin.style.opacity = 0; fin.style.display = '';
    if (still) { later.forEach(function (e) { e.style.display = ''; }); fin.style.opacity = 1; return; }
    // le calque est dessiné à l'arrêt, en deux temps (rues, puis bâtiments), et seulement ensuite fondu : le fondu ne coûte rien
    var n = 0;
    (function next() {
      if (moving) return;
      if (n === 1) later.forEach(function (e) { e.style.display = ''; });
      if (n++ < 3) { requestAnimationFrame(next); return; }
      if (revealId && PLACES[revealId]) {
        // première arrivée : les rues apparaissent dans un cercle qui s'élargit autour du lieu.
        // Le calque fin, déjà dessiné, ne bouge pas : seul le cadre rond qui le découpe grandit, donc rien n'est redessiné.
        var pin = PLACES[revealId].pin, q = screen(pin._x, pin._y), t0 = 0;
        var far = Math.ceil(Math.hypot(Math.max(q[0], R.width - q[0]), Math.max(q[1], R.height - q[1]))) + 20;
        revealId = null; revealing = true;
        fin.style.transition = 'none'; fin.style.width = R.width + 'px'; fin.style.height = R.height + 'px'; fin.style.right = 'auto'; fin.style.bottom = 'auto';
        voile.classList.add('cercle');
        (function grow(now) {
          if (!revealing) return;
          if (!t0) t0 = now;
          var t = Math.min(1, (now - t0) / REVEAL), r = far * ease(t) * (1 - .25 * (1 - t)), x = q[0] - r, y = q[1] - r;
          voile.style.left = x.toFixed(1) + 'px'; voile.style.top = y.toFixed(1) + 'px'; voile.style.width = voile.style.height = (2 * r).toFixed(1) + 'px';
          fin.style.left = (-x).toFixed(1) + 'px'; fin.style.top = (-y).toFixed(1) + 'px';
          if (!t) fin.style.opacity = 1;
          if (t < 1) requestAnimationFrame(grow); else unveil();
        })(0);
        return;
      }
      fin.style.transition = 'opacity .45s'; fin.style.opacity = 1;
    })();
  }
  var revealId = null, revealing = false, REVEAL = 1700, voile = $('voile');   // REVEAL : durée du cercle d'arrivée, en millisecondes
  function unveil() {
    if (!revealing) return; revealing = false; voile.classList.remove('cercle');
    ['left', 'top', 'width', 'height'].forEach(function (k) { voile.style[k] = ''; fin.style[k] = ''; }); fin.style.right = ''; fin.style.bottom = '';
  }
  function move() { unveil(); if (!moving) { moving = true; fin.style.transition = 'none'; fin.style.opacity = 0; } clearTimeout(settleT); }
  function rest(ms) { clearTimeout(settleT); settleT = setTimeout(settle, ms || 0); }

  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function full(to) { return { x: to.x, y: to.y, w: to.w, f: to.f === undefined ? M.f : to.f }; }
  // une étape de vol : zoom et déplacement ensemble, le centre suivant l'échelle pour que la destination reste en place
  function leg(to, ms, tick, done) {
    var f = { x: v.x, y: v.y, w: v.w, f: v.f }, t0 = performance.now();
    (function step(now) {
      var t = Math.min(1, (now - t0) / ms), e = ease(t);
      v.w = f.w * Math.pow(to.w / f.w, e);
      var k = Math.abs(to.w - f.w) < 1 ? e : (v.w - f.w) / (to.w - f.w);
      v.x = f.x + (to.x - f.x) * k; v.y = f.y + (to.y - f.y) * k; v.f = f.f + (to.f - f.f) * e; apply(); if (tick) tick(t);
      if (t < 1) anim = requestAnimationFrame(step); else if (done) done();
    })(t0);
  }
  // un long trajet monte assez haut pour voir les deux bouts, puis redescend ; au-dessus de l'océan il trace aussi la route
  function fly(to, ms, done) {
    cancelAnimationFrame(anim); to = full(to);
    function end() { route(null); rest(60); if (done) done(); }
    if (still || !ms) { move(); v = to; apply(); settle(); route(null); if (done) done(); return; }
    move();
    var d = Math.hypot(to.x - v.x, to.y - v.y);
    if (d < 2.2 * Math.max(v.w, to.w)) { route(null); leg(to, ms, null, end); return; }
    var ocean = d > 60000, from = { x: v.x, y: v.y }, mid = { x: (v.x + to.x) / 2, y: (v.y + to.y) / 2 - (ocean ? d * .07 : 0), w: Math.max(d * 1.55, v.w, to.w), f: (v.f + to.f) / 2 };
    if (ocean) route(from, to); else route(null);
    leg(mid, ms * (ocean ? .9 : .55), function (t) { if (ocean) trip(t * .5); }, function () { leg(to, ms * (ocean ? .9 : .55), function (t) { if (ocean) trip(.5 + t * .5); }, end); });
  }
  // changement de section : vol si la destination est proche, fondu sinon (pas de traversée d'océan pour ouvrir une page)
  function travel(to, done) {
    cancelAnimationFrame(anim); to = full(to);
    var d = Math.hypot(to.x - v.x, to.y - v.y);
    if (still) { fly(to, 0, done); return; }
    if (d < 3000 && v.w < 6000) { fly(to, 1100, done); return; }
    plan.style.transition = 'opacity .28s'; plan.style.opacity = 0; over.style.transition = 'opacity .28s'; over.style.opacity = 0;
    setTimeout(function () { move(); v = to; apply(); settle(); route(null); plan.style.opacity = ''; over.style.opacity = ''; setTimeout(function () { plan.style.transition = ''; over.style.transition = ''; if (done) done(); }, 300); }, 290);
  }
  function curve(a, b) {
    var d = Math.hypot(b.x - a.x, b.y - a.y), lift = d > 60000 ? .16 : .08;
    return 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'Q' + ((a.x + b.x) / 2).toFixed(1) + ' ' + ((a.y + b.y) / 2 - d * lift).toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
  }
  function route(a, b) {
    if (!a) { arc.setAttribute('d', ''); plane.style.display = 'none'; return; }
    arc.setAttribute('d', curve(a, b)); arc.style.strokeDashoffset = 1; plane.style.display = '';
  }
  function trip(t) {
    var e = ease(Math.min(1, Math.max(0, t))), len = arc.getTotalLength(), p = arc.getPointAtLength(len * e);
    arc.style.strokeDashoffset = 1 - e; plane.setAttribute('cx', p.x); plane.setAttribute('cy', p.y);
  }
  function pins(id) { Object.keys(PLACES).forEach(function (k) { PLACES[k].pin.classList.toggle('on', k === id); }); }
  function fill(build) {
    card.classList.add('swap');
    setTimeout(function () { card.textContent = ''; if (build) { build(); card.classList.remove('swap'); card.hidden = false; } else card.hidden = true; }, still ? 0 : 220);
  }
  function step(id) { for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === id) return STEPS[i]; return null; }

  // ---- accueil et contact : choisir un lieu ----
  function select(id, ms) {
    current = id; var p = PLACES[id], s = step(id);
    pins(id);
    fill(function () {
      card.appendChild(el('h2', '', p.name)); card.appendChild(el('p', '', p.city));
      if (s) { var d = el('div', 'st'); d.appendChild(el('strong', '', s.title)); d.appendChild(el('time', '', s.date)); if (s.desc) d.appendChild(el('p', '', s.desc)); card.appendChild(d); }
    });
    fly(p.view, ms === undefined ? 1800 : ms);
  }

  // ---- parcours : deux pistes sur un même axe de temps ----
  var NOW = (function () { var d = new Date(); return d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12; })(), T0 = 2015.3, T1 = NOW + .25;
  function pct(t) { return ((t - T0) / (T1 - T0) * 100).toFixed(2) + '%'; }
  (function () {
    if (!rail) return;
    [['exp', cfg.ui.trackExp], ['for', cfg.ui.trackEdu]].forEach(function (k) {
      var row = el('div', 'piste'), tr = el('div', 'tr');
      row.appendChild(el('span', 'nom', k[1]));
      STEPS.filter(function (s) { return s.k === k[0]; }).sort(function (a, b) { return a.a - b.a; }).forEach(function (s) {
        var b = el('button', s.up ? 'up' : ''); b.type = 'button'; b.style.left = pct(s.a); b.style.width = 'calc(' + pct((s.b || NOW) - s.a + T0) + ')';
        b.appendChild(el('i')); b.appendChild(el('b', '', SHORT[s.id])); b.setAttribute('aria-label', s.title + ', ' + s.org + ', ' + s.date);
        b.onclick = function () { go(cfg.routes.parcours + '#' + s.id); }; tr.appendChild(b); s.rb = b;
      });
      row.appendChild(tr); rail.appendChild(row);
    });
    var ax = el('div', 'piste axe'), tr = el('div', 'tr'); ax.appendChild(el('span', 'nom'));
    for (var y = 2016; y <= NOW; y++) { var t = el('span', '', String(y)); t.style.left = pct(y); tr.appendChild(t); }
    ax.appendChild(tr); rail.appendChild(ax);
  })();
  function goStep(id, done) {
    var s = step(id); if (!s) { stepNow = null; STEPS.forEach(function (x) { if (x.rb) x.rb.removeAttribute('aria-current'); }); pins(null); fill(null); return false; }
    stepNow = id; current = id; var p = PLACES[id];
    STEPS.forEach(function (x) { if (x.rb) { if (x.id === id) x.rb.setAttribute('aria-current', 'true'); else x.rb.removeAttribute('aria-current'); } });
    pins(id);
    fill(function () {
      card.appendChild(el('span', 'n', (s.k === 'exp' ? cfg.ui.kindExp : cfg.ui.kindEdu) + ', ' + s.date));
      card.appendChild(el('h2', '', s.title)); card.appendChild(el('p', '', s.org));
      if (s.desc) card.appendChild(el('p', 'd', s.desc));
      if (s.k === 'exp') { var a = el('a', 'lien', cfg.ui.detail); a.href = cfg.routes.experiences + '#' + id; card.appendChild(a); }
    });
    fly(p.view, 1800, done); return true;
  }

  // ---- commandes de vue, glisser, molette, pincement ----
  [[cfg.ui.brittany, 'bzh'], ['Rennes', 'rennes'], ['Brest', 'brest'], ['Lannion', 'lannion'], ['Sherbrooke', 'sher'], ['+', .6], ['−', 1.6]].forEach(function (c) {
    var b = el('button', '', c[0]); b.type = 'button';
    if (typeof c[1] === 'number') { b.setAttribute('aria-label', c[1] < 1 ? cfg.ui.zoomIn : cfg.ui.zoomOut); b.onclick = function () { fly({ x: v.x, y: v.y, w: Math.max(40, Math.min(420000, v.w * c[1])), f: v.f }, 350); }; }
    else b.onclick = function () { fly(VIEWS[c[1]], 1600); };
    ctl.appendChild(b);
  });
  var pts = new Map(), pinch = 0;
  function free() { cancelAnimationFrame(anim); route(null); }
  function zoomAt(cx, cy, f) {
    var s = R.width / v.w, ox = cx - R.left - R.width * v.f, oy = cy - R.top - R.height / 2, wx = v.x + ox / s, wy = v.y + oy / s, w = Math.max(40, Math.min(420000, v.w * f)), s2 = R.width / w;
    move(); v.w = w; v.x = wx - ox / s2; v.y = wy - oy / s2; apply(); rest(220);
  }
  // glisser : les calques sont déplacés tels quels, et redessinés une seule fois au lâcher
  function commit() {
    if (!drag) return;
    var s = R.width / v.w; v.x -= drag.dx / s; v.y -= drag.dy / s; drag = null;
    plan.style.transform = ''; apply(); fin.setAttribute('viewBox', box4(v).join(' ')); rest(120);
  }
  box.addEventListener('wheel', function (e) { if (mode === 'accueil') return;   // à l'accueil la carte est fixe, posée sur Siradel
    e.preventDefault(); free(); commit(); zoomAt(e.clientX, e.clientY, Math.exp(e.deltaY * .0016)); }, { passive: false });
  box.addEventListener('pointerdown', function (e) {
    if (mode === 'accueil' || (e.target.closest && e.target.closest('button,.card,a'))) return;
    free(); if (moving) settle();
    box.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); box.classList.add('drag');
    if (pts.size === 1) drag = { dx: 0, dy: 0 };
    if (pts.size === 2) { commit(); var a = Array.from(pts.values()); pinch = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
  });
  box.addEventListener('pointermove', function (e) {
    var p = pts.get(e.pointerId); if (!p) return;
    if (pts.size === 1 && drag) { drag.dx += e.clientX - p.x; drag.dy += e.clientY - p.y; plan.style.transform = 'translate(' + drag.dx + 'px,' + drag.dy + 'px)'; labels(drag.dx, drag.dy); }
    p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2) { var a = Array.from(pts.values()), d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (pinch) zoomAt((a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2, pinch / d); pinch = d; }
  });
  function up(e) { pts.delete(e.pointerId); pinch = 0; if (!pts.size) { box.classList.remove('drag'); commit(); } }
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  addEventListener('resize', function () { measure(); apply(); rest(150); });

  function setMode(m) {
    mode = m; M = MODES[m] || MODES.cache;
    Object.keys(PLACES).forEach(function (k) { PLACES[k].pin._in = M.pins.indexOf(k) >= 0; });
    pins(null); stepNow = null; current = null;
    STEPS.forEach(function (x) { if (x.rb) x.rb.removeAttribute('aria-current'); });
    card.textContent = ''; card.hidden = true; card.classList.add('swap');
    labels(0, 0);
  }
  // position à l'écran (pixels dans le cadre de la carte) d'un point de la carte
  function screen(x, y) { var s = R.width / v.w; return [(x - v.x) * s + R.width * v.f, (y - v.y) * s + R.height / 2]; }

  measure(); setMode('accueil');
  v = full(VIEWS.bzh); apply(); settle();

  var api = {
    P: P, VIEWS: VIEWS, PLACES: PLACES, STEPS: STEPS, V: V,
    setMode: setMode, fly: fly, travel: travel, select: select, goStep: goStep, screen: screen,
    jump: function (to) { cancelAnimationFrame(anim); move(); v = full(to); apply(); settle(); route(null); },
    stop: function () { cancelAnimationFrame(anim); route(null); if (moving) rest(0); },   // ne redessine le détail que si un vol l'avait masqué
    hush: function () { cancelAnimationFrame(anim); route(null); move(); },   // masque les couches fines jusqu'au prochain arrêt
    reveal: function (id) { revealId = still ? null : id; },   // le prochain arrêt révèle le détail en cercle autour de ce lieu
    hold: function (on) { held = !!on; if (!held && !moving) rest(0); },
    rect: function () { return R; }, measure: function () { measure(); apply(); },
    mode: function () { return mode; },
    go: function (k) { api.jump(VIEWS[k]); },
    view: function () { return { x: v.x, y: v.y, w: v.w, f: v.f }; },
    current: function () { return current; }, step: function () { return stepNow; },
    moving: function () { return moving; },
    cities: function () { var o = {}; Object.keys(cities).forEach(function (k) { o[k] = !!cities[k].vis; }); return o; },
    pins: function () { return Object.keys(PLACES).filter(function (k) { return PLACES[k].pin._s; }); },
    fine: function () { return fin.style.display !== 'none' && fin.style.opacity !== '0'; }
  };
  window.__map = api;   // pour les contrôles dans le navigateur
  return api;
}

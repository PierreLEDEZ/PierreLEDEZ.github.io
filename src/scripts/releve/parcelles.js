// Pages Projets (liste et fiche) : la carte vole jusqu'au quartier de Siradel, des bâtiments s'écartent et deviennent
// des parcelles, une par projet, quel que soit leur nombre. Sur une fiche, la parcelle du projet s'ouvre en planche.
// Les parcelles et la planche sont écrites par Astro (ProjectsPage.astro) : ce module les place et les anime.
export function Parcelles(map, cfg, go) {
  var NS = 'http://www.w3.org/2000/svg', N = 32;
  var $ = function (id) { return document.getElementById(id); };
  var svg = $('morph'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SIR = map.PLACES.siradel.view, VUE = { x: SIR.x, y: SIR.y + 2, w: 104, f: .5 };
  var sec = null, wrap = null, planche = null, filtre = null, P = [];
  var etat = 'dehors', raf = 0, T = 0, polys = [], tiles = [], g = null, ouvert = null, outil = null, narrow = false;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function idx(slug) { for (var i = 0; i < P.length; i++) if (P[i].slug === slug) return i; return -1; }

  // lit la page que le routeur vient de poser
  function monter() {
    sec = $('s-projets'); wrap = $('parcelles'); planche = $('planche'); filtre = $('filtre');
    tiles = Array.prototype.slice.call(wrap.querySelectorAll('.parcelle'));
    P = tiles.map(function (a) { return { slug: a.dataset.slug, tags: JSON.parse(a.dataset.tags || '[]'), image: a.classList.contains('img'), shape: a.dataset.shape || '' }; });
  }

  // ---- les bâtiments réels du quartier ----
  function batiments() {
    var out = [], d = '';
    Array.prototype.forEach.call(document.querySelectorAll('#d-siradel .bd'), function (p) { d += p.getAttribute('d') || ''; });
    d.split('M').forEach(function (s) {
      var n = s.replace('Z', '').trim().split(/\s+/).map(Number), q = [], i; if (n.length < 6) return;
      for (i = 0; i + 1 < n.length; i += 2) q.push([n[i], n[i + 1]]);
      var a = 0, cx = 0, cy = 0;
      for (i = 0; i < q.length; i++) { var r = q[(i + 1) % q.length]; a += q[i][0] * r[1] - r[0] * q[i][1]; cx += q[i][0]; cy += q[i][1]; }
      out.push({ pts: q, aire: Math.abs(a) / 2, sens: a > 0 ? 1 : -1, cx: cx / q.length, cy: cy / q.length });
    });
    return out;
  }
  var BATI = batiments();
  // des bâtiments de la vue : les plus grands, pas trop serrés
  function choisir(n) {
    var R = map.rect(), h = VUE.w * R.height / R.width, pick = [];
    BATI.filter(function (b) { return Math.abs(b.cx - VUE.x) < VUE.w * .44 && b.cy - VUE.y > -h * .3 && b.cy - VUE.y < h * .4; })
      .sort(function (a, b) { return b.aire - a.aire; })
      .forEach(function (b) { if (pick.length < n && pick.every(function (q) { return Math.hypot(q.cx - b.cx, q.cy - b.cy) > VUE.w * .085; })) pick.push(b); });
    return pick;
  }
  // Un contour fermé, dans le sens des aiguilles d'une montre, en partant du coin haut gauche, avec ses longueurs cumulées.
  function boucle(pts, sens) {
    var p = sens > 0 ? pts.slice() : pts.slice().reverse(), i, s = 0, best = 1e9;   // repère écran (y vers le bas) : aire positive = sens horaire
    for (i = 0; i < p.length; i++) { var v = p[i][0] + p[i][1]; if (v < best) { best = v; s = i; } }
    p = p.slice(s).concat(p.slice(0, s)); p.push(p[0]);
    var L = [0]; for (i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    return { p: p, L: L, tot: L[L.length - 1] || 1 };
  }
  function fractions(b) { return b.L.slice(0, -1).map(function (l) { return l / b.tot; }); }
  function point(b, f) {
    var d = f * b.tot, j = 1; while (j < b.p.length - 1 && b.L[j] < d) j++;
    var k = (d - b.L[j - 1]) / ((b.L[j] - b.L[j - 1]) || 1);
    return [b.p[j - 1][0] + (b.p[j][0] - b.p[j - 1][0]) * k, b.p[j - 1][1] + (b.p[j][1] - b.p[j - 1][1]) * k];
  }
  // Bâtiment et parcelle reçoivent les mêmes points : tous les sommets de l'un, tous les coins de l'autre, et de quoi arrondir le trajet.
  function paire(bat, x, y, w, h) {
    var A = boucle(bat.pts, bat.sens), B = boucle([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 1), fr = fractions(A).concat(fractions(B)), i;
    for (i = 0; i < N; i++) fr.push(i / N);
    fr.sort(function (a, b) { return a - b; });
    fr = fr.filter(function (f, k) { return !k || f - fr[k - 1] > 1e-4; });
    return { a: fr.map(function (f) { return point(A, f); }), b: fr.map(function (f) { return point(B, f); }) };
  }

  // ---- le plan parcellaire : 4 colonnes ; un projet qui a une image occupe deux cases, les autres une ----
  // Les projets à deux cases alternent : couché (deux colonnes), debout (deux rangs), couché, debout…
  // Un projet peut forcer sa forme (champ « shape » : wide, tall ou small), avec ou sans image.
  // Jamais deux couchés sur le même rang, et ils se posent tantôt à gauche, tantôt à droite. Les cases restées libres
  // sont prises par les projets à une case qui suivent : l'ordre peut donc bouger d'un cran.
  // Le nombre de rangs suit le nombre de projets. Jusqu'à trois rangs, tout tient dans l'écran ; au-delà, la zone défile
  // et le rang suivant dépasse un peu en bas, pour qu'on voie qu'il y a une suite.
  var TOP = 138, BOT = 62, COLS = 4, VISIBLES = 3;
  function cases() {
    var R = map.rect(), pad = Math.max(20, Math.min(64, R.width * .05)), gap = 14, out = [], pris = [], rows = 0, couche = [], nImages = 0, nCouches = 0;
    narrow = R.width < 860;
    function libre(r, c, w, h) { for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (c + x >= COLS || (pris[r + y] && pris[r + y][c + x])) return false; return true; }
    function poser(r, c, w, h) { for (var y = 0; y < h; y++) { pris[r + y] = pris[r + y] || []; for (var x = 0; x < w; x++) pris[r + y][c + x] = true; } rows = Math.max(rows, r + h); return { r: r, c: c, w: w, h: h }; }
    var place = P.map(function (p) {
      var r, c;
      // la forme : celle que le projet force (data-shape), sinon l'alternance. Un projet forcé ne compte pas dans l'alternance.
      var forme = p.shape || (p.image ? (nImages++ % 2 === 0 ? 'wide' : 'tall') : 'small');
      if (forme === 'wide') {
        // couché : premier rang sans autre couché, à gauche puis à droite en alternance
        var cotes = nCouches++ % 2 ? [COLS - 2, 0] : [0, COLS - 2];
        for (r = 0; ; r++) { if (couche[r]) continue; for (c = 0; c < 2; c++) if (libre(r, cotes[c], 2, 1)) { couche[r] = true; return poser(r, cotes[c], 2, 1); } }
      }
      var h = forme === 'tall' ? 2 : 1;   // debout, ou une seule case
      for (r = 0; ; r++) for (c = 0; c < COLS; c++) if (libre(r, c, 1, h)) return poser(r, c, 1, h);
    });
    rows = Math.max(VISIBLES, rows);
    var vus = rows > VISIBLES ? VISIBLES + .28 : VISIBLES;
    var cw = (R.width - 2 * pad - gap * (COLS - 1)) / COLS, ch = (R.height - TOP - BOT - gap * (VISIBLES - 1)) / vus;
    place.forEach(function (q) { out.push({ x: pad + q.c * (cw + gap), y: TOP + q.r * (ch + gap), w: cw * q.w + gap * (q.w - 1), h: ch * q.h + gap * (q.h - 1), forme: q.w > 1 ? 'une' : q.h > 1 ? 'haute' : '' }); });
    out.long = rows > VISIBLES; out.fin = TOP + rows * (ch + gap);
    return out;
  }
  // place les parcelles ; avec « formes », prépare aussi les contours qui partent des bâtiments
  function build(formes) {
    clear();
    var C = cases();
    if (formes) {
      var pick = choisir(P.length), scr = pick.map(function (b) { var s = b.pts.map(function (q) { return map.screen(q[0], q[1]); }); var c = map.screen(b.cx, b.cy); return { c: c, pts: s, sens: b.sens }; });
      // chaque case prend le bâtiment le plus proche encore libre, rang par rang : les parcelles s'écartent sans se croiser
      var libre = scr.slice();
      g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'parc');
      polys = C.map(function (k, i) {
        var cx = k.x + k.w / 2, cy = k.y + k.h / 2, R = map.rect(), best = 0, bd = 1e12;
        // la grille est ramenée à l'emprise du quartier pour comparer les positions
        var tx = R.width / 2 + (cx - R.width / 2) * .45, ty = R.height / 2 + (cy - R.height / 2) * .45;
        libre.forEach(function (s, j) { var d = Math.hypot(s.c[0] - tx, s.c[1] - ty); if (d < bd) { bd = d; best = j; } });
        var s = libre.length ? libre.splice(best, 1)[0] : { pts: [[cx - 20, cy - 12], [cx + 20, cy - 12], [cx + 20, cy + 12], [cx - 20, cy + 12]], sens: 1 };
        var p = document.createElementNS(NS, 'path'), pr = paire(s, k.x, k.y, k.w, k.h); g.appendChild(p);
        return { a: pr.a, b: pr.b, el: p, delay: .25 * i / Math.max(1, C.length - 1) };
      });
      svg.appendChild(g);
    }
    // sur grand écran les parcelles vivent dans une zone qui défile (sur téléphone c'est la page entière, en CSS)
    var vieille = wrap.querySelector('.cale'); if (vieille) vieille.remove();
    wrap.classList.toggle('long', !narrow && C.long);
    wrap.style.top = narrow ? '' : TOP + 'px'; wrap.style.bottom = narrow ? '' : BOT + 'px';
    if (!narrow && C.long) { var cale = el('i', 'cale'); cale.style.top = (C.fin - TOP + 26) + 'px'; wrap.appendChild(cale); }
    tiles.forEach(function (a, i) {
      var k = C[i];
      a.classList.remove('une', 'haute'); if (k.forme) a.classList.add(k.forme);
      a.style.left = k.x + 'px'; a.style.top = (k.y - TOP) + 'px'; a.style.width = k.w + 'px'; a.style.height = k.h + 'px';
      a.style.transitionDelay = (still || !formes ? 0 : 40 * i) + 'ms';
    });
    marquer();
  }
  function clear() { if (g) { g.remove(); g = null; } polys = []; }
  function draw(t) {
    T = t;
    polys.forEach(function (p) {
      var e = ease(Math.max(0, Math.min(1, (t - p.delay) / .75))), d = '', i;
      for (i = 0; i < p.a.length; i++) d += (i ? 'L' : 'M') + (p.a[i][0] + (p.b[i][0] - p.a[i][0]) * e).toFixed(1) + ' ' + (p.a[i][1] + (p.b[i][1] - p.a[i][1]) * e).toFixed(1);
      p.el.setAttribute('d', d + 'Z');
    });
  }
  function run(from, to, ms, done) {
    cancelAnimationFrame(raf);
    if (still || !ms) { draw(to); if (done) done(); return; }
    var t0 = performance.now();
    (function step(now) { var k = Math.min(1, (now - t0) / ms); draw(from + (to - from) * k); if (k < 1) raf = requestAnimationFrame(step); else if (done) done(); })(t0);
  }

  // ---- filtre par outil (depuis la page des compétences) : /projets/#outil=React ----
  function marquer() {
    tiles.forEach(function (a, i) { a.classList.toggle('hors', !!outil && P[i].tags.indexOf(outil) < 0); });
    if (!filtre) return;
    filtre.textContent = '';
    if (!outil) { filtre.hidden = true; return; }
    var n = P.filter(function (p) { return p.tags.indexOf(outil) >= 0; }).length;
    filtre.appendChild(document.createTextNode(n + ' ' + (n > 1 ? cfg.ui.filterMany : cfg.ui.filterOne) + ' ')); filtre.appendChild(el('b', '', outil));
    var a = el('a', 'lien', cfg.ui.showAll); a.href = cfg.routes.projets; filtre.appendChild(a); filtre.hidden = false;
  }

  // ---- fiche détaillée : la planche est dans la page ; elle naît du rectangle de sa parcelle ----
  function ouvrir(slug, naissance) {
    var i = idx(slug); ouvert = slug; sec.classList.add('lit');
    tiles.forEach(function (a, k) { a.classList.toggle('cur', k === i); });
    if (!planche) return;
    if (naissance && !still && tiles[i] && !narrow) {
      var a = tiles[i].getBoundingClientRect(), b = planche.getBoundingClientRect();
      planche.style.transition = 'none'; planche.style.transformOrigin = '0 0';
      planche.style.transform = 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')';
      planche.classList.add('nait'); planche.getBoundingClientRect();
      planche.style.transition = ''; planche.style.transform = ''; planche.classList.remove('nait');
    }
    planche.scrollTop = 0;
    var x = planche.querySelector('.fermer'); if (x) x.focus({ preventScroll: true });
  }
  function fermer() { ouvert = null; if (sec) sec.classList.remove('lit'); tiles.forEach(function (a) { a.classList.remove('cur'); }); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ouvert && etat === 'dedans') go(cfg.routes.projets); });

  function apply(st, naissance) { outil = st.outil || null; marquer(); if (st.sub) ouvrir(st.sub, naissance); else fermer(); }
  function enter(from, st, done) {
    map.setMode('cache'); etat = 'entre'; outil = st.outil || null; monter();
    // la carte vole jusqu'au quartier, d'où qu'on vienne : court trajet depuis Rennes, montée puis descente depuis Brest
    // ou Lannion, traversée de l'Atlantique depuis Sherbrooke
    var v0 = map.view(), pres = Math.hypot(v0.x - VUE.x, v0.y - VUE.y) < 3000 && v0.w < 6000;
    map.fly(VUE, pres ? 1100 : 1500, function () {
      if (etat !== 'entre') return;
      // la classe est posée avant de créer les tracés : créés d'abord, ils apparaissaient un instant en vert avant de s'effacer
      svg.setAttribute('class', 'cadastre'); build(true);
      if (narrow) { clear(); document.body.dataset.carte = 'off'; sec.classList.add('pret'); etat = 'dedans'; apply(st, false); if (done) done(); return; }
      draw(0);
      // les bâtiments reviennent d'abord sur la carte ; quand ils sont tous visibles, certains se détachent, puis la carte s'efface
      quandDetail(function () {
        if (etat !== 'entre') return;
        svg.classList.add('va');
        setTimeout(function () {
          if (etat !== 'entre') return;
          document.body.dataset.carte = 'off';
          run(0, 1, 1500, function () { sec.classList.add('pret'); svg.classList.add('fin'); etat = 'dedans'; apply(st, true); if (done) done(); });
        }, still ? 0 : 650);
      });
    });
  }
  // Attend que le détail de la carte (rues fines, bâtiments) soit affiché et son fondu terminé : sinon les bâtiments
  // choisis apparaîtraient seuls, en vert, avant tous les autres.
  function quandDetail(suite) {
    if (still) { suite(); return; }
    var t0 = performance.now();
    (function guette(now) {
      if (etat !== 'entre') return;
      if (map.fine() || now - t0 > 3000) { setTimeout(suite, 560); return; }
      requestAnimationFrame(guette);
    })(t0);
  }
  // De la liste à une fiche, d'une fiche à l'autre, ou retour à la liste : le routeur a remplacé la page, les parcelles
  // sont neuves. On les remet en place d'un coup, sans rejouer l'arrivée.
  function resume(st) {
    var avant = ouvert; monter();
    sec.classList.add('pret');
    build(true); if (narrow) clear(); else { svg.setAttribute('class', 'cadastre va fin'); draw(1); }
    apply(st, !avant);
  }
  function leave(to, done) {
    etat = 'sort'; cancelAnimationFrame(raf); fermer();
    sec.classList.remove('pret'); svg.classList.remove('fin');
    var fast = to === 'competences' || to === 'experiences';
    function end() { svg.setAttribute('class', ''); clear(); tiles = []; P = []; etat = 'dehors'; if (done) done(); }
    if (!polys.length) { document.body.dataset.carte = 'on'; end(); return; }
    setTimeout(function () { document.body.dataset.carte = 'on'; svg.classList.remove('va'); }, still ? 0 : (fast ? 250 : 450));
    setTimeout(function () { run(T, 0, still ? 0 : (fast ? 600 : 900), function () { setTimeout(end, still ? 0 : 380); }); }, still ? 0 : 160);
  }
  function update(st) { if (etat === 'dedans') apply(st, false); }
  addEventListener('resize', function () {
    if (etat !== 'dedans') return;
    map.measure(); build(true); if (narrow) clear(); else { svg.setAttribute('class', 'cadastre va fin'); draw(1); }
  });

  var api = { enter: enter, leave: leave, update: update, resume: resume,
    state: function () { return { etat: etat, t: +T.toFixed(3), batiments: BATI.length, parcelles: tiles.length, defile: !!wrap && wrap.classList.contains('long'), ouvert: ouvert, outil: outil, hors: tiles.filter(function (a) { return a.classList.contains('hors'); }).length }; } };
  window.__parcelles = api;   // pour les contrôles dans le navigateur
  return api;
}

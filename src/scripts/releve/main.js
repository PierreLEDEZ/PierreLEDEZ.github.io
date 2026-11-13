// Site Relevé : la carte reste en place d'une page à l'autre.
//
// Chaque page Astro est une vraie page, à sa propre adresse, avec son contenu dans le HTML. Ce script ajoute par-dessus :
//  - la carte (carte.js), construite une seule fois dans le bloc #scene, que les changements de page ne touchent pas ;
//  - un petit routeur : un clic sur un lien interne charge la page visée, joue la sortie de la section en cours,
//    remplace l'en-tête, le contenu et le pied de page, puis joue l'entrée de la nouvelle section ;
//  - les sections simples (accueil, parcours, expériences, contact). Compétences et projets ont leur module.
// Sans JavaScript, ou si la géométrie de la carte ne se charge pas, les pages restent lisibles (voir releve.css, html:not(.js)).
import { Carte } from './carte.js';
import { Familles } from './familles.js';
import { Parcelles } from './parcelles.js';

var cfg = JSON.parse(document.getElementById('rl-config').textContent);
// Réglages de la carte. Passer une ligne à false retire cette couche partout ; zoomLieu règle la largeur de la vue
// rapprochée d'un lieu (plus petit = plus près ; 400 unités = 10 km).
cfg.carte = {
  couches: { batiments: true, petitesRues: true, chemins: true, bois: true, plansDeau: true, rivieres: true },
  zoomLieu: 150
};

var root = document.documentElement, body = document.body,
    still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- thème : le bouton est dans l'en-tête, remplacé à chaque page, d'où l'écoute sur le document ----
document.addEventListener('click', function (e) {
  if (!(e.target.closest && e.target.closest('#th'))) return;
  var n = root.dataset.th === 'd' ? 'l' : 'd';
  root.dataset.th = n;
  try { localStorage.setItem('th', n); } catch (err) {}
});

function charger(src) {
  return new Promise(function (ok, ko) {
    if (window.CARTE_SVG) { ok(); return; }
    var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
  });
}
// sans la géométrie, pas de carte : on rend la main aux pages telles qu'elles sont écrites
charger('/releve/carte-data.js').then(demarrer, function () { root.classList.remove('js'); });

function demarrer() {
  var map = Carte(cfg, go), familles = Familles(map, cfg), parcelles = Parcelles(map, cfg, go);

  // ---- accueil : un clic sur l'épingle ouvre le panneau du poste actuel, écrit dans la page ----
  function fiche() { return document.getElementById('fiche'); }
  function fermerFiche() {
    var f = fiche(); if (!f || f.hidden) return;
    f.classList.remove('vue'); setTimeout(function () { f.hidden = true; }, still ? 0 : 260);
    map.PLACES.siradel.pin.setAttribute('aria-expanded', 'false');
  }
  function ouvrirFiche() {
    var f = fiche(); if (!f) return;
    f.hidden = false; map.PLACES.siradel.pin.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(function () { requestAnimationFrame(function () { f.classList.add('vue'); }); });
  }
  document.addEventListener('lieu', function (e) {
    if (e.detail !== 'siradel') return;
    var f = fiche(); if (f && !f.hidden) fermerFiche(); else ouvrirFiche();
  });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#fiche .x')) fermerFiche(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerFiche(); });

  // ---- les sections : entrer(depuis, état, fin), sortir(vers, fin), mettre à jour (même page, autre ancre) ----
  var VUE_BANDEAU = { x: 386, y: 292, w: 430, f: .5 }, timerXp = 0;
  var SECS = {
    accueil: {
      // à l'ouverture du site, la carte est déjà posée sur le poste actuel et le détail s'ouvre en cercle ; ensuite elle y revient en vol
      enter: function (from, st, done) { map.setMode('accueil'); if (from === null) map.reveal('siradel'); map.select('siradel', from === null ? 0 : 1300); done(); },
      leave: function (to, done) { fermerFiche(); map.stop(); done(); }, update: function () {}
    },
    parcours: {
      enter: function (from, st, done) {
        map.setMode('parcours');
        if (st.sub && map.goStep(st.sub)) { done(); return; }
        // la carte part seule vers Brest, où le parcours commence
        setTimeout(function () { if (cur.sec === 'parcours' && !cur.sub) map.fly(map.VIEWS.brest, 2200); }, from === null && !still ? 500 : 0); done();
      },
      leave: function (to, done) { map.stop(); done(); },
      update: function (st) { map.goStep(st.sub); }
    },
    contact: {
      enter: function (from, st, done) { map.setMode('contact'); map.PLACES.moi.pin.classList.add('on'); map.fly({ x: map.PLACES.moi.view.x, y: map.PLACES.moi.view.y, w: 1500 }, 1800); done(); },
      leave: function (to, done) { map.stop(); done(); }, update: function () {}
    },
    // expériences : la carte en bandeau, le texte se lit de haut en bas
    experiences: {
      viser: function (sub, doux) {
        var d = document.getElementById('xp-defile'), e = sub && document.getElementById('xp-' + sub); if (!d) return;
        d.scrollTo({ top: e ? Math.max(0, e.offsetTop - 110) : 0, behavior: doux && !still ? 'smooth' : 'auto' });
      },
      enter: function (from, st, done) {
        var sec = document.getElementById('s-experiences'), self = this;
        clearTimeout(timerXp); map.setMode('cache'); map.stop(); self.viser(st.sub, false);
        body.dataset.carte = 'bandeau';
        timerXp = setTimeout(function () {
          sec.classList.add('pret'); document.getElementById('xp-defile').focus({ preventScroll: true });
          var v = map.view(); if (Math.hypot(v.x - VUE_BANDEAU.x, v.y - VUE_BANDEAU.y) > 420 || v.w > 2400) map.fly(VUE_BANDEAU, still ? 0 : 1200);
          done();
        }, still ? 0 : from === null ? 60 : from === 'competences' ? 120 : 590);
      },
      leave: function (to, done) {
        var sec = document.getElementById('s-experiences');
        clearTimeout(timerXp); if (sec) sec.classList.remove('pret'); map.stop();
        if (to === 'competences') { done(); return; }
        timerXp = setTimeout(function () { delete body.dataset.carte; timerXp = setTimeout(done, still ? 0 : 820); }, still ? 0 : 140);
      },
      update: function (st) { this.viser(st.sub, true); }
    },
    competences: familles,
    projets: parcelles
  };

  // ---- le routeur ----
  // L'état d'une page : sa section (écrite par Astro sur <body>), et ce que dit l'ancre : #orange, #Backend, #outil=React.
  function etat() {
    var h = '', sub = body.dataset.sub || null, outil = null;
    try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) {}
    if (h.indexOf('outil=') === 0) outil = h.slice(6) || null; else if (h && !sub) sub = h;
    return { sec: body.dataset.sec, sub: sub, outil: outil };
  }
  // À quelle section mène une adresse ? Seulement celles de la langue en cours : l'autre langue recharge la page.
  function secDe(chemin) {
    var r = cfg.routes, k;
    for (k in r) if (chemin === r[k]) return k;
    return chemin.indexOf(r.projets) === 0 ? 'projets' : null;
  }
  var cur = { sec: null }, busy = false, enAttente = null, aRelire = false, chemin = location.pathname;

  function fin() {
    busy = false;
    if (enAttente) { var p = enAttente; enAttente = null; naviguer(p.url, p.push); }
    else if (aRelire) { aRelire = false; relire(); }
  }
  // même page, autre ancre
  function relire() {
    if (busy) { aRelire = true; return; }
    var st = etat(); cur = st; SECS[st.sec].update(st);
  }
  // remplace l'en-tête, le contenu et le pied de page ; #scene (la carte) n'est pas touché
  function poser(doc) {
    document.title = doc.title;
    ['header.bar', 'main', 'footer'].forEach(function (sel) {
      var neuf = doc.querySelector(sel), vieux = document.querySelector(sel);
      if (neuf && vieux) vieux.replaceWith(document.adoptNode(neuf));
    });
    ['link[rel="canonical"]', 'link[rel="alternate"][hreflang="en"]', 'link[rel="alternate"][hreflang="fr"]', 'link[rel="alternate"][hreflang="x-default"]'].forEach(function (sel) {
      var neuf = doc.querySelector(sel), vieux = document.querySelector(sel); if (neuf && vieux) vieux.setAttribute('href', neuf.getAttribute('href'));
    });
    body.dataset.sec = doc.body.dataset.sec;
    if (doc.body.dataset.sub) body.dataset.sub = doc.body.dataset.sub; else delete body.dataset.sub;
  }
  function naviguer(url, push) {
    if (busy) { enAttente = { url: url, push: push }; return; }
    var to = secDe(url.pathname), from = cur.sec;
    if (!to) { location.href = url.href; return; }
    busy = true;
    var page = fetch(url.href, { headers: { accept: 'text/html' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); });
    // même section (liste des projets ↔ fiche, fiche ↔ fiche) : pas de sortie ni d'entrée, la page est reprise en place
    var sortie = to === from ? Promise.resolve() : new Promise(function (ok) { SECS[from].leave(to, ok); });
    Promise.all([page, sortie]).then(function (r) {
      var doc = r[0];
      if (!doc.querySelector('main') || doc.body.dataset.sec !== to) { location.href = url.href; return; }
      if (push) history.pushState({}, '', url.href);
      chemin = location.pathname;
      poser(doc);
      var st = etat(); cur = st;
      if (to === from) { (SECS[to].resume || SECS[to].update).call(SECS[to], st); fin(); }
      else SECS[to].enter(from, st, fin);
    }, function () { location.href = url.href; });
  }
  // utilisé par les liens et par les modules (épingles, rail, touche Échap)
  function go(href) {
    var url = new URL(href, location.href);
    if (url.pathname === location.pathname) { if (url.href !== location.href) history.pushState({}, '', url.href); relire(); return; }
    naviguer(url, true);
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download') || a.hasAttribute('data-reload')) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !secDe(url.pathname)) return;
    e.preventDefault(); go(url.href);
  });
  addEventListener('popstate', function () {
    if (location.pathname === chemin) relire(); else naviguer(new URL(location.href), false);
  });

  // première page
  busy = true;
  var st0 = etat(); cur = st0;
  SECS[st0.sec].enter(null, st0, fin);

  window.__site = { go: go, state: function () { return { sec: cur.sec, sub: cur.sub, outil: cur.outil, busy: busy, carte: body.dataset.carte || 'on' }; }, map: map };
}

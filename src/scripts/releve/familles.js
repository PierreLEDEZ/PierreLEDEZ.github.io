// Page Compétences : la carte glisse et se réduit à un bandeau, à droite ; le contenu est typographique.
// Une famille par écran (défilement interne, accroché écran par écran), ses outils en très grand.
// Le contenu est écrit par Astro (SkillsPage.astro) : ce module le mesure, le dimensionne et l'anime.
// Le glissement est une translation des calques (rien n'est redessiné) : les couches fines sont masquées pendant le mouvement.
export function Familles(map, cfg) {
  var GLISSE = 820;   // durée du glissement, en millisecondes (la même que dans releve.css)
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches,
      sec = null, defile = null, etat = 'dehors', courant = 0, pages = [], liens = [], outils = {}, timer = 0;
  // vue de repli du bandeau : une coupe nord-sud de Rennes, de Siradel au centre
  var VUE = { x: 386, y: 292, w: 430, f: .5 };

  // La plus grande taille qui tienne : chaque famille remplit son écran. Les largeurs sont mesurées hors page (canvas),
  // pour ne pas faire recalculer la mise en page des dizaines de fois au moment où la carte glisse.
  var ctx = document.createElement('canvas').getContext('2d'), LARG = {};
  function largeurs() {
    ctx.font = '600 100px ' + getComputedStyle(document.body).fontFamily;
    Object.keys(outils).forEach(function (nom) { LARG[nom] = ctx.measureText(nom).width / 100 - .04 * nom.length + (outils[nom].el.tagName === 'A' ? .34 : .04); });
  }
  function ajuster() {
    if (!pages.length) return;
    var R = map.rect(), cs = getComputedStyle(pages[0].el), W = R.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H = R.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 62;
    if (!(W > 0) || !(H > 0)) return;
    pages.forEach(function (p) {
      var w = p.noms.map(function (n) { return LARG[n]; }), deux = p.noms.length > 4, large, lignes;
      if (deux) { large = Math.max.apply(null, w.slice(0, 3)) + .55 + Math.max.apply(null, w.slice(3)); lignes = 3; }
      else { large = Math.max.apply(null, w); lignes = w.length; }
      p.ul.style.fontSize = Math.max(22, Math.floor(Math.min(W / large, H / (lignes * 1.08), 230))) + 'px';
    });
  }
  // lit la page que le routeur vient de poser
  function monter() {
    sec = $('s-competences'); defile = $('defile'); courant = 0; outils = {};
    pages = Array.prototype.map.call(defile.querySelectorAll('.fam'), function (f, i) {
      var noms = Array.prototype.map.call(f.querySelectorAll('.mot'), function (m) { outils[m.dataset.nom] = { fam: i, el: m }; return m.dataset.nom; });
      return { el: f, ul: f.querySelector('.mots'), nom: f.dataset.nom, noms: noms };
    });
    liens = Array.prototype.slice.call($('repere').querySelectorAll('a'));
    defile.addEventListener('scroll', function () {
      var i = Math.round(defile.scrollTop / (defile.clientHeight || 1)); if (i === courant || !pages[i]) return;
      marquer(i);
      // l'adresse suit la famille affichée, sans ajouter d'entrée à l'historique
      if (etat === 'dedans') history.replaceState(history.state, '', '#' + encodeURIComponent(pages[i].nom));
    }, { passive: true });
    largeurs(); ajuster();
    if (document.fonts && document.fonts.load) document.fonts.load('600 100px "Space Grotesk"').then(function () { if (pages.length) { largeurs(); ajuster(); } });
  }
  function marquer(i) {
    courant = i;
    liens.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    pages.forEach(function (p, k) { p.el.classList.toggle('ici', k === i); });
  }
  function aller(i, doux) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    defile.scrollTo({ top: i * defile.clientHeight, behavior: doux && !still ? 'smooth' : 'auto' }); marquer(i);
  }
  document.addEventListener('keydown', function (e) {
    if (etat !== 'dedans' || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key, d = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey && !(e.target && e.target.closest && e.target.closest('a,button'))) ? 1 : k === 'ArrowUp' || k === 'PageUp' ? -1 : 0;
    if (k === 'Home') { e.preventDefault(); aller(0, true); } else if (k === 'End') { e.preventDefault(); aller(pages.length - 1, true); }
    else if (d) { e.preventDefault(); aller(courant + d, true); }
  });
  // #Backend ouvre la famille ; #Flask ouvre la famille de l'outil et le signale
  function viser(sub, doux) {
    Object.keys(outils).forEach(function (k) { outils[k].el.classList.remove('vise'); });
    if (!sub) return;
    for (var i = 0; i < pages.length; i++) if (pages[i].nom === sub) { aller(i, doux); return; }
    if (outils[sub]) { aller(outils[sub].fam, doux); outils[sub].el.classList.add('vise'); }
  }

  function enter(from, st, done) {
    etat = 'entre'; clearTimeout(timer); map.setMode('cache'); monter();
    aller(0, false); viser(st.sub, false);
    // la carte glisse d'un bloc vers la droite : une translation des calques déjà dessinés, détail compris
    map.stop();
    document.body.dataset.carte = 'bandeau';
    timer = setTimeout(function () {
      if (etat !== 'entre') return;
      etat = 'dedans'; sec.classList.add('pret');
      // le bandeau garde la vue en cours si elle est à Rennes ; sinon (Brest, Lannion, Sherbrooke) il y revient une fois en place
      var v = map.view(), loin = Math.hypot(v.x - VUE.x, v.y - VUE.y) > 420 || v.w > 2400;
      if (loin) map.fly(VUE, still ? 0 : 1200);
      if (done) done();
    }, still ? 0 : (from === null ? 60 : from === 'experiences' ? 120 : GLISSE * .72));
  }
  function leave(to, done) {
    etat = 'sort'; clearTimeout(timer); sec.classList.remove('pret'); map.stop();
    // vers les expériences, la carte reste en bandeau
    if (to === 'experiences') { etat = 'dehors'; pages = []; if (done) done(); return; }
    // le bandeau se redéploie en carte ; la page suivante prend la main dès qu'il est en place
    timer = setTimeout(function () {
      delete document.body.dataset.carte;
      timer = setTimeout(function () { etat = 'dehors'; pages = []; if (done) done(); }, still ? 0 : GLISSE);
    }, still ? 0 : 140);
  }
  function update(st) { if (etat === 'dedans') viser(st.sub, true); }
  addEventListener('resize', function () { if (etat === 'dehors') return; map.measure(); largeurs(); ajuster(); aller(courant, false); });

  var api = { enter: enter, leave: leave, update: update,
    state: function () { return { etat: etat, famille: pages[courant] && pages[courant].nom, index: courant, familles: pages.map(function (p) { return p.nom + ':' + p.noms.length; }), outils: Object.keys(outils).length,
      liens: Object.keys(outils).filter(function (k) { return outils[k].el.tagName === 'A'; }).length, tailles: pages.map(function (p) { return parseInt(p.ul.style.fontSize, 10) || 0; }) }; },
    go: function (i) { aller(i, false); } };
  window.__familles = api;   // pour les contrôles dans le navigateur
  return api;
}

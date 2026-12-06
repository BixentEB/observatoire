/* ======================================================================
   OBSERVATOIRE — console d'information d'un objet
   Données réelles (fiche) + valeurs calculées en direct pour la date affichée.
   Ce qui est adapté ou simulé est dit dans le bloc « Ce qui est représenté ».
   ====================================================================== */
(function () {
  'use strict';
  var OBS = window.OBS = window.OBS || {};
  var el = document.getElementById('console'), esc = OBS.esc;
  var nf = function (v, d) { return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d === undefined ? 0 : d, minimumFractionDigits: d === undefined ? 0 : Math.min(d, 1) }).format(v); };
  var current = null, liveTimer = 0;

  var CREDITS = {
    'mercure.jpg': 'NASA/JHUAPL/Carnegie Institution, mosaïque MESSENGER MDIS (USGS), couleurs ramenées vers le naturel, domaine public',
    'io.jpg': 'NASA/JPL/USGS, mosaïque Galileo et Voyager, domaine public',
    'europe.jpg': 'NASA/JPL/USGS, mosaïque Galileo et Voyager (noir et blanc, teintée), domaine public',
    'ganymede.jpg': 'NASA/JPL/USGS, mosaïque Galileo et Voyager, domaine public',
    'callisto.jpg': 'NASA/JPL/USGS, mosaïque Galileo et Voyager (noir et blanc, teintée), domaine public',
    'titan.jpg': 'NASA/JPL-Caltech/Univ. of Arizona, mosaïque Cassini en infrarouge (PIA22770), domaine public',
    'encelade.jpg': 'NASA/JPL-Caltech/SSI/LPI (Paul Schenk), mosaïque Cassini (PIA18435), couleurs atténuées',
    'mimas.jpg': 'NASA/JPL-Caltech/SSI/LPI (Paul Schenk), mosaïque Cassini (PIA18437), couleurs atténuées',
    'rhea.jpg': 'NASA/JPL-Caltech/SSI/LPI (Paul Schenk), mosaïque Cassini (PIA18438), couleurs atténuées',
    'dione.jpg': 'NASA/JPL-Caltech/SSI/LPI (Paul Schenk), mosaïque Cassini (PIA18434), couleurs atténuées',
    'tethys.jpg': 'NASA/JPL-Caltech/SSI/LPI (Paul Schenk), mosaïque Cassini (PIA18439), couleurs atténuées',
    'japet.jpg': 'NASA/JPL-Caltech/SSI/LPI (Paul Schenk), mosaïque Cassini (PIA18436), couleurs atténuées',
    'triton.jpg': 'NASA/JPL-Caltech/LPI (Paul Schenk), mosaïque Voyager 2 (PIA18668) ; le nord, jamais photographié (Voyager 2 n\'a vu que l\'hémisphère éclairé en 1989), est rendu d\'une teinte neutre et floue',
    'pluton.jpg': 'NASA/JHUAPL/SwRI, carte New Horizons ; zones grises non photographiées',
    'charon.jpg': 'NASA/JHUAPL/SwRI/LPI, mosaïque New Horizons (USGS) ; zones grises non photographiées',
    'ceres.jpg': 'NASA/JPL-Caltech/UCLA/MPS/DLR/IDA, mosaïque Dawn (USGS), domaine public',
    'phobos.jpg': 'P. Stooke, Small Bodies Maps (NASA PDS), domaine public',
    'deimos.jpg': 'P. Stooke, Small Bodies Maps (NASA PDS), domaine public',
    'terre.jpg': 'Solar System Scope (CC BY 4.0), d\'après NASA Blue Marble',
    'mars.jpg': 'NASA/USGS, mosaïque Viking MDIM 2.1 (dominante bleue des régions sombres atténuée), domaine public ; relief MOLA (NASA/GSFC)',
    'jupiter.jpg': 'Solar System Scope (CC BY 4.0), d\'après les images de Cassini et Hubble',
    'saturne.jpg': 'Solar System Scope (CC BY 4.0), d\'après les images de Cassini',
    'uranus.jpg': 'Solar System Scope (CC BY 4.0), d\'après les images de Voyager 2',
    'neptune.jpg': 'Solar System Scope (CC BY 4.0), d\'après les images de Voyager 2',
    'lune.jpg': 'NASA SVS, CGI Moon Kit : mosaïque de la caméra LROC (Lunar Reconnaissance Orbiter), domaine public'
  };

  function swatch(def) {
    if (def.theorique) return '#7cc4ff';
    var c = def.look && def.look.c ? def.look.c[1] : 0xf4c77a;
    if (def.id === 'soleil') c = 0xffb23e;
    if (def.cls) c = OBS.STAR_COLORS[def.cls] || 0xffffff;
    return '#' + ('000000' + c.toString(16)).slice(-6);
  }
  function lightTime(km) {
    var s = km / OBS.astro.C_KMS;
    if (s < 90) return nf(s, 1) + ' s';
    if (s < 5400) return nf(s / 60, 1) + ' min';
    return nf(s / 3600, 1) + ' h';
  }
  function dateLabel() { return OBS.astro.dateFromJd(OBS.time.jd).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }

  function liveSystem(id) {
    var L = OBS.system, lv = L.live(id), def = OBS.byId[id], h = [];
    if (!lv) return '';
    var AU = OBS.astro.AU_KM;
    function cell(label, big, small, wide) { h.push('<div' + (wide ? ' class="wide"' : '') + '><span>' + label + '</span><b>' + big + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</div>'); }
    if (lv.sun !== undefined) cell('Distance au Soleil', nf(lv.sun, lv.sun < 10 ? 3 : 2) + ' UA', nf(lv.sun * AU / 1e6, 1) + ' millions de km');
    if (lv.earth !== undefined) cell('Distance à la Terre', nf(lv.earth, lv.earth < 10 ? 3 : 2) + ' UA', nf(lv.earth * AU / 1e6, 1) + ' millions de km');
    if (lv.earthKm !== undefined) cell('Distance à la Terre', nf(lv.earthKm) + ' km', 'lumière : ' + lightTime(lv.earthKm));
    else if (lv.parentKm !== undefined) cell('Distance à ' + lv.parent, nf(lv.parentKm) + ' km', 'valeur moyenne');
    if (lv.sun !== undefined) cell('Lumière du Soleil', lightTime(lv.sun * AU), 'temps de trajet jusqu\'ici');
    if (lv.earth !== undefined && id !== 'soleil') cell('Signal depuis la Terre', lightTime(lv.earth * AU), 'aller simple');
    if (id === 'soleil') cell('Lumière jusqu\'à la Terre', lightTime(lv.earth * AU), 'temps de trajet');
    var note = '';
    if (def.moon && !(def.orbit && def.orbit.real) && OBS.system.moonLive && OBS.system.moonLive(id)) note = '<p class="c-note">Position calculée à partir des éléments orbitaux du jour (JPL Horizons, mis à jour chaque jour) : précise autour d\'aujourd\'hui ; loin de la date du jour, la lune revient à une position indicative.</p>';
    else if (def.moon && !(def.orbit && def.orbit.real)) note = '<p class="c-note">Position sur l\'orbite : indicative. La distance et la période sont réelles, l\'emplacement exact de la lune à cette date ne l\'est pas encore.</p>';
    if (OBS.astro.isSmall(id)) note = '<p class="c-note">Position calculée à partir des éléments orbitaux du JPL (orbite képlérienne simple).</p>';
    return '<div class="c-live">' + h.join('') + '</div>' + note;
  }

  function liveStar(def) {
    var yr = OBS.astro.dateFromJd(OBS.time.jd).getUTCFullYear(), dep = Math.round(yr - def.ly);
    return '<div class="c-live">' +
      '<div><span>Distance</span><b>' + nf(def.ly, def.ly < 100 ? 2 : 0) + ' al</b><small>' + nf(def.ly * OBS.astro.LY_KM / 1e12) + ' milliards de km</small></div>' +
      '<div><span>Lumière visible aujourd\'hui</span><b>partie vers ' + (dep > 0 ? dep : (1 - dep) + ' av. J.-C.') + '</b><small>il y a ' + nf(def.ly, def.ly < 100 ? 1 : 0) + ' ans</small></div>' +
      '<div><span>Type spectral</span><b>' + esc(def.spec) + '</b></div>' +
      '<div><span>Constellation</span><b>' + esc(def.cons || '—') + '</b></div></div>';
  }

  /* les trois mentions de la page Méthode : réel, adapté, simulé */
  function flag(kind, label, value, tip) {
    var k = { real: 'Réel', adapt: 'Adapté', sim: 'Simulé' }[kind];
    return '<span class="flag f-' + kind + '" title="' + esc(k + ' — ' + tip) + '"><i>' + label + '</i>' + esc(value) + '</span>';
  }
  function flags(level, def, id) {
    var f = [];
    if (level === 'voisinage') {
      f.push(flag('real', 'Position', 'mesurée', 'position 3D issue des mesures de parallaxe'));
      f.push(flag('real', 'Distances', 'réelles', 'échelle linéaire, une année-lumière = une même longueur partout'));
      f.push(flag('adapt', 'Aspect', 'symbolique', 'la taille du repère dépend de la luminosité, aucune étoile n\'est à l\'échelle'));
    } else if (def.theorique) {
      f.push(flag('sim', 'Statut', 'hypothétique', 'objet supposé, jamais observé'));
      f.push(flag('sim', 'Position', 'la plus probable', 'placée dans la région où les calculs la situent le plus souvent ; sa vraie position est inconnue'));
      f.push(flag('sim', 'Aspect', 'imaginé', 'petite géante de glace, l\'hypothèse la plus courante ; jamais observée'));
      f.push(flag('real', 'Zone', 'publiée', 'orbites possibles d\'après Brown et Batygin (2021)'));
    } else if (def.region) {
      f.push(flag('real', 'Étendue', 'réelle', 'la ceinture occupe sa vraie zone'));
      f.push(flag('sim', 'Corps', 'répartis', 'des points distribués selon la structure réelle, pas des objets catalogués'));
    } else {
      var pos = id === 'soleil' ? flag('real', 'Position', 'centre', 'le Soleil est l\'origine du repère')
        : def.moon && !(def.orbit && def.orbit.real) && OBS.system.moonLive && OBS.system.moonLive(id) ? flag('real', 'Position', 'calculée (JPL)', 'éléments orbitaux JPL Horizons du jour, propagés ; précis autour d\'aujourd\'hui')
        : def.moon && !(def.orbit && def.orbit.real) ? flag('sim', 'Position', 'indicative', 'distance et période réelles, emplacement sur l\'orbite non calculé')
        : OBS.astro.isSmall(id) ? flag('real', 'Position', 'calculée', 'éléments orbitaux du JPL, orbite képlérienne simple (approchée)')
        : flag('real', 'Position', 'calculée', 'modèle du JPL pour la date affichée');
      f.push(pos);
      var SFf = OBS.SURFACE && OBS.SURFACE[id];
      if (SFf && SFf.hd && SFf.hd.relief) f.push(flag('real', 'Relief', 'altimétrie réelle', 'relief tiré de l\'' + ((SFf.src && SFf.src.relief) || 'altimétrie') + ', chargé quand on s\'approche'));
      f.push(def.tex ? flag('real', 'Aspect', 'carte réelle', 'carte de surface issue des missions' + (def.look && def.look.clouds ? ' ; nuages simulés' : ''))
        : flag('sim', 'Aspect', id === 'soleil' ? 'animé' : 'simulé', 'rendu procédural aux couleurs connues de l\'objet'));
      f.push(flag('adapt', 'Taille', 'agrandie', 'à l\'échelle des distances, l\'objet serait invisible'));
    }
    return '<div class="c-flags">' + f.join('') + '<a class="flag-help" href="#/methode" title="Ce que veulent dire ces mentions">?</a></div>';
  }
  function lore(id) {
    var L = OBS.LORE && OBS.LORE[id], h = [];
    if (!L) return { nom: '', projets: '' };
    if (L.nom) h.push('<aside class="c-name-origin"><h3>Origine du nom</h3>' + OBS.md(L.nom) + '</aside>');
    var pj = '';
    if (L.projets && L.projets.length) pj = '<section class="c-sec"><h3>Projets et pistes</h3><ul class="c-proj">' + L.projets.map(function (p) {
      return '<li><span class="ps ps-' + p.s + '">' + esc(OBS.PROJECT_STATUS[p.s] || p.s) + '</span>' + esc(p.t) + '</li>';
    }).join('') + '</ul></section>';
    return { nom: h.join(''), projets: pj };
  }

  var xr = function (t, self) { return OBS.xref ? OBS.xref(t, self) : esc(t || ''); };
  function facts(def) {
    if (!def.facts || !def.facts.length) return '';
    return '<section class="c-sec"><h3>Données</h3><table class="c-facts">' + def.facts.map(function (f) { return '<tr><th>' + esc(f[0]) + '</th><td>' + xr(f[1], def.id) + '</td></tr>'; }).join('') + '</table></section>';
  }

  /* hypothèses liées à un objet : les miennes (violet), celles des chercheurs (bleu) */
  function hypoBox(id) {
    if (!OBS.hypo) return;
    OBS.hypo.forObject(id).then(function (list) {
      if (!current || current.id !== id || !list.length) return;
      var box = el.querySelector('[data-hypo]'); if (!box) return;
      box.innerHTML = '<section class="c-sec c-hypo"><h3>Hypothèses liées</h3>' + list.map(function (hy) {
        return '<a href="' + OBS.hypo.href(hy) + '"' + (hy.sci ? ' class="sci"' : '') + '><small>' + (hy.sci ? esc(OBS.hypo.credit(hy)) + ' · ' + esc(OBS.hypo.etat(hy)) : 'Hypothèse personnelle' + (hy.exemple ? ' · exemple' : '')) + '</small>' + esc(hy.titre) + '</a>';
      }).join('') + '</section>';
    });
  }

  function render(level, id, part, site) {
    if (level === 'systeme' && id && site) return renderSite(id, site);
    current = id ? { level: level, id: id } : null;
    clearInterval(liveTimer);
    if (!id) { el.hidden = true; el.innerHTML = ''; if (OBS.engine.setShift) OBS.engine.setShift(0, 0); return; }
    if (level === 'etoile') return renderStar(id, part);
    if (level === 'systeme' && OBS.byId[id] && OBS.byId[id].craft) return renderCraft(id);
    if (level === 'galaxie') return renderGalaxy(id);
    if (level === 'groupe-local') return renderLG(id);
    if (level === 'volume-local') return renderVL(id);
    if (level === 'superamas') return renderSC(id);
    if (level === 'laniakea') return renderLK(id);
    if (level === 'univers') return renderUN(id);
    if (level === 'au-dela') return renderAD(id);
    var def = level === 'voisinage' ? OBS.neighborhood.get(id).def : OBS.byId[id];
    var h = [];
    h.push('<div class="c-head"><p class="c-kind">' + esc(def.kind || (def.cls === 'BD' ? 'Naine brune · ' + def.spec : 'Étoile · ' + def.spec)) + '</p>');
    h.push('<h2 class="c-name"><span class="c-swatch" style="background:' + swatch(def) + ';color:' + swatch(def) + '"></span>' + esc(def.name) + '</h2>');
    h.push('<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div>');
    h.push('<div class="c-body">');
    h.push(flags(level, def, id));
    h.push('<div data-photo="explorer/' + id + '"></div>');
    var lr = lore(id);
    if (level === 'voisinage' && def.sun) {             // le Soleil vu du voisinage : « vous êtes ici »
      var nb = OBS.STARS.length;
      h.push('<section class="c-sec"><div class="c-live"><div class="wide"><span>Vous êtes ici</span><b>au centre de la carte</b><small>toutes les distances sont comptées depuis le Soleil</small></div>' +
        '<div><span>Étoiles et naines brunes</span><b>' + nb + '</b><small>à moins de 12 années-lumière</small></div><div><span>La plus proche</span><b>Proxima</b><small>4,24 années-lumière</small></div></div></section>');
      h.push('<p class="c-text">Notre étoile, une naine jaune parmi ses voisines. À cette échelle, tout le système solaire, jusqu\'à la ceinture de Kuiper, tient dans un point bien plus petit que le repère du Soleil : la lumière met 4 heures pour atteindre Neptune, mais plus de 4 ans pour la plus proche étoile voisine.</p>');
      h.push('<section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-enter="soleil-v">Entrer dans le système solaire →</button></div><p class="c-note" style="margin-top:8px">Astuce : un second clic ou un double-clic sur une étoile entre dans son système ; un double-clic dans le vide revient à la vue d\'ensemble.</p></section>');
    } else if (level === 'voisinage') {
      h.push('<section class="c-sec"><h3>Aujourd\'hui</h3>' + liveStar(def) + '</section>');
      h.push('<p class="c-text">' + esc(def.text || '') + '</p>');
      h.push(lr.nom);
      if (def.planets) h.push('<section class="c-sec"><h3>Planètes</h3><p class="c-text">' + esc(def.planets) + '</p></section>');
      h.push('<section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-visit="' + def.id + '">Visiter le système de ' + esc(def.name) + ' →</button></div></section>');
      h.push('<section class="c-sec"><h3>Ce qui est représenté</h3><p class="c-note">Position réelle dans l\'espace (ascension droite, déclinaison, distance). La taille du repère est symbolique et dépend de la luminosité de l\'étoile.</p></section>');
    } else {
      if (!def.region) h.push('<section class="c-sec"><h3>Le ' + esc(dateLabel()) + '</h3><div data-live>' + liveSystem(id) + '</div></section>');
      h.push('<p class="c-text">' + xr(def.text, id) + '</p>');
      h.push(lr.nom);
      h.push(facts(def));
      var SF = OBS.SURFACE && OBS.SURFACE[id];
      if (SF) {
        if (SF.sites && SF.sites.length) {
          var groups = [['mer', 'Plaines, mers et régions', ['mer', 'bassin', 'region', 'lac']], ['montagne', 'Reliefs', ['montagne', 'volcan', 'canyon', 'calotte']], ['cratere', 'Cratères', ['cratere']],
            ['site', (SF.siteLabel || 'Site d\'atterrissage').replace(/^Site/, 'Sites'), ['site']], ['base', 'Bases et observatoires', ['base', 'observatoire']], ['extreme', 'Extrêmes', ['extreme']]];
          h.push('<section class="c-sec c-sites"><h3>Lieux remarquables</h3>' + groups.map(function (g) {
            var l = SF.sites.filter(function (x) { return g[2].indexOf(x.type) >= 0; }); if (!l.length) return '';
            return '<h4>' + g[1] + '</h4><div class="c-chips">' + l.map(function (x) { return '<button class="chip t-' + x.type + '" type="button" data-site="' + x.id + '">' + esc(x.name) + '</button>'; }).join('') + '</div>';
          }).join('') + '</section>');
        }
        if (SF.geologie) h.push('<section class="c-sec"><h3>' + esc(SF.geoTitle || 'Géologie') + '</h3><div class="c-geo">' + SF.geologie.map(function (g) { return '<div><b>' + esc(g[0]) + '</b>' + esc(g[1]) + '</div>'; }).join('') + '</div></section>');
        if (SF.ressources) h.push('<section class="c-sec"><h3>Composition et ressources</h3><div class="c-geo">' + SF.ressources.map(function (g) { return '<div><b>' + esc(g[0]) + '</b>' + esc(g[1]) + '</div>'; }).join('') + '</div></section>');
        if (SF.terre) h.push('<section class="c-sec"><h3>' + esc(SF.lien || 'Et la Terre') + '</h3><p class="c-text">' + esc(SF.terre) + '</p></section>');
      }
      var moons = OBS.childrenOf(id);
      if (moons.length) h.push('<section class="c-sec"><h3>Lunes principales</h3><div class="c-chips">' + moons.map(function (m) { return '<button class="chip" type="button" data-go="' + m.id + '">' + esc(m.name) + '</button>'; }).join('') + '</div></section>');
      if (def.moon) h.push('<section class="c-sec"><div class="c-chips"><button class="chip" type="button" data-go="' + def.parent + '">← ' + esc(OBS.byId[def.parent].name) + '</button></div></section>');
      if (def.tex) h.push('<section class="c-sec"><h3>Carte de surface</h3><img class="c-map" src="textures/' + def.tex + '" alt="Carte de la surface de ' + esc(def.name) + ' à plat" loading="lazy"><p class="c-cap">' + esc(CREDITS[def.tex] || '') + '</p></section>');
      if (def.missions) h.push('<section class="c-sec"><h3>Exploration</h3><p class="c-text">' + xr(def.missions, id) + '</p></section>');
      h.push(lr.projets);
      var rep = [];
      if (def.lookNote) rep.push(def.lookNote);
      else if (def.look && !def.tex) rep.push('Aspect approché : rendu simulé aux couleurs connues de l\'objet.');
      if (OBS.SURFACE && OBS.SURFACE[id] && OBS.SURFACE[id].res) rep.push('Netteté des données : ' + OBS.SURFACE[id].res + ' De très près, l\'image devient floue plutôt que d\'inventer des détails.');
      if (!def.region && id !== 'soleil') rep.push(def.moon ? 'Taille et distance à la planète agrandies pour rester visibles.' : 'Taille agrandie pour rester visible : à l\'échelle des distances, ce serait un point.');
      if (def.sources) h.push('<section class="c-sec"><h3>Sources</h3><ul class="c-src">' + def.sources.map(function (x) { return '<li><a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a></li>'; }).join('') + '</ul></section>');
      if (rep.length) h.push('<section class="c-sec"><h3>Ce qui est représenté</h3>' + rep.map(function (r) { return '<p class="c-note">' + esc(r) + '</p>'; }).join('') + '</section>');
    }
    h.push('<div data-hypo></div></div>');
    el.innerHTML = h.join('');
    el.hidden = false;
    el.classList.remove('min');
    requestAnimationFrame(reshift);
    el.querySelector('.c-close').addEventListener('click', function () {
      if (level === 'voisinage') OBS.neighborhood.select(null);
      else if (def.moon) OBS.system.select(def.parent);
      else OBS.system.select(null);
    });
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
    Array.prototype.forEach.call(el.querySelectorAll('[data-go]'), function (b) { b.addEventListener('click', function () { OBS.system.select(b.getAttribute('data-go')); }); });
    Array.prototype.forEach.call(el.querySelectorAll('[data-site]'), function (b) { b.addEventListener('click', function () { OBS.system.site(id, b.getAttribute('data-site')); }); });
    Array.prototype.forEach.call(el.querySelectorAll('[data-enter]'), function (b) { b.addEventListener('click', function () { OBS.engine.go('systeme', { from: 'voisinage' }); }); });
    Array.prototype.forEach.call(el.querySelectorAll('[data-visit]'), function (b) { b.addEventListener('click', function () { OBS.engine.go('etoile', { star: b.getAttribute('data-visit') }); }); });
    // hypothèses liées (chargées à la demande)
    hypoBox(id);
    if (level === 'systeme' && !def.region) liveTimer = setInterval(function () {
      var box = el.querySelector('[data-live]'); if (!box || el.hidden) return;
      box.innerHTML = liveSystem(id);
      var h3 = box.parentNode.querySelector('h3'); if (h3) h3.textContent = 'Le ' + dateLabel();
    }, 500);
  }

  /* un engin spatial : sonde, station, vaisseau */
  function fmtDate(jd, withTime) {
    var o = { day: 'numeric', month: 'long', year: 'numeric' }; if (withTime) { o.hour = '2-digit'; o.minute = '2-digit'; o.timeZone = 'UTC'; }
    return OBS.astro.dateFromJd(jd).toLocaleDateString('fr-FR', o) + (withTime ? ' UTC' : '');
  }
  function deNom(n) { return n === 'Terre' || n === 'Lune' ? 'la ' + n : n; }
  /* engin d'archive : date où il s'éloigne le plus du plan de l'écliptique (Ulysses au-dessus des pôles du Soleil) */
  function highLat(id) {
    var d = OBS.system.get(id) && OBS.system.get(id).data; if (!d) return null;
    var best = null, bv = 0;
    d.segs.forEach(function (S) {
      if (S.k !== 'v' || S.c !== 'soleil') return;
      for (var i = 0; i < S.n; i++) { var x = S.p[i * 3], y = S.p[i * 3 + 1], z = S.p[i * 3 + 2], r = Math.sqrt(x * x + y * y + z * z), v = r ? Math.abs(z) / r : 0; if (v > bv) { bv = v; best = S.jd0 + i * S.dt; } }
    });
    return best;
  }
  function liveCraft(def) {
    var lv = OBS.system.live(def.id) || {}, AU = OBS.astro.AU_KM, h = [];
    function cell(label, big, small, wide) { h.push('<div' + (wide ? ' class="wide"' : '') + '><span>' + label + '</span><b>' + big + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</div>'); }
    if (!OBS.system.craftData()) return '<p class="c-note">Chargement des trajectoires…</p>';
    if (!lv.on) {
      var msg = lv.from === undefined ? 'Aucune donnée de position pour cet engin.' :
        'Pas de position pour cette date : les données du JPL couvrent du ' + fmtDate(lv.from) + ' au ' + fmtDate(lv.to) + '. L\'engin n\'est donc pas affiché.';
      var target = lv.from === undefined ? null : (OBS.time.jd < lv.from ? lv.from + .02 : lv.to - .02);
      var now = OBS.astro.jdFromDate(new Date());
      if (target && now && now > lv.from && now < lv.to) target = now;
      if (target && def.archive) { var hl = highLat(def.id); if (hl) target = hl; }
      return '<p class="c-note">' + esc(msg) + '</p>' + (target ? '<div class="c-chips" style="margin-top:8px"><button class="chip chip-go" type="button" data-jump="' + target + '">' + (def.vol ? 'Revivre le vol depuis le départ' : def.archive ? 'Aller au passage le plus haut au-dessus du plan (' + esc(fmtDate(target)) + ')' : 'Aller au ' + esc(fmtDate(target))) + '</button></div>' : '');
    }
    if (lv.hostKm !== undefined) {
      var alt = lv.hostKm - lv.hostR;
      if (alt < 30000) cell('Altitude au-dessus de ' + deNom(lv.hostName), nf(alt) + ' km', 'distance au centre : ' + nf(lv.hostKm) + ' km');
      else cell('Distance à ' + deNom(lv.hostName), lv.hostKm > 3e6 ? nf(lv.hostKm / 1e6, 2) + ' millions de km' : nf(lv.hostKm) + ' km', lv.hostName === 'Terre' ? 'lumière : ' + lightTime(lv.hostKm) : 'de centre à centre');
    }
    if (lv.sun !== undefined && !(lv.hostName === 'Terre' || lv.hostName === 'Lune')) cell('Distance au Soleil', nf(lv.sun, lv.sun < 10 ? 3 : 2) + ' UA', nf(lv.sun * AU / 1e6, 1) + ' millions de km');
    if (lv.earth !== undefined && lv.hostName !== 'Terre') cell('Signal depuis la Terre', lightTime(lv.earth * AU), lv.earth < .05 ? nf(lv.earth * AU) + ' km, aller simple' : nf(lv.earth, lv.earth < 10 ? 3 : 2) + ' UA, aller simple');
    if (lv.speed !== undefined) cell('Vitesse', nf(lv.speed, lv.speed < 10 ? 2 : 1) + ' km/s', nf(lv.speed * 3600) + ' km/h ' + lv.speedRef);
    return '<div class="c-live">' + h.join('') + '</div>';
  }
  function renderCraft(id) {
    var def = OBS.byId[id], h = [];
    current = { level: 'systeme', id: id }; clearInterval(liveTimer);
    var col = '#8ff0dc';
    h.push('<div class="c-head"><p class="c-kind">' + esc(def.kind) + '</p><h2 class="c-name"><span class="c-swatch c-craft" style="background:' + col + ';color:' + col + '"></span>' + esc(def.name) + '</h2>' +
      '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">');
    var now = OBS.astro.jdFromDate(new Date());
    var pos = def.fin && !def.vol && !def.archive ? flag('real', 'Position', 'extrapolée par le JPL', 'la sonde ne transmet plus : sa trajectoire est prolongée par le calcul')
      : flag('real', 'Position', 'JPL Horizons', 'trajectoire reconstituée ou prévue par les équipes de navigation, mise à jour chaque jour') ;
    h.push('<div class="c-flags">' + pos + '<span data-when></span>' + flag('adapt', 'Aspect', 'symbolique', 'un repère, pas une image de l\'engin') +
      flag('adapt', 'Échelle', 'adaptée', 'près d\'un astre, la distance est compressée comme celle des lunes ; la direction reste réelle') + '<a class="flag-help" href="#/methode">?</a></div>');
    h.push('<section class="c-sec"><h3>Le ' + esc(dateLabel()) + '</h3><div data-live>' + liveCraft(def) + '</div></section>');
    h.push('<p class="c-text">' + xr(def.text, id) + '</p>');
    h.push(facts(def, id));
    var host = def.host && OBS.byId[def.host];
    if (host) h.push('<section class="c-sec"><div class="c-chips"><button class="chip" type="button" data-go="' + host.id + '">← ' + esc(host.name) + '</button></div></section>');
    h.push('<section class="c-sec"><h3>Ce qui est représenté</h3><p class="c-note">Position : JPL Horizons (NASA/JPL-Caltech), ' + (def.fin && !def.vol && !def.archive ? 'trajectoire extrapolée après la fin des contacts' : 'reconstituée pour le passé, prévue pour l\'avenir et recalculée chaque jour') + '. Près d\'un astre, l\'engin est placé dans sa vraie direction, mais à une distance compressée comme celle des lunes. Hors des dates couvertes par les données, il n\'est pas affiché.</p></section>');
    h.push('</div>');
    el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
    el.querySelector('.c-close').addEventListener('click', function () { OBS.system.select(def.host || null); });
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
    Array.prototype.forEach.call(el.querySelectorAll('[data-go]'), function (b) { b.addEventListener('click', function () { OBS.system.select(b.getAttribute('data-go')); }); });
    function live() {
      var box = el.querySelector('[data-live]'); if (!box) return;
      var html = liveCraft(def); if (box._h !== html) { box.innerHTML = html; box._h = html; }
      var jb = box.querySelector('[data-jump]');
      if (jb && !jb._b) { jb._b = 1; jb.addEventListener('click', function () { OBS.time.set(+jb.getAttribute('data-jump')); }); }
      var h3 = box.parentNode.querySelector('h3'); if (h3) h3.textContent = 'Le ' + dateLabel();
      var w = el.querySelector('[data-when]'), n2 = OBS.astro.jdFromDate(new Date());
      if (w) w.innerHTML = n2 && OBS.time.jd > n2 + 1 && !def.fin ? flag('adapt', 'Date', 'à venir', 'trajectoire prévue : elle peut encore changer avec les manœuvres') : '';
    }
    live(); liveTimer = setInterval(live, 500);
  }

  /* Volume local : une galaxie du catalogue de Karachentsev */
  function renderVL(id) {
    var it = OBS.volumelocal.get(id); if (!it) return;
    var g = it.def, V = OBS.VL, gi = it.group, h = [];
    current = { level: 'volume-local', id: id }; clearInterval(liveTimer);
    var col = V.col(gi), T = g.t === undefined ? null : g.t;
    var kind = it.home ? 'Notre groupe de galaxies' : T === null ? 'Galaxie' : T >= 9 ? 'Galaxie irrégulière' : T >= 1 ? 'Galaxie spirale' : T >= -1 ? 'Galaxie lenticulaire' : g.dw === 'Sph' || g.dw === 'dE-red' ? 'Galaxie naine sphéroïdale' : 'Galaxie elliptique';
    var gname = gi >= 0 ? V.groups[gi][1] : gi === -2 ? 'un petit groupe' : 'isolée';
    h.push('<div class="c-head"><p class="c-kind">' + esc(kind) + (it.name !== g.n && !it.home && !/^MESSIER/.test(g.n) ? ' · ' + esc(g.n) : '') + '</p><h2 class="c-name"><span class="c-swatch" style="background:' + col + ';color:' + col + '"></span>' + esc(it.name) + '</h2>' +
      '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">');
    h.push('<div class="c-flags">' + flag('real', 'Position', 'mesurée', 'direction et distance du catalogue (Karachentsev et al. 2013)') + flag('adapt', 'Aspect', 'un point', 'à cette échelle, chaque galaxie est un point ; sa taille dépend de son éclat') + '<a class="flag-help" href="#/methode">?</a></div>');
    if (it.home) h.push('<p class="c-text">La Voie lactée, Andromède, le Triangle et une centaine de galaxies naines, liées par la gravité, sur environ 10 millions d\'années-lumière. Vu d\'ici, tout le Groupe local tient dans ce petit halo doré.</p><section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-in>Entrer dans le Groupe local →</button></div></section>');
    else {
      h.push('<section class="c-sec"><div class="c-live"><div><span>Distance</span><b>' + V.dTxt(g.d) + '</b><small>sa lumière est partie il y a ' + V.dTxt(g.d).replace(' M al', ' millions d\'années') + '</small></div>' +
        (g.a ? '<div><span>Diamètre</span><b>' + nf(Math.round(g.a * 3262 / 100) * 100) + ' al</b><small>' + (g.a * 3262 >= 100000 ? 'plus grande que la Voie lactée' : 'environ ' + nf(Math.max(1, Math.round(g.a * 3.262))) + ' % de la Voie lactée') + '</small></div>' : '') + '</div></section>');
      h.push('<table class="c-facts"><tr><th>Groupe</th><td>' + esc(gname) + '</td></tr>' + (g.md && gi !== -1 ? '<tr><th>Voisine dominante</th><td>' + esc(V.nm(g.md)) + '</td></tr>' : '') + (g.lk ? '<tr><th>Luminosité (infrarouge)</th><td>' + nf(Math.pow(10, g.lk - 9), g.lk > 10 ? 0 : 2) + ' milliard' + (g.lk >= 9.3 ? 's' : '') + ' de Soleils</td></tr>' : '') + '</table>');
    }
    h.push('<section class="c-sec"><h3>Ce qui est représenté</h3><p class="c-note">Les 869 galaxies du catalogue de Karachentsev, Makarov et Kaisina (2013), à leurs distances et directions mesurées. Le plan horizontal est celui de la Feuille locale, la nappe de galaxies où nous vivons. Une unité vaut 100 000 années-lumière. <a href="#/atlas/volume-local">Carte et liste dans l\'Atlas</a></p></section></div>');
    el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
    el.querySelector('.c-close').addEventListener('click', function () { OBS.volumelocal.select(null); });
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
    var bi = el.querySelector('[data-in]'); if (bi) bi.addEventListener('click', function () { OBS.engine.go('groupe-local', { from: 'volume-local' }); });
  }

  /* Au-delà : faits du modèle standard ou hypothèses de chercheurs (fiches de hypotheses/chercheurs.json) */
  var AD_FACTS = {
    nous: ['Notre Univers observable', 'Ce que l\'on peut voir', 'Tout ce dont la lumière a pu nous parvenir depuis le Big Bang : une sphère d\'environ 46 milliards d\'années-lumière de rayon, centrée sur nous. Elle grandit un peu chaque jour : on voit de plus en plus loin.'],
    evenements: ['Horizon des événements', 'Résultat du modèle standard', 'Environ 16 milliards d\'années-lumière. À cause de l\'accélération de l\'expansion, la lumière émise aujourd\'hui par une galaxie plus lointaine ne nous parviendra jamais. On voit encore ces galaxies telles qu\'elles étaient, mais jamais leur avenir.'],
    horizons: ['Horizon d\'un autre observateur', 'Résultat du modèle standard', 'Un observateur dans une galaxie lointaine a sa propre sphère observable, centrée sur lui, qui chevauche la nôtre en partie. Il voit des régions que nous ne verrons jamais, et inversement : même Univers, autres horizons.']
  };
  function renderAD(id) {
    var it = OBS.audela.get(id); if (!it) return;
    current = { level: 'au-dela', id: id }; clearInterval(liveTimer);
    function draw(title, kind, text, hyp) {
      var h = ['<div class="c-head"><p class="c-kind">' + esc(kind) + '</p><h2 class="c-name"><span class="c-swatch" style="background:' + (hyp ? '#8fc2ff' : '#ff9f8a') + ';color:' + (hyp ? '#8fc2ff' : '#ff9f8a') + '"></span>' + esc(title) + '</h2>' +
        '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">'];
      h.push('<div class="c-flags">' + (hyp ? flag('sim', 'Contenu', 'hypothèse', 'hypothèse de chercheurs, avec son état ; rien n\'est observé') : flag('real', 'Contenu', 'modèle standard', 'conséquence du modèle cosmologique standard, calculée')) + flag('adapt', 'Vue', 'schéma', 'sphères placées sans échelle exacte au-delà de la nôtre') + '<a class="flag-help" href="#/methode">?</a></div>');
      h.push('<p class="c-text">' + esc(text) + '</p>');
      if (hyp) h.push('<section class="c-sec"><p><span class="h-status e-' + esc(hyp.etat) + '">' + esc(OBS.AD.ETAT[hyp.etat] || hyp.etat) + '</span> ' + esc(hyp.auteurs) + ', ' + hyp.annee + '</p><div class="c-chips"><a class="chip chip-go" href="#/hypotheses/chercheurs/' + encodeURIComponent(hyp.id) + '">Lire la fiche →</a></div></section>');
      if (it.home) h.push('<section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-in>Revenir à l\'Univers observable →</button></div></section>');
      h.push('<section class="c-sec"><h3>Ce qui est représenté</h3><p class="c-note">Un schéma, pas une carte : notre Univers observable, l\'horizon des événements, les horizons d\'observateurs lointains, puis des hypothèses de chercheurs en bleu. <a href="#/atlas/au-dela">Toutes les hypothèses dans l\'Atlas</a></p></section></div>');
      el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
      el.querySelector('.c-close').addEventListener('click', function () { OBS.audela.select(null); });
      el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
      var bi = el.querySelector('[data-in]'); if (bi) bi.addEventListener('click', function () { OBS.engine.go('univers', { from: 'au-dela' }); });
    }
    if (AD_FACTS[id]) { var f = AD_FACTS[id]; draw(f[0], f[1], f[2], null); return; }
    OBS.AD.load().then(function (H) { var hyp = H.filter(function (x) { return x.id === id; })[0]; if (hyp && current && current.id === id) draw(hyp.titre, 'Hypothèse de chercheurs', hyp.resume, hyp); });
  }

  /* Univers observable : un repère de distance */
  function renderUN(id) {
    var it = OBS.univers.get(id); if (!it) return;
    var m = it.def, U = OBS.UN, h = [];
    if (it.kind === 'gap') {   // secteur vide de la tranche : données manquantes, pas un vide de l'Univers
      current = { level: 'univers', id: id }; clearInterval(liveTimer);
      h.push('<div class="c-head"><p class="c-kind">Données manquantes</p><h2 class="c-name"><span class="c-swatch" style="background:#8fa3c8;color:#8fa3c8"></span>Secteur non observé</h2><button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">');
      h.push('<div class="c-flags">' + flag('real', 'Lacune', 'du relevé', 'le relevé SDSS ne couvre pas ces directions du ciel') + '</div>');
      h.push('<p class="c-text">Ce secteur est vide parce que personne n\'y a mesuré de galaxies pour cette carte, pas parce qu\'il n\'y en a pas. Dans ces directions, le disque de notre propre galaxie, la Voie lactée, et ses poussières bouchent la vue ; le télescope du relevé SDSS, installé au Nouveau-Mexique, a donc observé surtout loin de ce disque.</p>');
      h.push('<p class="c-text">Les vrais vides de l\'Univers sont ailleurs : ce sont les trous plus petits, bordés de galaxies, à l\'intérieur des deux éventails. Le plus célèbre, le Vide du Bouvier, se trouve hors de cette tranche : environ 330 millions d\'années-lumière de large.</p>');
      el.innerHTML = h.join('') + '</div>'; el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
      el.querySelector('.c-close').addEventListener('click', function () { OBS.univers.select(null); });
      el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
      return;
    }
    if (it.kind === 'obj') {   // un objet réel sur une sphère lointaine
      current = { level: 'univers', id: id }; clearInterval(liveTimer);
      h.push('<div class="c-head"><p class="c-kind">' + esc(m.k) + ' · objet réel</p><h2 class="c-name"><span class="c-swatch" style="background:#fff;color:#fff"></span>' + esc(m.n) + '</h2><button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">');
      h.push('<div class="c-flags">' + flag('real', 'Direction', 'publiée', 'coordonnées et décalage vers le rouge publiés') + flag('adapt', 'Distance', 'calculée', 'distance comobile tirée du décalage vers le rouge') + flag('adapt', 'Aspect', 'un point lumineux', 'à cette distance, on ne voit qu\'une tache de quelques pixels, même avec le télescope James Webb') + '</div>');
      h.push('<p class="c-text">' + esc(m.s.charAt(0).toUpperCase() + m.s.slice(1)) + '.</p>');
      h.push('<section class="c-sec"><div class="c-live"><div><span>Distance aujourd\'hui</span><b>' + U.dTxt(m.d) + '</b><small>distance comobile</small></div><div><span>Décalage vers le rouge</span><b>z = ' + U.nf(m.z, 2) + '</b><small>sa lumière a été étirée ' + U.nf(m.z + 1, 1) + ' fois</small></div></div></section>');
      el.innerHTML = h.join('') + '</div>'; el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
      el.querySelector('.c-close').addEventListener('click', function () { OBS.univers.select(null); });
      el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
      return;
    }
    var ex = U.OBJS.filter(function (o) { return o.mk === id; });
    current = { level: 'univers', id: id }; clearInterval(liveTimer);
    h.push('<div class="c-head"><p class="c-kind">' + (it.home ? 'Notre superamas' : 'Repère de distance') + '</p><h2 class="c-name"><span class="c-swatch" style="background:' + m.c + ';color:' + m.c + '"></span>' + esc(it.name) + '</h2>' +
      '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">');
    h.push('<div class="c-flags">' + flag('adapt', 'Distance', 'calculée', 'distance comobile tirée du décalage vers le rouge (univers plat, H0 = 70, Ωm = 0,3)') + (id === 'sdss' ? flag('real', 'Galaxies', 'mesurées', 'relevé SDSS') : flag('adapt', 'Sphère', 'schématique', 'une sphère marque la distance ; les objets eux-mêmes ne sont pas dessinés')) + '<a class="flag-help" href="#/methode">?</a></div>');
    h.push('<p class="c-text">' + esc(m.s.charAt(0).toUpperCase() + m.s.slice(1)) + '.</p>');
    if (ex.length) h.push('<p class="c-text c-point">La sphère marque seulement la distance. Les objets réels connus à cette distance sont posés dessus, à leur vraie direction dans le ciel : ' + ex.map(function (o) { return '<a href="#/univers/' + o.id + '">' + esc(o.n) + '</a> (z = ' + U.nf(o.z, 2) + ')'; }).join(', ') + '. Partout ailleurs sur la sphère, il y en a d\'autres, que personne n\'a encore observés.</p>');
    if (id === 'quasars' && OBS.univers.nQuasars) h.push('<p class="c-text">Les points violets autour de cette sphère sont ' + U.nf(OBS.univers.nQuasars) + ' vrais quasars mesurés par le SDSS, de z = 3 à 7,6, chacun à sa direction et à sa distance. Ils ne couvrent que la partie du ciel observée par le relevé.</p>');
    if (id === 'cmb') h.push('<p class="c-text c-point">La sphère porte la vraie carte du rayonnement fossile mesurée par le satellite Planck : les taches sont des écarts de température d\'environ un cent-millième autour de 2,725 K, les germes des futures galaxies. Ce n\'est pas un globe : c\'est le ciel tout autour de nous, à 46 milliards d\'années-lumière. On n\'en dessine que la paroi du fond, telle qu\'on la verrait depuis le centre.</p><p class="c-note">Carte : ESA et la collaboration Planck, licence CC BY 4.0 (via Wikimedia Commons).</p>');
    if (it.home) h.push('<section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-in>Entrer dans Laniakea →</button></div></section>');
    var age = { laniakea: 'quelque 370 millions d\'années', sdss: 'environ 2,9 milliards d\'années', quasars: 'environ 13 milliards d\'années', jwst: 'environ 13,5 milliards d\'années', cmb: '13,8 milliards d\'années, presque l\'âge de l\'Univers' }[id];
    h.push('<section class="c-sec"><div class="c-live"><div><span>Distance aujourd\'hui</span><b>' + U.dTxt(m.d) + '</b><small>distance comobile</small></div><div><span>Décalage vers le rouge</span><b>z ≈ ' + U.zTxt(m.z) + '</b><small>' + (age ? 'lumière partie il y a ' + age : '') + '</small></div></div></section>');
    h.push('<section class="c-sec"><h3>Ce qui est représenté</h3><p class="c-note">La tranche du relevé SDSS en points (une galaxie mesurée par point, bande de 5 degrés autour de l\'équateur céleste), puis des sphères à la distance comobile calculée des repères, jusqu\'au rayonnement fossile. Une unité vaut 10 Mpc, environ 32,6 millions d\'années-lumière. <a href="#/atlas/univers">Tranche et vue d\'ensemble dans l\'Atlas</a></p></section></div>');
    el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
    el.querySelector('.c-close').addEventListener('click', function () { OBS.univers.select(null); });
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
    var bi = el.querySelector('[data-in]'); if (bi) bi.addEventListener('click', function () { OBS.engine.go('laniakea', { from: 'univers' }); });
  }

  /* Laniakea : un amas nommé, ou le Superamas local */
  function renderLK(id) {
    var it = OBS.laniakea.get(id); if (!it) return;
    var a = it.def, K = OBS.LK, h = [], d = it.pos.length();
    current = { level: 'laniakea', id: id }; clearInterval(liveTimer);
    var inside = ['vierge', 'centaure', 'hydre', 'norma'].indexOf(id) >= 0;
    h.push('<div class="c-head"><p class="c-kind">' + (it.home ? 'Notre superamas d\'origine' : id === 'shapley' ? 'Superamas' : 'Amas de galaxies') + '</p><h2 class="c-name"><span class="c-swatch" style="background:#f4c77a;color:#f4c77a"></span>' + esc(it.name) + '</h2>' +
      '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">');
    h.push('<div class="c-flags">' + flag('real', 'Direction', 'mesurée', 'direction publiée (NED)') + flag('adapt', 'Distance', 'par la vitesse', 'tirée de la vitesse d\'éloignement (loi de Hubble, H0 = 70 km/s/Mpc)') + '<a class="flag-help" href="#/methode">?</a></div>');
    if (it.home) h.push('<p class="c-text">L\'étage précédent : l\'amas de la Vierge et les quelque 8 800 groupes qui l\'entourent, dont notre Groupe local. Il n\'est qu\'une petite partie de Laniakea.</p><section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-in>Entrer dans le Superamas local →</button></div></section>');
    else {
      h.push('<p class="c-text">' + esc(a.s) + '.</p>');
      h.push('<p class="c-text c-point">' + (inside ? 'Il fait partie de Laniakea, comme nous : ses galaxies s\'écoulent vers le même Grand Attracteur.' : 'Il n\'appartient pas à Laniakea : ses galaxies s\'écoulent vers un autre centre.') + '</p>');
      h.push('<section class="c-sec"><div class="c-live"><div><span>Distance</span><b>' + K.dTxt(d) + '</b><small>sa lumière est partie il y a ' + K.dTxt(d).replace(' M al', ' millions d\'années').replace(' d\'al', ' d\'années') + '</small></div>' +
        '<div><span>Vitesse d\'éloignement</span><b>' + K.nf(a.v) + ' km/s</b><small>mesurée par le décalage de sa lumière vers le rouge</small></div></div></section>');
    }
    h.push('<section class="c-sec"><h3>Ce qui est représenté</h3><p class="c-note">Les 42 405 galaxies du relevé 2MRS (Huchra et al. 2012) jusqu\'à près d\'un milliard d\'années-lumière, distances tirées de leur vitesse. Plus loin, seules les galaxies les plus brillantes sont recensées ; les zones vides en éventail sont cachées par la Voie lactée. Le contour doré et les lignes d\'écoulement vers l\'attracteur ✦ sont une reconstitution d\'après les mouvements mesurés des galaxies (CosmicFlows-4, Dupuy et Courtois 2023). Une unité vaut environ 3,26 millions d\'années-lumière. <a href="#/atlas/laniakea">Carte et liste dans l\'Atlas</a></p></section></div>');
    el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
    el.querySelector('.c-close').addEventListener('click', function () { OBS.laniakea.select(null); });
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
    var bi = el.querySelector('[data-in]'); if (bi) bi.addEventListener('click', function () { OBS.engine.go('superamas', { from: 'laniakea' }); });
  }

  /* Superamas local : un groupe du catalogue de Kourkchi et Tully */
  function renderSC(id) {
    var it = OBS.superamas.get(id); if (!it) return;
    var g = it.def, S = OBS.SC, t = S.tier(g.k), col = S.TIERS[t][0], info = S.NAMES[g.n], h = [];
    current = { level: 'superamas', id: id }; clearInterval(liveTimer);
    var kind = it.home ? 'Notre groupe de galaxies' : t === 0 ? 'Amas de galaxies' : t === 1 ? 'Groupe riche de galaxies' : 'Groupe de galaxies';
    h.push('<div class="c-head"><p class="c-kind">' + esc(kind) + (info ? '' : ' · galaxie principale PGC ' + esc(g.n)) + '</p><h2 class="c-name"><span class="c-swatch" style="background:' + col + ';color:' + col + '"></span>' + esc(it.name) + '</h2>' +
      '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">');
    h.push('<div class="c-flags">' + flag('real', 'Position', 'mesurée', 'direction du catalogue de Kourkchi et Tully 2017') + (g.dv ? flag('adapt', 'Distance', 'par la vitesse', 'sans distance mesurée, elle est tirée de la vitesse d\'éloignement (loi de Hubble, H0 = 75 km/s/Mpc)') : flag('real', 'Distance', 'mesurée', 'distance mesurée par les auteurs du catalogue')) + flag('adapt', 'Aspect', 'un point', 'à cette échelle, un groupe entier est un point ; sa taille dépend du nombre de galaxies') + '<a class="flag-help" href="#/methode">?</a></div>');
    if (info) h.push('<p class="c-text">' + esc(info[1].charAt(0).toUpperCase() + info[1].slice(1)) + '.</p>');
    if (!it.home) { var span = 2 * .215 * Math.pow(Math.pow(10, g.m - 12), 1 / 3) * 3.2616;   // diamètre de la région retenue par le groupe, en millions d'al
      h.push('<p class="c-text c-point">Ce simple point, c\'est ' + S.nf(g.k) + ' galaxies, chacune faite de millions à des centaines de milliards d\'étoiles, réparties sur environ ' + (span < 1 ? S.nf(span * 1000) + ' 000' : S.nf(span, span < 10 ? 1 : 0) + ' million' + (span >= 2 ? 's' : '')) + ' d\'années-lumière.</p>'); }
    if (it.home) h.push('<p class="c-text">Vu d\'ici, tout le Groupe local et ses voisins du Volume local tiennent dans la petite bulle dorée.</p><section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-in>Entrer dans le Volume local →</button></div></section>');
    else h.push('<section class="c-sec"><div class="c-live"><div><span>Distance</span><b>' + S.dTxt(g.d) + '</b><small>sa lumière est partie il y a ' + S.dTxt(g.d).replace(' M al', ' millions d\'années') + '</small></div>' +
      '<div><span>Galaxies</span><b>' + S.nf(g.k) + '</b><small>recensées dans le catalogue</small></div></div></section>');
    h.push('<table class="c-facts"><tr><th>Masse estimée</th><td>≈ ' + S.mass(g.m) + '<br><small>d\'après l\'éclat infrarouge de ses galaxies</small></td></tr></table>');
    h.push('<section class="c-sec"><h3>Ce qui est représenté</h3><p class="c-note">Les 8 779 groupes et galaxies isolées du catalogue de Kourkchi et Tully (2017), jusqu\'à près de 200 millions d\'années-lumière. Le plan horizontal est le plan supergalactique. Une unité vaut environ 326 000 années-lumière. Les halos colorés autour des groupes de 10 galaxies ou plus sont une reconstitution : la région où le groupe retient ses galaxies, calculée d\'après sa masse (rayon de retournement, Tully 2015). <a href="#/atlas/superamas">Carte et liste dans l\'Atlas</a></p></section></div>');
    el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
    el.querySelector('.c-close').addEventListener('click', function () { OBS.superamas.select(null); });
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
    var bi = el.querySelector('[data-in]'); if (bi) bi.addEventListener('click', function () { OBS.engine.go('volume-local', { from: 'superamas' }); });
  }

  /* Groupe local : une galaxie */
  function renderLG(id) {
    var it = OBS.localgroup.get(id), d = it.def, inf = OBS.localgroup.info(id), h = [];
    current = { level: 'groupe-local', id: id }; clearInterval(liveTimer);
    var col = d.home ? '#ffd27a' : d.form === 'spirale' ? '#c9d8ff' : '#aab4d8';
    var ml = function (v) { return v >= 1e6 ? nf(v / 1e6, 2) + ' millions d\'al' : nf(Math.round(v / 1000) * 1000) + ' al'; };
    h.push('<div class="c-head"><p class="c-kind">' + esc(d.kind) + '</p><h2 class="c-name"><span class="c-swatch" style="background:' + col + ';color:' + col + '"></span>' + esc(d.name) + '</h2>' +
      '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">');
    h.push('<div data-photo="groupe-local/' + id + '"></div>');
    h.push('<div class="c-flags">' + flag('real', 'Position', d.home ? 'centre du repère' : 'mesurée', 'direction et distance issues des observations (valeurs arrondies)') +
      (d.pa !== undefined ? flag('real', 'Orientation', 'mesurée', 'inclinaison et angle de position du disque') : '') + flag('sim', 'Aspect', 'reconstitué', 'des points répartis selon le type de la galaxie, pas une image') + '<a class="flag-help" href="#/methode">?</a></div>');
    if (!d.home) h.push('<section class="c-sec"><div class="c-live"><div><span>Distance au Soleil</span><b>' + ml(d.ly) + '</b><small>sa lumière est partie il y a ' + ml(d.ly).replace(' d\'al', ' d\'années').replace(' al', ' ans') + '</small></div>' +
      '<div><span>Distance à la Voie lactée</span><b>' + ml(inf.fromMW) + '</b><small>de centre à centre</small></div></div></section>');
    h.push('<p class="c-text">' + esc(d.text) + '</p>');
    h.push(facts(d));
    // de quoi elle est faite : ce que l'on sait en général des galaxies de ce type (valeurs typiques, pas une mesure de cette galaxie)
    var COMPO = {
      spirale: [['Étoiles', 'jeunes et bleues dans les bras, anciennes et jaunes dans le bulbe central'], ['Gaz et poussière', 'surtout de l\'hydrogène, concentré dans le disque, là où naissent les étoiles'], ['Matière noire', 'un halo invisible, dix à vingt fois plus massif que toutes ses étoiles']],
      elliptique: [['Étoiles', 'surtout anciennes, rouges et jaunes, nées il y a des milliards d\'années'], ['Gaz et poussière', 'très peu : elle ne forme presque plus d\'étoiles'], ['Matière noire', 'une part importante de sa masse']],
      spheroidale: [['Étoiles', 'quelques centaines de milliers à quelques millions, presque toutes très anciennes'], ['Gaz et poussière', 'presque rien : son gaz a été soufflé ou arraché'], ['Matière noire', 'de loin l\'essentiel de sa masse, souvent des dizaines à des centaines de fois celle des étoiles']],
      irreguliere: [['Étoiles', 'des anciennes et des jeunes, qui naissent encore aujourd\'hui'], ['Gaz et poussière', 'beaucoup d\'hydrogène, parfois plus en masse que les étoiles'], ['Matière noire', 'la plus grande part de sa masse']]
    }[d.form];
    if (COMPO) h.push('<section class="c-sec"><h3>De quoi elle est faite</h3><table class="c-facts">' + COMPO.map(function (c) { return '<tr><th>' + esc(c[0]) + '</th><td>' + esc(c[1]) + '</td></tr>'; }).join('') +
      '</table><p class="c-note" style="margin-top:8px">Ce que l\'on sait en général des galaxies de ce type ; les éléments sont surtout de l\'hydrogène et de l\'hélium, comme partout dans l\'Univers. <a href="#/lexique/galaxies">Lexique des galaxies</a></p></section>');
    if (d.home) h.push('<section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-in>Entrer dans la Voie lactée →</button></div></section>');
    if (d.galaxie) h.push('<section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-gal>La voir depuis la Voie lactée →</button></div></section>');
    h.push('<section class="c-sec"><h3>Ce qui est représenté</h3><p class="c-note">Positions mesurées, à l\'échelle réelle (une unité, 10 000 années-lumière). L\'aspect des galaxies est reconstitué : des points répartis selon leur forme et leur taille. Un point n\'est pas une étoile : de près, chacun en représente des milliers à des millions. Andromède et le Triangle sont orientés comme on les observe. La brume bleutée autour de la Voie lactée et d\'Andromède figure leurs halos de gaz chaud et de matière noire, à leur taille mesurée ou estimée : l\'espace entre les galaxies n\'est pas vide, il est seulement trop peu lumineux pour être vu.</p></section></div>');
    el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
    el.querySelector('.c-close').addEventListener('click', function () { OBS.localgroup.select(null); });
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
    var bi = el.querySelector('[data-in]'); if (bi) bi.addEventListener('click', function () { OBS.engine.go('galaxie', { from: 'groupe-local' }); });
    var bg = el.querySelector('[data-gal]'); if (bg) bg.addEventListener('click', function () { OBS.engine.go('galaxie', { focus: d.galaxie }); });
  }

  /* Voie lactée : un objet repère ou un bras */
  function renderGalaxy(id) {
    var it = OBS.galaxy.get(id), d = it.def, h = [];
    current = { level: 'galaxie', id: id }; clearInterval(liveTimer);
    var col = d.sun ? '#ffd27a' : d.halo === 'noire' ? '#8fa8ff' : d.halo ? '#ffe2b0' : d.arm ? '#9aa6d8' : d.exo ? '#9fe3b0' : '#bfe0ff';
    h.push('<div class="c-head"><p class="c-kind">' + esc(d.arm ? 'Bras spiral · ' + (d.arm.alias || '') : d.kind) + '</p><h2 class="c-name"><span class="c-swatch" style="background:' + col + ';color:' + col + '"></span>' + esc(d.name) + '</h2>' +
      '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">');
    if (d.exo) {
      h.push('<div class="c-flags">' + flag('real', 'Position', 'mesurée', 'ascension droite, déclinaison et distance (parallaxe Gaia)') + flag('real', 'Planètes', 'confirmées', 'NASA Exoplanet Archive, valeurs arrondies') + '<a class="flag-help" href="#/methode">?</a></div>');
      h.push('<section class="c-sec"><div class="c-live"><div><span>Distance au Soleil</span><b>' + nf(d.ly, d.ly < 100 ? 1 : 0) + ' al</b><small>sa lumière est partie il y a ' + nf(d.ly) + ' ans</small></div>' +
        '<div><span>Planètes</span><b>' + d.sys.length + '</b><small>découverte' + (d.sys.length > 1 ? 's' : '') + ' en ' + esc(d.annee) + '</small></div>' +
        '<div><span>Étoile</span><b>' + esc(d.spec) + '</b></div><div><span>Constellation</span><b>' + esc(d.cons) + '</b></div></div></section>');
      h.push('<p class="c-text">' + esc(d.text) + '</p>');
      h.push('<section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-visit="' + d.id + '">Visiter le système →</button></div></section>');
    } else if (d.halo === 'etoiles') {
      h.push('<div class="c-flags">' + flag('real', 'Existence', 'mesurée', 'vieilles étoiles et amas globulaires repérés autour du disque (Gaia, relevés SDSS)') + flag('adapt', 'Contour', 'schématique', 'sphère de 30 kpc (≈ 100 000 al) de rayon ; le halo s\'étend en réalité plus loin, de plus en plus clairsemé') + '</div>');
      h.push('<p class="c-text">Autour du disque plat s\'étend une sphère très diffuse de vieilles étoiles et d\'environ 150 amas globulaires, comme Oméga du Centaure. Elle ne contient qu\'environ 1 % des étoiles de la galaxie. Ces étoiles sont nées avant que le disque ne s\'aplatisse, ou viennent de petites galaxies avalées par la Voie lactée ; comme les étoiles ne se percutent presque jamais, rien ne les a ramenées dans le plan.</p>');
      h.push('<section class="c-sec"><h3>Pourquoi le disque est plat</h3><p class="c-text">La galaxie est née d\'un immense nuage de gaz qui s\'effondrait en tournant. Les mouvements de haut en bas se sont annulés dans les collisions du gaz ; la rotation, elle, s\'est conservée : le nuage s\'est aplati en une crêpe qui tourne, comme le système solaire ou les anneaux de Saturne. Le disque mesure environ 100 000 années-lumière de diamètre pour 1 000 à 3 000 d\'épaisseur.</p></section>');
    } else if (d.halo === 'noire') {
      h.push('<div class="c-flags">' + flag('real', 'Masse', 'mesurée', 'déduite de la vitesse des étoiles, des amas globulaires et des galaxies satellites (≈ 1 000 milliards de masses solaires au total)') + flag('adapt', 'Contour', 'indicatif', 'sphère de 200 kpc (≈ 650 000 al) de rayon ; la matière noire n\'a pas de bord net et reste invisible') + '</div>');
      h.push('<p class="c-text">Invisible, la matière noire forme autour de la galaxie un halo à peu près sphérique, des dizaines de fois plus étendu que le disque et environ dix fois plus massif que toutes les étoiles et tout le gaz réunis. On ne le voit pas : on mesure sa gravité, qui fait tourner les étoiles du bord du disque bien plus vite que ne le permettrait la seule matière visible.</p>');
      h.push('<p class="c-text">Ce que c\'est reste inconnu : probablement des particules qui n\'émettent ni n\'absorbent la lumière. Dézoomez pour le voir en entier : il englobe aussi les Nuages de Magellan.</p>');
    } else if (d.arm) {
      var A = d.arm;
      h.push('<div class="c-flags">' + flag('real', 'Tracé', 'mesuré en partie', 'distances de masers mesurées par interférométrie radio (Reid et al. 2019)') + flag('sim', 'Suite', 'reconstituée', 'au-delà des portions mesurées, le bras est prolongé avec le même enroulement') + '<a class="flag-help" href="#/methode">?</a></div>');
      h.push('<p class="c-text">' + esc(A.major ? 'Un des deux grands bras de la galaxie, riches en étoiles anciennes comme jeunes.' : A.spur ? 'Le bras où se trouve le Soleil : une branche secondaire, longue d\'environ 20 000 années-lumière, entre les bras du Sagittaire et de Persée.' : 'Un bras secondaire, surtout fait de gaz et d\'étoiles jeunes.') + ' Nous voyons la galaxie de l\'intérieur, à travers la poussière : les bras sont reconstitués en mesurant la distance de nuages où naissent des étoiles, puis en reliant les points.</p>');
      h.push('<section class="c-sec"><h3>Données</h3><table class="c-facts"><tr><th>Angle d\'enroulement</th><td>' + nf(A.psi[0], 1) + '° puis ' + nf(A.psi[1], 1) + '°</td></tr><tr><th>Largeur</th><td>≈ ' + nf(Math.round(A.w * 3262 / 100) * 100) + ' années-lumière</td></tr><tr><th>Portion mesurée</th><td>' + nf(A.mesure[1] - A.mesure[0]) + '° d\'azimut autour du centre</td></tr></table></section>');
    } else {
      var inf = OBS.galaxy.info(id);
      h.push('<div data-photo="galaxie/' + id + '"></div>');
      h.push('<div class="c-flags">' + (d.sun ? flag('real', 'Position', 'mesurée', 'distance au centre : collaboration GRAVITY 2019') : flag('real', 'Position', 'mesurée', 'direction et distance issues des observations (valeurs arrondies)')) + flag('adapt', 'Repère', 'symbolique', 'un point lumineux, pas l\'aspect de l\'objet') + '<a class="flag-help" href="#/methode">?</a></div>');
      h.push('<section class="c-sec"><div class="c-live">' + (d.sun ? '' : '<div><span>Distance au Soleil</span><b>' + nf(inf.fromSun) + ' al</b><small>sa lumière est partie il y a ' + nf(inf.fromSun) + ' ans</small></div>') +
        '<div><span>Distance au centre</span><b>' + nf(Math.round(inf.fromCenter / 100) * 100) + ' al</b><small>' + (inf.fromCenter > 60000 ? 'hors du disque' : 'dans le disque') + '</small></div></div></section>');
      h.push('<p class="c-text">' + esc(d.text || '') + '</p>');
      h.push(facts(d));
      if (d.sun) h.push('<section class="c-sec"><div class="c-chips"><button class="chip chip-go" type="button" data-down>Voir le voisinage du Soleil →</button><button class="chip chip-go" type="button" data-gt>Temps galactique : le Soleil autour de la galaxie →</button></div></section>');
    }
    h.push('<section class="c-sec"><h3>Ce qui est représenté</h3><p class="c-note">Personne n\'a jamais vu la Voie lactée de l\'extérieur. Sa forme est reconstituée d\'après les mesures : bras spiraux tracés à partir des distances de masers, barre centrale, disque et bulbe. Les objets repères sont à leurs positions mesurées ; leur repère lumineux est symbolique.</p></section><div data-hypo></div></div>');
    el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
    el.querySelector('.c-close').addEventListener('click', function () { OBS.galaxy.select(null); });
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
    var vs = el.querySelector('[data-visit]'); if (vs) vs.addEventListener('click', function () { OBS.engine.go('etoile', { star: d.id }); });
    var dn = el.querySelector('[data-down]'); if (dn) dn.addEventListener('click', function () { OBS.engine.go('voisinage', { from: 'galaxie' }); });
    var gt = el.querySelector('[data-gt]'); if (gt) gt.addEventListener('click', function () { OBS.galtime.open(); });
    hypoBox(id);
  }

  /* système d'une étoile voisine : l'étoile, sa compagne ou une de ses planètes */
  /* un lieu de la surface : cratère, mer, site d'alunissage… */
  function renderSite(bodyId, siteId) {
    var B = OBS.byId[bodyId], SF = OBS.SURFACE[bodyId], S = SF.sites.filter(function (x) { return x.id === siteId; })[0];
    if (!S) return render('systeme', bodyId);
    current = { level: 'systeme', id: bodyId + ':' + siteId }; clearInterval(liveTimer);
    function deg(v, pos, neg) { return nf(Math.abs(v), 2) + '° ' + (v >= 0 ? pos : neg); }
    var h = [];
    var typeLabel = S.type === 'site' ? (SF.siteLabel || 'Site d\'atterrissage') : (OBS.SITE_TYPES[S.type] || 'Lieu');
    if (bodyId === 'lune' && S.type === 'mer') typeLabel = 'Mer';
    var src = SF.src || {};
    h.push('<div class="c-head"><p class="c-kind">' + esc(typeLabel + ' · ' + B.name) + '</p><h2 class="c-name"><span class="c-swatch" style="background:' + (S.type === 'site' ? '#f4c77a' : '#c9d2ea') + ';color:' + (S.type === 'site' ? '#f4c77a' : '#c9d2ea') + '"></span>' + esc(S.name) + '</h2>' +
      '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Revenir à ' + esc(B.name) + '">✕</button></div><div class="c-body">');
    h.push('<div class="c-flags">' + (S.live ? flag('real', 'Position', 'suivie (NASA)', 'dernier point de parcours publié par la NASA, mis à jour chaque jour') : flag('real', 'Position', 'coordonnées IAU', 'latitude et longitude officielles du lieu')) +
      (src.relief ? flag('real', 'Relief', src.relief, 'pentes calculées à partir des altitudes mesurées') : flag('adapt', 'Relief', 'non représenté', 'pas de données d\'altitude intégrées pour cet astre : la surface est éclairée comme une sphère lisse')) +
      (src.aspect ? flag('real', 'Aspect', src.aspect, 'images réelles prises par les sondes') : '') +
      (src.relief ? flag('adapt', 'Éclairage', 'sans ombres portées', 'le relief est éclairé par le vrai Soleil, mais les ombres des reliefs sur leurs voisins ne sont pas calculées') : '') + '<a class="flag-help" href="#/methode">?</a></div>');
    h.push('<section class="c-sec"><h3>En ce moment</h3><div data-live></div><p class="c-cap" data-skip></p></section>');
    var rows = [[S.live ? 'Position actuelle' : 'Coordonnées', deg(S.lat, 'N', 'S') + ' · ' + deg(S.lon, 'E', 'O')]];
    if (S.live) {
      if (S.live.sol != null) rows.push(['Dernier point publié', 'sol ' + nf(S.live.sol) + (S.live.date ? ' · ' + String(S.live.date).slice(0, 10) : '')]);
      if (S.landing) rows.push(['Site d\'atterrissage', deg(S.landing[0], 'N', 'S') + ' · ' + deg(S.landing[1], 'E', 'O')]);
    }
    if (S.d) rows.push(['Diamètre', '≈ ' + nf(S.d) + ' km']);
    if (S.date) rows.push(['Date', S.date]);
    h.push('<p class="c-text">' + esc(S.text) + '</p>');
    h.push('<section class="c-sec"><h3>Données</h3><table class="c-facts" data-facts>' + rows.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table></section>');
    h.push('<section class="c-sec"><div class="c-chips"><button class="chip" type="button" data-back>← ' + esc(B.name) + '</button></div></section>');
    if (SF.res) h.push('<p class="c-note">' + esc(SF.res) + ' De très près, l\'image devient floue plutôt que d\'inventer des détails.</p>');
    h.push('</div>');
    el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
    function live() {
      var box = el.querySelector('[data-live]'); if (!box) return;
      var inf = OBS.system.siteInfo(bodyId, siteId); if (!inf) return;
      var sun = inf.sun > 0.5 ? ['Jour', 'Soleil à ' + nf(inf.sun, 0) + '° au-dessus de l\'horizon'] : inf.sun > -0.5 ? ['Lever ou coucher', 'Soleil sur l\'horizon : les reliefs projettent leurs plus longues ombres'] : ['Nuit', 'Soleil à ' + nf(-inf.sun, 0) + '° sous l\'horizon'];
      var cells = '<div><span>Soleil</span><b>' + sun[0] + '</b><small>' + sun[1] + '</small>' + (inf.sun < 3 ? '<button class="chip chip-go" type="button" data-sunrise style="margin-top:8px">Avancer jusqu\'au lever du Soleil</button>' : '') + '</div>';
      if (inf.parent !== undefined) {
        var pe = inf.parent, pn = inf.parentName;
        var ptxt = pe > 8 ? ['Toujours visible', 'à ' + nf(pe, 0) + '° au-dessus de l\'horizon, presque immobile dans le ciel'] : pe > -8 ? ['Au ras de l\'horizon', 'visible ou non au gré des librations'] : ['Jamais visible', 'ce lieu est sur l\'hémisphère qui lui tourne le dos'];
        cells += '<div><span>' + esc(pn) + '</span><b>' + ptxt[0] + '</b><small>' + ptxt[1] + '</small></div>';
      }
      var had = box.querySelector('[data-sunrise]'), want = inf.sun < 3;
      if (!box.firstChild || !!had !== want || !want) box.innerHTML = '<div class="c-live">' + cells + '</div>';
      var sb = box.querySelector('[data-sunrise]');
      if (sb && !sb._b) { sb._b = 1; sb.addEventListener('click', function () {
        var jd = OBS.system.nextSunrise(bodyId, siteId);
        if (!jd) { sb.textContent = 'Pas de lever du Soleil proche (nuit polaire ?)'; return; }
        var dt = jd - OBS.time.jd, txt = dt < 1 ? Math.round(dt * 24) + ' h' : nf(dt, 1) + ' jours';
        OBS.time.set(jd);
        var note = el.querySelector('[data-skip]'); if (note) note.textContent = 'Temps avancé de ' + txt + ' : le Soleil se lève sur ce lieu.';
      }); }
      if (inf.alt !== null && inf.alt !== undefined) {
        var tb = el.querySelector('[data-facts]');
        if (tb && !tb.querySelector('[data-alt]')) { var tr = document.createElement('tr'); tr.setAttribute('data-alt', ''); tr.innerHTML = '<th>Altitude</th><td>≈ ' + (inf.alt >= 0 ? '+' : '−') + nf(Math.abs(inf.alt), 1) + ' km<br><small style="color:var(--muted)">par rapport à la sphère de ' + nf(SF.refKm || B.rKm, 1) + ' km (carte d\'altitude réduite)</small></td>'; tb.appendChild(tr); }
      }
    }
    live(); liveTimer = setInterval(live, 500);
    var back = function () { OBS.system.select(bodyId); };
    el.querySelector('.c-close').addEventListener('click', back);
    el.querySelector('[data-back]').addEventListener('click', back);
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
  }

  function renderStar(id, part) {
    var SS = OBS.starsystem, st = SS.star(), h = [];
    current = { level: 'etoile', id: id + (part ? ':' + part : '') }; clearInterval(liveTimer);
    var head = function (kind, name, color) {
      return '<div class="c-head"><p class="c-kind">' + esc(kind) + '</p><h2 class="c-name"><span class="c-swatch" style="background:' + color + ';color:' + color + '"></span>' + esc(name) + '</h2>' +
        '<button class="c-min" type="button" aria-label="Réduire la console">▾</button><button class="c-close" type="button" aria-label="Fermer">✕</button></div><div class="c-body">';
    };
    var starCol = '#' + ('000000' + (OBS.STAR_COLORS[st.cls] || 0xffffff).toString(16)).slice(-6);
    if (!part) {
      h.push(head(st.cls === 'BD' ? 'Naine brune · ' + st.spec : 'Étoile · ' + st.spec, st.name, starCol));
      h.push('<div class="c-flags">' + flag('real', 'Étoile', 'mesurée', 'type, rayon et masse issus des observations (valeurs approchées)') +
        (st.sys ? flag('real', 'Orbites', 'calculées', 'périodes mesurées ; distances déduites par la troisième loi de Kepler') : '') +
        (st.sys ? flag('sim', 'Planètes', 'aspect inconnu', 'aucune image de ces planètes n\'existe : leur rendu est simulé') : '') +
        flag('adapt', 'Échelle', 'adaptée', 'distances compressées comme dans le système solaire, tailles agrandies') + '<a class="flag-help" href="#/methode">?</a></div>');
      h.push('<section class="c-sec"><h3>Aujourd\'hui</h3>' + liveStar(st) + '</section>');
      h.push('<p class="c-text">' + esc(st.text || '') + '</p>');
      h.push(lore(st.id).nom);
      var facts2 = [];
      if (st.r) facts2.push(['Rayon', '≈ ' + nf(st.r, st.r < .1 ? 3 : 2) + ' rayon solaire' + (st.r >= 2 ? 's' : '')]);
      if (st.m) facts2.push(['Masse', '≈ ' + nf(st.m, st.m < .1 ? 3 : 2) + ' masse solaire' + (st.m >= 2 ? 's' : '')]);
      if (st.comp) facts2.push(['Compagne', st.comp.n + ', à ≈ ' + nf(st.comp.aAU, 1) + ' UA, révolution en ' + nf(st.comp.Py, 1) + ' ans']);
      if (facts2.length) h.push('<section class="c-sec"><h3>Données</h3><table class="c-facts">' + facts2.map(function (f) { return '<tr><th>' + esc(f[0]) + '</th><td>' + esc(f[1]) + '</td></tr>'; }).join('') + '</table></section>');
      if (st.sys) h.push('<section class="c-sec"><h3>Planètes confirmées</h3><div class="c-chips">' + st.sys.map(function (p, i) { return '<button class="chip" type="button" data-part="p' + i + '">' + esc(p.n) + '</button>'; }).join('') + '</div></section>');
      else h.push('<section class="c-sec"><h3>Planètes</h3><p class="c-text">' + esc(st.planets || 'Aucune planète confirmée à ce jour.') + '</p></section>');
      if (st.planets && st.sys) h.push('<p class="c-note">' + esc(st.planets) + '</p>');
    } else if (part === 'comp') {
      var c = st.comp, cc = '#' + ('000000' + (OBS.STAR_COLORS[c.cls] || 0xffffff).toString(16)).slice(-6);
      h.push(head('Étoile compagne · système de ' + st.name, c.n, cc));
      h.push('<div class="c-flags">' + flag('real', 'Orbite', 'mesurée', 'demi-grand axe et période issus des observations') + flag('sim', 'Position', 'indicative', 'orbite représentée circulaire, emplacement non calculé') + flag('adapt', 'Échelle', 'adaptée', 'distances compressées, tailles agrandies') + '</div>');
      h.push('<table class="c-facts" style="margin-top:12px"><tr><th>Distance moyenne</th><td>≈ ' + nf(c.aAU, 1) + ' UA</td></tr><tr><th>Révolution</th><td>' + nf(c.Py, 1) + ' ans</td></tr><tr><th>Rayon</th><td>≈ ' + nf(c.r, c.r < .1 ? 4 : 2) + ' rayon solaire</td></tr></table>');
      if (/naine blanche/.test(c.n)) h.push('<p class="c-text">Une naine blanche : le cœur d\'une étoile qui a épuisé son combustible, aussi massif que le Soleil mais pas plus grand que la Terre.</p>');
    } else {
      var idx = +part.slice(1), p = st.sys[idx];
      var aAU = SS.keplerAU(st.m || .3, p.P);
      h.push(head('Exoplanète · système de ' + st.name, p.n, p.giant ? '#c8b894' : '#8c857c'));
      h.push('<div class="c-flags">' + flag('real', 'Période', 'mesurée', 'déduite des observations de l\'étoile') + flag('real', 'Distance', 'calculée', 'troisième loi de Kepler, à partir de la période et de la masse de l\'étoile') +
        flag('sim', 'Position', 'indicative', 'emplacement sur l\'orbite non calculé') + flag('sim', 'Aspect', 'inconnu', 'aucune image de cette planète n\'existe') + flag('adapt', 'Taille', 'estimée', p.est ? 'seul le rayon est mesuré ; la masse en est déduite' : st.ttv ? 'déduite de la masse mesurée' : 'seule une masse minimale est connue') + '<a class="flag-help" href="#/methode">?</a></div>');
      h.push('<div class="c-live" style="margin-top:14px"><div><span>Période</span><b>' + (p.P > 400 ? nf(p.P / 365.25, 1) + ' ans' : nf(p.P, 2) + ' jours') + '</b><small>une année sur cette planète</small></div>' +
        '<div><span>Distance à l\'étoile</span><b>≈ ' + nf(aAU, aAU < .1 ? 3 : 2) + ' UA</b><small>≈ ' + nf(aAU * OBS.astro.AU_KM / 1e6, 1) + ' millions de km</small></div>' +
        (p.me ? '<div class="wide"><span>' + (p.est ? 'Masse estimée' : st.ttv ? 'Masse' : 'Masse minimale') + '</span><b>' + (p.me > 100 ? nf(p.me / 317.8, 2) + ' Jupiter' : nf(p.me, 2) + ' Terre' + (p.me >= 2 ? 's' : '')) + '</b><small>' + (p.est ? 'déduite du rayon mesuré lors des transits : seul le rayon est connu' : st.ttv ? 'mesurée grâce aux petits décalages des passages devant l\'étoile' : 'la vraie masse dépend de l\'inclinaison de l\'orbite, inconnue') + '</small></div>' : '') + '</div>');
      h.push('<p class="c-text">' + (aAU < .1 ? 'Elle tourne bien plus près de son étoile que Mercure du Soleil (0,39 UA). Autour d\'une étoile aussi peu lumineuse, cette distance peut pourtant correspondre à des températures modérées.' : 'Une planète géante sur une orbite large, détectée par le mouvement qu\'elle imprime à son étoile.') + '</p>');
      h.push('<section class="c-sec"><div class="c-chips"><button class="chip" type="button" data-part="">← ' + esc(st.name) + '</button></div></section>');
    }
    h.push('</div>');
    el.innerHTML = h.join(''); el.hidden = false; el.classList.remove('min'); requestAnimationFrame(reshift);
    el.querySelector('.c-close').addEventListener('click', function () { if (part) SS.select(null); else if (st.exo) OBS.engine.go('galaxie', { focus: st.id }); else OBS.engine.go('voisinage', { focus: st.id, from: 'etoile' }); });
    el.querySelector('.c-min').addEventListener('click', function () { el.classList.toggle('min'); this.textContent = el.classList.contains('min') ? '▴' : '▾'; reshift(); });
    Array.prototype.forEach.call(el.querySelectorAll('[data-part]'), function (b) { b.addEventListener('click', function () { SS.select(b.getAttribute('data-part') || null); }); });
  }

  /* garder l'objet centré dans la partie de la scène que la console ne couvre pas */
  function reshift() {
    if (el.hidden || document.documentElement.classList.contains('demo')) { OBS.engine.setShift(0, 0); return; }
    var r = el.getBoundingClientRect(), small = window.innerWidth <= 720;
    if (small) OBS.engine.setShift(0, el.classList.contains('min') ? 0 : Math.round(r.height / 2));
    else OBS.engine.setShift(Math.round((window.innerWidth - r.left + 16) / 2), 0);
  }
  if (window.ResizeObserver) new ResizeObserver(reshift).observe(el);
  // console ouverte : la légende et l'aide du coin bas droit s'effacent (elles seraient dessous)
  function consoleFlag() { document.body.classList.toggle('console-open', !el.hidden); }
  if (window.MutationObserver) new MutationObserver(consoleFlag).observe(el, { attributes: true, attributeFilter: ['hidden'] });
  window.addEventListener('resize', reshift);

  OBS.on('select', function (e) {
    if (OBS.engine.level && OBS.engine.level.id !== e.level) return;
    render(e.level, e.id, e.part, e.site);
  });
  OBS.on('level', function () { render(null, null); });
  OBS.console = { render: render };
})();

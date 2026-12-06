/* ======================================================================
   OBSERVATOIRE — Atlas › Anatomie : les couches et les bords de chaque niveau (#/atlas/anatomie/<planche>)
   Une planche par niveau, pour ne pas surcharger la scène 3D : une coupe en éventail sur une échelle logarithmique
   (chaque arc multiplie la distance par dix), les zones en couleur, les « bords » en tirets, puis un tableau qui dit
   pour chaque couche si elle est mesurée, estimée ou supposée, avec ses sources.
   Pour ajouter une planche : une entrée dans P (zones, bords, repères, lignes du tableau).
   ====================================================================== */
(function () {
  'use strict';
  var OBS = window.OBS = window.OBS || {}, esc = OBS.esc;

  /* nature : m = mesuré, e = estimé ou convention, h = hypothèse (jamais observé directement) */
  var P = [
    { id: 'systeme', n: 'Système solaire', t: 'Jusqu\'où va le Soleil ?', u: 'UA', min: .2, max: 400000, lv: '#/',
      intro: 'Le Système solaire n\'a pas un bord, mais deux : là où s\'arrête le vent du Soleil (l\'héliopause, franchie par les deux sondes Voyager), et là où s\'arrête sa gravité, plus de mille fois plus loin. Entre les deux, le nuage d\'Oort, jamais vu, reste une hypothèse solide.',
      zones: [[.39, 30.1, 'Planètes', '#f4c77a', 'm'], [30, 50, 'Ceinture de Kuiper', '#c9b28a', 'm'], [94, 121, 'Héliogaine', '#8fb4ff', 'm'], [2000, 100000, 'Nuage d\'Oort', '#9aa6d8', 'h']],
      edges: [[50, 'Falaise de Kuiper', 'm'], [94, 'Choc terminal', 'm'], [121, 'Héliopause', 'm'], [126000, 'Limite gravitationnelle', 'e']],
      marks: [[1, 'Terre'], [5.2, 'Jupiter'], [30.1, 'Neptune'], [39.5, 'Pluton'], [169, 'Voyager 1 (2026)'], [268000, 'Proxima du Centaure']],
      rows: [
        ['Planètes', 'de 0,39 à 30 UA', 'm', 'De Mercure à Neptune, presque dans un même plan.'],
        ['Ceinture de Kuiper', '30 à 50 UA', 'm', 'Des milliers de petits corps glacés, dont Pluton. Elle s\'interrompt net vers 50 UA (la « falaise de Kuiper »), sans qu\'on sache pourquoi.'],
        ['Choc terminal', '94 UA (Voyager 1, 2004) · 84 UA (Voyager 2, 2007)', 'm', 'Le vent solaire, jusque-là supersonique, ralentit brutalement.'],
        ['Héliopause', '121 UA (Voyager 1, 2012) · 119 UA (Voyager 2, 2018)', 'm', 'Premier bord : la fin de la bulle du vent solaire et le début du milieu interstellaire. Seules les deux Voyager l\'ont franchie.'],
        ['Nuage d\'Oort', 'environ 2 000 à 100 000 UA', 'h', 'Réservoir supposé des comètes à longue période, déduit de leurs orbites ; ses objets, minuscules et sombres, n\'ont jamais été vus sur place.'],
        ['Limite gravitationnelle', 'environ 2 années-lumière (≈ 126 000 UA)', 'e', 'Second bord : au-delà, l\'attraction de la galaxie et des étoiles voisines l\'emporte sur celle du Soleil (sphère de Hill du Soleil dans la galaxie).'],
        ['Proxima du Centaure', '4,24 années-lumière', 'm', 'L\'étoile la plus proche, déjà dans le domaine d\'un autre soleil.']],
      src: 'Missions Voyager (NASA/JPL) ; Stone et al. 2013 et 2019 (Science, Nature Astronomy) ; nuage d\'Oort d\'après Oort 1950 et les orbites des comètes.',
      go: [['#/', 'Le Système solaire dans l\'Explorer']] },

    { id: 'galaxie', n: 'Voie lactée', t: 'Où s\'arrête notre galaxie ?', u: 'al', min: 30, max: 4000000, lv: '#/galaxie', profile: true,
      intro: 'Vue de côté, la Voie lactée est un disque très plat, entouré d\'une sphère diffuse d\'étoiles, elle-même noyée dans un immense halo de matière noire. Aucune de ces couches n\'a de bord net : on compte au moins quatre « frontières », selon ce qu\'on regarde.',
      zones: [[30, 16000, 'Bulbe et barre', '#f4c77a', 'm'], [16000, 55000, 'Disque', '#cfdcff', 'm'], [55000, 330000, 'Halo d\'étoiles', '#ffe2b0', 'm'], [330000, 950000, 'Halo de matière noire', '#8fa8ff', 'e']],
      edges: [[55000, 'Bord du disque', 'm'], [650000, 'Rayon du viriel', 'e'], [950000, 'Bord dynamique', 'e']],
      marks: [[26000, 'Soleil'], [160000, 'Grand Nuage de Magellan'], [200000, 'Petit Nuage'], [2500000, 'Andromède']],
      rows: [
        ['Trou noir central', 'au centre', 'm', 'Sagittarius A*, 4 millions de fois la masse du Soleil (orbites d\'étoiles, image de l\'Event Horizon Telescope en 2022).'],
        ['Bulbe et barre', 'jusqu\'à ≈ 16 000 al du centre', 'm', 'Vieilles étoiles jaunes, en barre allongée vue de dessus et en cacahuète vue de côté.'],
        ['Disque', '≈ 100 000 al de large, 1 000 à 3 000 al d\'épaisseur', 'm', 'Bras spiraux, gaz, jeunes étoiles. Plus fin qu\'un CD en proportion. Le Soleil y est, à 26 000 al du centre.'],
        ['Bord gondolé', 'au-delà de ≈ 30 000 al du centre', 'm', 'Le bord du disque se relève d\'un côté et descend de l\'autre (satellite Gaia).'],
        ['Bord du disque', '≈ 50 000 à 60 000 al du centre', 'm', 'Premier bord : presque plus d\'étoiles ni de gaz au-delà. C\'est la Voie lactée des vues d\'artiste.'],
        ['Halo d\'étoiles', 'jusqu\'à ≈ 300 000 al et plus', 'm', 'Sphère très diffuse de vieilles étoiles et d\'environ 150 amas globulaires : à peine 1 % des étoiles.'],
        ['Rayon du viriel', '≈ 650 000 à 1 million d\'al (200 à 300 kpc)', 'e', 'Deuxième bord, par convention : la distance où la galaxie reste 200 fois plus dense que la moyenne de l\'Univers.'],
        ['Bord dynamique', '≈ 950 000 al (290 kpc)', 'e', 'Troisième bord : une chute nette de densité, au-delà de laquelle la matière ne retombe plus vers la galaxie (Deason et al. 2020). La Voie lactée ferait près de 2 millions d\'al de diamètre.'],
        ['Halo de matière noire', 'sans bord net', 'e', 'Invisible, à peu près sphérique, environ dix fois plus massif que toutes les étoiles et le gaz : mesuré par sa gravité seulement.'],
        ['Andromède', '2,5 millions d\'al', 'm', 'Son halo de gaz s\'étend sur plus d\'un million d\'al (relevé AMIGA, Hubble, 2020) : les halos des deux galaxies se touchent probablement déjà.']],
      src: 'Gaia (ESA) ; Bland-Hawthorn et Gerhard 2016 (Annual Review) ; Deason et al. 2020 (MNRAS) ; Lehner et al. 2020, projet AMIGA (ApJ) ; collaboration GRAVITY 2019.',
      go: [['#/galaxie', 'La Voie lactée dans l\'Explorer (réglage « Halos »)']] },

    { id: 'groupe-local', n: 'Groupe local', t: 'Où finit notre famille de galaxies ?', u: 'al', min: 20000, max: 20000000, lv: '#/groupe-local',
      intro: 'Le Groupe local rassemble la Voie lactée, Andromède et quelques dizaines de petites galaxies, tenues ensemble par leur gravité. Son bord se mesure aux vitesses : en deçà, les galaxies retombent vers le groupe ; au-delà, l\'expansion de l\'Univers les emporte.',
      zones: [[20000, 1200000, 'Halo de la Voie lactée', '#8fa8ff', 'e'], [1200000, 3000000, 'Groupe lié', '#d8dcff', 'm']],
      edges: [[3100000, 'Surface de vitesse nulle', 'm']],
      marks: [[160000, 'Nuages de Magellan'], [2500000, 'Andromède'], [2700000, 'Triangle (M33)'], [11000000, 'Groupe du Sculpteur'], [12000000, 'Groupe de M81']],
      rows: [
        ['Voie lactée et ses satellites', 'jusqu\'à ≈ 1 million d\'al', 'm', 'Une soixantaine de galaxies naines, dont les Nuages de Magellan.'],
        ['Andromède et ses satellites', 'à 2,5 millions d\'al', 'm', 'La plus grande galaxie du groupe ; elle se rapproche de nous à 110 km/s.'],
        ['Surface de vitesse nulle', '≈ 3 millions d\'al du centre du groupe (0,96 Mpc)', 'm', 'Le bord du groupe : là où l\'attraction du groupe compense exactement l\'expansion de l\'Univers (Karachentsev et al. 2009).'],
        ['Groupes voisins', 'dès ≈ 10 millions d\'al', 'm', 'Le Sculpteur, M81, Centaurus A : d\'autres familles, qui s\'éloignent avec l\'expansion.']],
      src: 'Karachentsev et al. 2009 (MNRAS) ; McConnachie 2012 (AJ) ; van der Marel et al. 2012 et 2019 (ApJ).',
      go: [['#/groupe-local', 'Le Groupe local dans l\'Explorer']] },

    { id: 'univers', n: 'Univers observable', t: 'Jusqu\'où peut-on voir ?', u: 'al', min: 1e7, max: 6e10, lv: '#/univers',
      intro: 'L\'Univers observable est une sphère centrée sur nous, parce que la lumière a eu partout le même temps pour voyager. Ses « bords » ne sont pas des murs : ce sont des horizons, qui dépendent de la vitesse de la lumière et de l\'expansion. Distances comobiles, c\'est-à-dire mesurées aujourd\'hui.',
      zones: [[1e7, 3.3e9, 'Galaxies cartographiées en 3D', '#e9e4d6', 'm'], [3.3e9, 3.4e10, 'Galaxies et quasars lointains', '#c9b28a', 'm'], [4.5e10, 4.65e10, 'Rayonnement fossile', '#ff9a6b', 'm']],
      edges: [[1.4e10, 'Sphère de Hubble', 'e'], [1.65e10, 'Horizon des événements', 'e'], [4.65e10, 'Horizon des particules', 'e']],
      marks: [[5.2e8, 'Laniakea'], [3.3e9, 'Tranche SDSS'], [2.9e10, 'Quasars les plus lointains'], [3.4e10, 'Premières galaxies (JWST)']],
      rows: [
        ['Relevés de galaxies', 'jusqu\'à ≈ 3 milliards d\'al (SDSS) et au-delà', 'm', 'Distances mesurées par le décalage vers le rouge de leur lumière.'],
        ['Sphère de Hubble', '≈ 14 milliards d\'al', 'e', 'Là où l\'expansion éloigne les galaxies plus vite que la lumière. On voit pourtant bien au-delà : leur lumière, partie il y a longtemps, a fini par nous rattraper.'],
        ['Horizon des événements', '≈ 16 à 17 milliards d\'al', 'e', 'Ce qui se passe aujourd\'hui au-delà ne nous atteindra jamais, à cause de l\'accélération de l\'expansion.'],
        ['Premières galaxies', 'plus de 33 milliards d\'al', 'm', 'Les plus lointaines confirmées par le télescope James Webb, vues moins de 300 millions d\'années après le Big Bang.'],
        ['Rayonnement fossile', '≈ 45,7 milliards d\'al', 'm', 'La plus vieille lumière, émise 380 000 ans après le Big Bang : un mur opaque, on ne peut pas voir derrière avec la lumière.'],
        ['Horizon des particules', '≈ 46,5 milliards d\'al', 'e', 'Le vrai bord de l\'Univers observable : la plus grande distance d\'où quelque chose a pu nous atteindre depuis le Big Bang. 93 milliards d\'al de diamètre.'],
        ['Au-delà', 'inconnu', 'h', 'Très probablement encore de l\'Univers, que nous ne verrons jamais. Voir l\'Au-delà et ses hypothèses.']],
      src: 'Planck 2018 (paramètres cosmologiques) ; Davis et Lineweaver 2004 (PASA) ; relevé SDSS ; télescope James Webb (JADES, 2024-2025).',
      go: [['#/univers', 'L\'Univers observable dans l\'Explorer'], ['#/au-dela', 'L\'Au-delà']] }
  ];

  var NAT = { m: ['mesuré', 'f-real'], e: ['estimé', 'f-adapt'], h: ['supposé', 'f-sim'] };
  function fmt(r, u) {
    if (u === 'UA') return r >= 10000 ? (r / 63241).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' al' : r.toLocaleString('fr-FR', { maximumFractionDigits: r < 1 ? 1 : 0 }) + ' UA';
    if (r >= 1e9) return (r / 1e9).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' G al';
    if (r >= 1e6) return (r / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' M al';
    if (r >= 1e3) return (r / 1e3).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' 000 al';
    return r + ' al';
  }

  /* coupe en éventail : quarts d'ellipse concentriques, rayon logarithmique */
  function fan(p) {
    var W = 920, H = 470, cx = 40, cy = 420, RX = 840, RY = 380, l0 = Math.log10(p.min), span = Math.log10(p.max) - l0;
    function k(r) { return Math.max(0, Math.min(1, (Math.log10(r) - l0) / span)); }
    function pt(r, a) { var f = k(r); return [cx + RX * f * Math.cos(a), cy - RY * f * Math.sin(a)]; }
    function arc(r, a0, a1) { var f = k(r), p0 = pt(r, a0), p1 = pt(r, a1); return 'M' + p0[0].toFixed(1) + ',' + p0[1].toFixed(1) + ' A' + (RX * f).toFixed(1) + ',' + (RY * f).toFixed(1) + ' 0 0 0 ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1); }
    var A0 = 0, A1 = Math.PI / 2, s = [];
    s.push('<svg class="an-fan" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Coupe en éventail : ' + esc(p.t) + '">');
    // décades (arcs très pâles + graduations)
    for (var d = Math.ceil(l0); d <= Math.floor(l0 + span); d++) {
      var r = Math.pow(10, d); s.push('<path d="' + arc(r, A0, A1) + '" class="an-dec"/>');
      var q = pt(r, 0); s.push('<text class="an-tick" x="' + q[0].toFixed(1) + '" y="' + (cy + 16) + '">' + esc(fmt(r, p.u)) + '</text>');
    }
    // zones
    p.zones.forEach(function (z, i) {
      var a = pt(z[0], A0), b = pt(z[1], A0), f0 = k(z[0]), f1 = k(z[1]);
      var d2 = 'M' + a[0].toFixed(1) + ',' + a[1].toFixed(1) + ' L' + b[0].toFixed(1) + ',' + b[1].toFixed(1) +
        ' A' + (RX * f1).toFixed(1) + ',' + (RY * f1).toFixed(1) + ' 0 0 0 ' + pt(z[1], A1).map(function (v) { return v.toFixed(1); }).join(',') +
        ' L' + pt(z[0], A1).map(function (v) { return v.toFixed(1); }).join(',') +
        (f0 > 0 ? ' A' + (RX * f0).toFixed(1) + ',' + (RY * f0).toFixed(1) + ' 0 0 1 ' + a[0].toFixed(1) + ',' + a[1].toFixed(1) : '') + 'Z';
      s.push('<path d="' + d2 + '" class="an-zone' + (z[4] === 'h' ? ' hyp' : '') + '" style="--c:' + z[3] + '"/>');
      var am = [.62, .3, .5, .2][i % 4], mid = Math.pow(10, (Math.log10(z[0]) + Math.log10(z[1])) / 2), lp = pt(mid, am);
      s.push('<text class="an-zl" x="' + lp[0].toFixed(1) + '" y="' + lp[1].toFixed(1) + '" style="--c:' + z[3] + '">' + esc(z[2]) + (z[4] === 'h' ? ' ?' : '') + '</text>');
    });
    // bords
    p.edges.forEach(function (e, i) {
      s.push('<path d="' + arc(e[0], A0, A1) + '" class="an-edge' + (e[2] === 'e' ? ' est' : '') + '"/>');
      var a = [1.42, .98, 1.22, .78][i % 4], q = pt(e[0], a);
      s.push('<text class="an-el" x="' + (q[0] + 6).toFixed(1) + '" y="' + (q[1] - 4).toFixed(1) + '">' + esc(e[1]) + '</text>');
    });
    // repères sur l'axe
    p.marks.forEach(function (m, i) {
      var q = pt(m[0], 0); if (k(m[0]) >= 1) q[0] = cx + RX - 2;
      s.push('<circle class="an-mk" cx="' + q[0].toFixed(1) + '" cy="' + cy + '" r="3.5"/>');
      s.push('<text class="an-ml" x="' + q[0].toFixed(1) + '" y="' + (cy + 32 + (i % 2) * 14) + '">' + esc(m[1]) + '</text>');
    });
    s.push('<circle cx="' + cx + '" cy="' + cy + '" r="4" class="an-c"/><text class="an-cl" x="' + (cx + 8) + '" y="' + (cy - 8) + '">' + (p.id === 'systeme' ? 'Soleil' : p.id === 'galaxie' ? 'Centre' : p.id === 'univers' ? 'Nous' : 'Centre du groupe') + '</text>');
    s.push('</svg>');
    return s.join('');
  }
  /* la Voie lactée vue de côté, à l'échelle (linéaire) : pour voir à quel point le disque est plat */
  function profile() {
    var W = 920, H = 230, cx = 460, cy = 115, sc = 4 / 1000;   // 1 px = 250 al
    var s = ['<svg class="an-prof" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="La Voie lactée vue de côté, à l\'échelle">'];
    s.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (100000 * sc * 1.1) + '" ry="' + (100000 * sc * .5) + '" class="an-p-halo"/>');
    s.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (50000 * sc) + '" ry="' + (1500 * sc) + '" class="an-p-thick"/>');
    s.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (50000 * sc) + '" ry="' + (500 * sc) + '" class="an-p-disk"/>');
    s.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (9000 * sc) + '" ry="' + (5000 * sc) + '" class="an-p-bulge"/>');
    s.push('<circle cx="' + (cx - 26000 * sc) + '" cy="' + cy + '" r="2.6" class="an-p-sun"/><text class="an-ml" x="' + (cx - 26000 * sc) + '" y="' + (cy + 22) + '">Soleil</text>');
    s.push('<text class="an-zl" style="--c:#cfdcff" x="' + (cx + 160) + '" y="' + (cy - 12) + '">disque : 100 000 al × 1 000 al</text>');
    s.push('<text class="an-zl" style="--c:#ffe2b0" x="' + (cx + 300) + '" y="' + (cy - 70) + '">halo d\'étoiles (début)</text>');
    s.push('<text class="an-zl" style="--c:#f4c77a" x="' + cx + '" y="' + (cy - 30) + '">bulbe</text>');
    s.push('<text class="an-tick" x="' + cx + '" y="' + (H - 6) + '">à l\'échelle : 1 cm d\'écran ≈ 10 000 années-lumière</text></svg>');
    return s.join('');
  }

  OBS.atlasAnatomie = function (root, sub) {
    var p = P.filter(function (x) { return x.id === sub; })[0] || P[1];
    var chips = '<div class="v-filter" role="group" aria-label="Planches">' + P.map(function (x) { return '<a class="chip" href="#/atlas/anatomie/' + x.id + '" aria-pressed="' + (x === p) + '">' + esc(x.n) + '</a>'; }).join('') + '</div>';
    root.innerHTML = '<p>Les couches et les bords de chaque niveau, sur une planche à part pour ne pas surcharger la scène. Chaque arc de la coupe multiplie la distance par dix ; les bords sont en tirets (tirets espacés : bord estimé ou conventionnel).</p>' + chips +
      '<section class="an-plate"><h2>' + esc(p.t) + '</h2><p class="an-intro">' + esc(p.intro) + '</p>' +
      '<div class="an-fig">' + fan(p) + '</div>' + (p.profile ? '<h3 class="an-h">Vue de côté, à l\'échelle</h3><div class="an-fig">' + profile() + '</div>' : '') +
      '<h3 class="an-h">Couche par couche</h3><div class="rows an-rows">' + p.rows.map(function (r) {
        return '<article class="row"><div class="row-h"><h3>' + esc(r[0]) + '</h3><p class="row-kind">' + esc(r[1]) + '</p></div><div class="row-b"><p><span class="flag ' + NAT[r[2]][1] + '">' + NAT[r[2]][0] + '</span> ' + esc(r[3]) + '</p></div></article>';
      }).join('') + '</div>' +
      '<p class="note">Sources : ' + esc(p.src) + '</p><p class="qa-go">' + p.go.map(function (g) { return '<a href="' + g[0] + '">' + esc(g[1]) + ' →</a>'; }).join('') + '</p></section>';
  };
  OBS.ANATOMIE = P;
})();

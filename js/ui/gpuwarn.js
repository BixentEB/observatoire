/* ======================================================================
   OBSERVATOIRE — Alerte « pas de carte graphique »
   Si le navigateur dessine la scène sans la carte graphique (rendu logiciel : accélération coupée par un réglage,
   une règle imposée ou un pilote en panne), tout devient lent et on croirait le site en cause. On le dit une fois,
   discrètement, avec la marche à suivre. « Ne plus afficher » est mémorisé.
   ====================================================================== */
(function () {
  'use strict';
  var OBS = window.OBS;
  function soft() {
    try {
      var gl = OBS.engine.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      var n = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n);
    } catch (e) { return false; }
  }
  function show() {
    try { if (localStorage.getItem('obs.gpuwarn') === 'non') return; } catch (e) {}
    if (sessionStorage && sessionStorage.getItem('obs.gpuwarn.vu')) return;
    var ff = /firefox/i.test(navigator.userAgent), edge = /edg\//i.test(navigator.userAgent);
    var where = ff ? 'Firefox : Paramètres › Général › Performances, cocher « Utiliser l\'accélération graphique si disponible ».'
      : (edge ? 'Edge : edge://settings/system, activer « Utiliser l\'accélération graphique si disponible ».'
        : 'Chrome : chrome://settings/system, activer « Utiliser l\'accélération graphique si disponible ». Si l\'interrupteur est verrouillé (« géré par votre organisation »), une règle l\'impose : voir chrome://policy, ligne HardwareAccelerationModeEnabled.');
    var b = document.createElement('div'); b.className = 'gpu-warn'; b.setAttribute('role', 'status');
    b.innerHTML = '<p><b>Ton navigateur n\'utilise pas la carte graphique.</b> La scène est calculée par le processeur, d\'où les ralentissements : le site n\'y est pour rien.</p>' +
      '<details><summary>Comment la réactiver</summary><p>' + OBS.esc(where) + ' Puis relancer le navigateur. Si rien n\'y fait, mettre à jour le pilote de la carte graphique.</p></details>' +
      '<div class="gpu-warn-b"><button type="button" data-a="ok">Compris</button><button type="button" data-a="non">Ne plus afficher</button></div>';
    b.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'non') { try { localStorage.setItem('obs.gpuwarn', 'non'); } catch (x) {} }
      b.remove();
    });
    document.body.appendChild(b);
    try { sessionStorage.setItem('obs.gpuwarn.vu', '1'); } catch (e) {}
  }
  function check() { if (OBS.engine && OBS.engine.renderer && soft()) { OBS.softGPU = true; setTimeout(show, 4000); } }
  if (document.readyState === 'complete') setTimeout(check, 1500); else window.addEventListener('load', function () { setTimeout(check, 1500); });
})();

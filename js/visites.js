// Compte des visites (28/12/2026) : un total par jour et par page. Ni cookie, ni identifiant, rien n'est garde sur l'appareil.
// Un visiteur qui demande a ne pas etre suivi (reglage de son navigateur) n'est pas compte.
(function () {
  var s = document.currentScript.dataset.service, ici = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  if (!s || (ici && !/^http:\/\/127/.test(s)) || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], chez = false;
  try { chez = new URL(document.referrer).hostname.replace(/^www\./, '') === location.hostname.replace(/^www\./, ''); } catch (e) { /* arrivee directe */ }
  fetch(s + '/v', { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', body: JSON.stringify({ p: location.pathname, a: !chez && (!nav || nav.type === 'navigate') ? 1 : 0 }) }).catch(function () {});
})();

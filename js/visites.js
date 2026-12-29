// Compte des visites (28/12/2026) : un total par jour et par page. Ni cookie, ni identifiant, rien n'est garde sur l'appareil.
// Un visiteur qui demande a ne pas etre suivi (reglage de son navigateur) n'est pas compte.
(function () {
  var s = document.currentScript.dataset.service, ici = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  if (!s || (ici && !/^http:\/\/127/.test(s)) || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], chez = false;
  try { chez = new URL(document.referrer).hostname.replace(/^www\./, '') === location.hostname.replace(/^www\./, ''); } catch (e) { /* arrivee directe */ }
  // `data-detail` sur la balise (Lechuza, 28/12/2026) : d'ou vient l'arrivee, en un mot d'une liste fermee, jamais l'adresse de la page d'avant.
  var de;
  if (document.currentScript.dataset.detail) {
    var indice = ''; try { indice = new URL(document.referrer).hostname; } catch (e) { /* arrivee directe */ }
    indice += ' ' + ((/[?&]utm_source=([\w-]{1,20})/.exec(location.search) || [])[1] || '') + (/[?&]igsh=/.test(location.search) ? ' instagram' : /[?&]fbclid=/.test(location.search) ? ' facebook' : '') + ' ' + navigator.userAgent;
    var trouve = [['instagram', /instagram/i], ['whatsapp', /whatsapp/i], ['tiktok', /tiktok|musical_ly/i], ['pinterest', /pinterest/i], ['telegram', /telegram/i], ['facebook', /facebook|messenger|FBA[NV]/i],
      ['mail', /\bmail\.|outlook|com\.google\.android\.gm/i], ['google', /\bgoogle\./i], ['moteur', /\bbing\.|duckduckgo|qwant|ecosia|yahoo/i]].filter(function (x) { return x[1].test(indice); })[0];
    de = trouve ? trouve[0] : document.referrer ? 'autre' : 'direct';
  }
  fetch(s + '/v', { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', body: JSON.stringify({ p: location.pathname, a: !chez && (!nav || nav.type === 'navigate') ? 1 : 0, d: de }) }).catch(function () {});
})();

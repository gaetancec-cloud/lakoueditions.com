// Avis des clients (28/12/2026) : lakoueditions.com et shirleymind.com. Un avis se donne par un lien personnel, une seule fois
// (avis.html?c=…) ; bons ou mauvais, tous paraissent. Sans avis, rien ne s'affiche ailleurs que sur la page des avis.
(function () {
  var moi = document.currentScript.dataset, S = moi.service, L = ({ fr: 0, en: 1, es: 2 })[document.documentElement.lang] || 0;
  var T = {
    sur: [' sur 5', ' out of 5', ' de 5'], un: ['avis', 'review', 'opinión'], des: ['avis', 'reviews', 'opiniones'], tous: ['Lire tous les avis', 'Read all reviews', 'Leer todas las opiniones'],
    aucun: ['Il n\'y a pas encore d\'avis.', 'There are no reviews yet.', 'Todavía no hay opiniones.'], panne: ['Les avis ne se chargent pas pour le moment.', 'Reviews cannot be loaded right now.', 'Las opiniones no se pueden cargar en este momento.'],
    votre: ['Votre avis', 'Your review', 'Su opinión'], note: ['Votre note', 'Your rating', 'Su nota'], texte: ['Ce que vous en pensez (facultatif)', 'What you think (optional)', 'Lo que piensa (opcional)'],
    prenom: ['Votre prénom, affiché avec l\'avis', 'Your first name, shown with the review', 'Su nombre de pila, que se muestra con la opinión'], envoyer: ['Publier mon avis', 'Publish my review', 'Publicar mi opinión'],
    mots: [['Très déçu', 'Déçu', 'Correct', 'Content', 'Ravi'], ['Very disappointed', 'Disappointed', 'Fine', 'Happy', 'Delighted'], ['Muy decepcionado', 'Decepcionado', 'Correcto', 'Contento', 'Encantado']],
    faut: ['Touchez une étoile pour donner votre note.', 'Tap a star to give your rating.', 'Toque una estrella para dar su nota.'], fautNom: ['Il manque votre prénom.', 'Your first name is missing.', 'Falta su nombre de pila.'],
    merci: ['Merci ! Votre avis est en ligne.', 'Thank you! Your review is online.', '¡Gracias! Su opinión está en línea.'], fait: ['Votre avis est déjà en ligne. Merci !', 'Your review is already online. Thank you!', 'Su opinión ya está en línea. ¡Gracias!'],
    perime: ['Ce lien ne fonctionne pas. Écrivez-nous : ', 'This link does not work. Please write to us: ', 'Este enlace no funciona. Escríbanos: '], rate: ['L\'envoi n\'a pas marché. Réessayez dans un instant.', 'Sending failed. Please try again in a moment.', 'El envío ha fallado. Inténtelo de nuevo en un momento.'],
    accord: ['Votre note, votre texte et votre prénom paraîtront sur ce site.', 'Your rating, your text and your first name will appear on this site.', 'Su nota, su texto y su nombre aparecerán en este sitio.'], contexte: ['Affiché avec votre avis : ', 'Shown with your review: ', 'Se muestra con su opinión: '],
  };
  var t = function (k) { return T[k][L]; }, $ = function (s) { return document.querySelector(s); };
  function el(n, c, x) { var e = document.createElement(n); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
  function nombre(n) { return new Intl.NumberFormat(['fr-FR', 'en-GB', 'es-ES'][L]).format(n); }
  function jour(d) { return new Intl.DateTimeFormat(['fr-FR', 'en-GB', 'es-ES'][L], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z')); }
  function etoiles(n) { var e = el('span', 'av-etoiles'); e.setAttribute('role', 'img'); e.setAttribute('aria-label', nombre(n) + t('sur')); for (var i = 1; i <= 5; i++) { var x = el('i', i <= Math.round(n) ? 'plein' : '', '★'); x.setAttribute('aria-hidden', 'true'); e.append(x); } return e; }
  function resume(l) { var m = Math.round(l.reduce(function (s, a) { return s + a.note; }, 0) / l.length * 10) / 10, p = el('p', 'av-resume'); p.append(etoiles(m), el('span', '', nombre(m) + t('sur') + ', ' + l.length + ' ' + (l.length > 1 ? t('des') : t('un')))); return p; }
  function un(a) {
    var d = el('article', 'av-un'); d.append(etoiles(a.note));
    if (a.texte) { var q = el('p', 'av-texte', a.texte); q.lang = a.langue || 'fr'; d.append(q); }
    d.append(el('p', 'av-pied', [a.prenom, a.objet, a.contexte, jour(a.jour)].filter(Boolean).join(' · '))); return d;
  }
  function saisir(ou, code) {
    ou.textContent = ''; ou.append(el('h1', '', t('votre')));
    var dire = function (x, mail) { ou.querySelectorAll('form,.av-dit').forEach(function (e) { e.remove(); }); var p = el('p', 'av-dit', x); if (mail) { var a = el('a', '', moi.mail); a.href = 'mailto:' + moi.mail; p.append(a); } ou.append(p); };
    fetch(S + '/avis?c=' + encodeURIComponent(code)).then(function (r) { return r.json(); }).then(function (j) {
      if (j.fait) return dire(t('fait')); if (!j.site) return dire(t('perime'), true);
      var f = el('form', 'av-form'), g = el('fieldset'), choix = el('div', 'av-choix'), mot = el('span', 'av-mot', ''), note = 0, msg = el('p', 'av-alerte'); msg.setAttribute('role', 'alert');
      if (j.objet) f.append(el('p', 'av-objet', j.objet)); g.append(el('legend', '', t('note')));
      for (var k = 1; k <= 5; k++) (function (k) { var b = el('button', '', '★'); b.type = 'button'; b.setAttribute('aria-label', k + t('sur') + ', ' + t('mots')[k - 1]); b.setAttribute('aria-pressed', 'false');
        b.onclick = function () { note = k; mot.textContent = t('mots')[k - 1]; msg.textContent = ''; choix.querySelectorAll('button').forEach(function (x, n) { x.classList.toggle('plein', n < k); x.setAttribute('aria-pressed', String(n === k - 1)); }); }; choix.append(b); })(k);
      choix.append(mot); g.append(choix); f.append(g);
      var l1 = el('label', '', t('texte')), z = el('textarea'); z.rows = 4; z.maxLength = 1000; l1.append(z); var l2 = el('label', '', t('prenom')), n = el('input'); n.maxLength = 30; n.value = j.prenom || ''; n.autocomplete = 'given-name'; l2.append(n);
      var b = el('button', moi.bouton || 'btn', t('envoyer')); b.type = 'submit'; f.append(l1, l2, el('p', 'av-pied', t('accord') + (j.contexte ? ' ' + t('contexte') + j.contexte + '.' : '')), msg, b); ou.append(f);
      f.addEventListener('submit', function (e) {
        e.preventDefault(); if (!note) { msg.textContent = t('faut'); return; } if (!n.value.trim()) { msg.textContent = t('fautNom'); n.focus(); return; }
        b.disabled = true; fetch(S + '/avis', { method: 'POST', body: JSON.stringify({ c: code, note: note, texte: z.value, prenom: n.value, langue: document.documentElement.lang }) }).then(function (r) { if (!r.ok) throw new Error(r.status); dire(t('merci')); }).catch(function () { b.disabled = false; msg.textContent = t('rate'); });
      });
    }).catch(function () { dire(t('panne')); });
  }
  var page = $('#avis-page'), bloc = $('#avis-accueil'), code = new URLSearchParams(location.search).get('c');
  if (page && code) { document.title = t('votre') + ' · ' + document.title; return saisir(page.querySelector('.av-lieu') || page, code); }
  if (!page && !bloc) return;
  fetch(S + '/avis?site=' + moi.site).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
    var l = j.avis, ou = page ? page.querySelector('.av-liste') : bloc.querySelector('.av-liste');
    if (!l.length) { if (page) ou.append(el('p', '', t('aucun'))); return; }
    ou.append(resume(l)); (page ? l : l.slice(0, 3)).forEach(function (a) { ou.append(un(a)); });
    if (bloc && !page) { var p = el('p'), a = el('a', '', t('tous')); a.href = 'avis.html'; p.append(a); ou.append(p); bloc.hidden = false; }
  }).catch(function () { if (page) page.querySelector('.av-liste').append(el('p', '', t('panne'))); });
})();

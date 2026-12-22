/* Lakou Éditions — panier, devis et formulaires.
   Paiement (paiement_branche: true) : en France métropolitaine, le bouton Payer ouvre le lien Stripe
   du livre, ou le lien commun si le panier mêle plusieurs livres ; en outre-mer et à l'étranger,
   le lien de la zone (port fixe, quantités plafonnées).
   Envoi des projets (envoi_branche: false) : rien ne quitte le navigateur, message d'aperçu. */
(function () {
  "use strict";
  var L = window.LAKOU || {};
  var T = L.t || {};
  var CLE = "lakou-panier";

  function argent(n) {
    return new Intl.NumberFormat(L.locale || "fr-FR", { style: "currency", currency: "EUR" }).format(n);
  }
  function lire() {
    try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; }
  }
  function ecrire(p) {
    try { localStorage.setItem(CLE, JSON.stringify(p)); } catch (e) { /* navigation privée */ }
  }
  function produit(id) {
    return (L.produits || []).filter(function (p) { return p.id === id; })[0];
  }
  function nombre(p) {
    var n = 0;
    Object.keys(p).forEach(function (k) { if (produit(k)) n += p[k]; });
    return n;
  }
  function el(tag, cls, txt) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (txt != null) x.textContent = txt;
    return x;
  }

  /* ---------- pastille du panier ---------- */
  function majPastille() {
    var b = document.getElementById("nb-panier");
    if (!b) return;
    var n = nombre(lire());
    b.textContent = n;
    b.hidden = n === 0;
  }

  /* ---------- boutons « Ajouter au panier » ---------- */
  var annonceMinuteur;
  function annoncer(texte) {
    var a = document.querySelector(".annonce");
    if (!a) { a = el("div", "annonce"); a.setAttribute("role", "status"); document.body.appendChild(a); }
    a.textContent = texte + " ";
    var lien = document.querySelector(".panier");
    if (lien && !document.getElementById("panier")) {
      var l = el("a", null, (lien.getAttribute("aria-label") || "") + " →");
      l.href = lien.getAttribute("href");
      a.appendChild(l);
    }
    a.hidden = false;
    clearTimeout(annonceMinuteur);
    annonceMinuteur = setTimeout(function () { a.hidden = true; }, 3200);
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-ajouter]");
    if (!b) return;
    var id = b.getAttribute("data-ajouter");
    var p = lire();
    p[id] = (p[id] || 0) + 1;
    ecrire(p);
    majPastille();
    rendrePanier();
    b.classList.add("ajoute");
    setTimeout(function () { b.classList.remove("ajoute"); }, 900);
    var pr = produit(id);
    annoncer((pr ? pr.titre + " · " : "") + (T.ajoute || ""));
  });

  /* ---------- page Boutique : le panier ---------- */
  /* Zone de livraison choisie : france, outremer ou etranger (gardée dans le navigateur). */
  var CLE_ZONE = "lakou-zone";
  function zoneChoisie() {
    var z;
    try { z = localStorage.getItem(CLE_ZONE); } catch (e) { z = null; }
    return (L.zones && L.zones[z]) ? z : "france";
  }
  function fraisPort(sousTotal) {
    if (!sousTotal) return 0;
    var z = zoneChoisie();
    if (z !== "france") return L.zones[z].port;
    return sousTotal < L.port.seuil ? L.port.moins : L.port.plus;
  }
  function depasse() {
    /* Hors de France métropolitaine, le port est fixe : un plafond par titre. */
    var z = zoneChoisie(), max = z !== "france" ? L.zones[z].max_par_titre : null, p = lire();
    if (!max) return 0;
    return Object.keys(p).some(function (k) { return produit(k) && p[k] > max; }) ? max : 0;
  }
  var choixZone = document.getElementById("zone");
  if (choixZone) {
    choixZone.value = zoneChoisie();
    choixZone.addEventListener("change", function () {
      try { localStorage.setItem(CLE_ZONE, choixZone.value); } catch (e) { /* navigation privée */ }
      rendrePanier();
    });
  }
  function rendrePanier() {
    var zone = document.getElementById("panier");
    if (!zone) return;
    var p = lire();
    zone.innerHTML = "";
    var ids = Object.keys(p).filter(function (k) { return produit(k) && p[k] > 0; });
    if (!ids.length) { zone.appendChild(el("p", "vide", T.vide)); return; }
    var sous = 0;
    ids.forEach(function (id) {
      var pr = produit(id), q = p[id], ligne = el("div", "ligne");
      var img = el("img"); img.src = pr.image; img.alt = "";
      var t = el("div", "titre", pr.titre);
      t.appendChild(el("small", null, pr.detail + " · " + argent(pr.prix)));
      var qte = el("div", "qte");
      var moins = el("button", null, "−"); moins.type = "button"; moins.setAttribute("aria-label", T.quantite + " −1");
      var plus = el("button", null, "+"); plus.type = "button"; plus.setAttribute("aria-label", T.quantite + " +1");
      moins.onclick = function () { changer(id, -1); };
      plus.onclick = function () { changer(id, 1); };
      qte.appendChild(moins); qte.appendChild(el("span", null, q)); qte.appendChild(plus);
      var ret = el("button", "retirer", T.retirer); ret.type = "button";
      ret.onclick = function () { changer(id, -q); };
      var bas = el("div"); bas.appendChild(qte); bas.appendChild(ret);
      t.appendChild(bas);
      ligne.appendChild(img); ligne.appendChild(t);
      ligne.appendChild(el("div", "montant", argent(pr.prix * q)));
      zone.appendChild(ligne);
      sous += pr.prix * q;
    });
    var port = fraisPort(sous);
    var tot = el("div", "totaux");
    var zc = zoneChoisie(), libellePort = zc === "france" ? T.port : T["port_" + zc];
    [[T.sous_total, sous, ""], [libellePort, port, ""], [T.total, sous + port, "total"]].forEach(function (r) {
      var d = el("div", r[2]); d.appendChild(el("span", null, r[0])); d.appendChild(el("span", null, argent(r[1])));
      tot.appendChild(d);
    });
    zone.appendChild(tot);
    var max = depasse();
    if (max) zone.appendChild(el("p", "message erreur", T.trop.replace("{n}", max)));
  }
  function changer(id, delta) {
    var p = lire();
    p[id] = Math.max(0, (p[id] || 0) + delta);
    if (!p[id]) delete p[id];
    ecrire(p);
    majPastille();
    rendrePanier();
  }

  function message(form, texte, erreur) {
    var m = form.querySelector(".message");
    m.textContent = texte;
    m.className = "message" + (erreur ? " erreur" : "");
    m.hidden = false;
  }

  var commande = document.getElementById("commande");
  if (commande) {
    commande.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!nombre(lire())) { message(commande, T.vide, true); return; }
      if (!commande.checkValidity()) { commande.reportValidity(); return; }
      if (!L.paiement_branche) { message(commande, T.apercu_paiement); return; }
      /* Paiement Stripe : un lien par livre, un lien commun si le panier en mêle plusieurs.
         Stripe demande l'adresse et fait confirmer les quantités sur sa page. */
      var max = depasse();
      if (max) { message(commande, T.trop.replace("{n}", max), true); return; }
      var z = zoneChoisie(), lien;
      if (z !== "france") {
        lien = L.zones[z].lien; /* un lien par zone, les deux livres, quantités plafonnées */
      } else {
        var ids = Object.keys(lire()).filter(function (k) { return produit(k) && lire()[k] > 0; });
        lien = ids.length === 1 ? produit(ids[0]).lien : L.lien_panier;
      }
      if (!lien) { message(commande, T.apercu_paiement); return; }
      message(commande, T.redirection);
      window.location.href = lien;
    });
  }

  var retr = document.getElementById("retractation");
  if (retr) {
    retr.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var m = retr.querySelector(".message");
      if (!retr.checkValidity()) { retr.reportValidity(); return; }
      var f = retr.elements, v = function (n) { return (f[n].value || "").trim(); };
      var corps = [
        "Je vous notifie par la présente ma rétractation du contrat portant sur la vente du bien ci-dessous :",
        "", "Livre(s) : " + v("livres"),
        "Commandé le : " + (v("commande") || "-") + " / reçu le : " + (v("recu") || "-"),
        "Numéro de reçu : " + (v("numero") || "-"),
        "Nom du consommateur : " + v("nom"),
        "Adresse du consommateur : " + v("adresse"),
        "E-mail : " + v("email"),
        "Date : " + new Date().toLocaleDateString("fr-FR")
      ].join("\n");
      window.location.href = "mailto:" + retr.getAttribute("data-mail") +
        "?subject=" + encodeURIComponent("Rétractation – " + v("nom")) +
        "&body=" + encodeURIComponent(corps);
      m.hidden = false;
      m.textContent = "Votre messagerie s'ouvre avec le message prêt : envoyez-le. Si rien ne s'ouvre, écrivez directement à " +
        retr.getAttribute("data-mail") + ".";
    });
  }

  majPastille();
  rendrePanier();
  window.addEventListener("storage", function () { majPastille(); rendrePanier(); });
})();

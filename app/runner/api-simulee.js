/*
 * API simulée de devSchool : une fausse API REST, en mémoire, sans internet.
 *
 * Utilisée par : les exemples interactifs, l'aperçu des exercices, les projets,
 * le serveur local (scripts/serveur.mjs) et le projet tp/vue.
 *
 * Script classique (pas de import/export) : il ajoute deux fonctions globales.
 *   creerApiSimulee()              → { traiter(methode, url, corps, entetes) }
 *   installerApiSimulee(cible, o)  → remplace cible.fetch pour les adresses /api/…
 *
 * Adresses :
 *   GET    /api/produits                    tableau de tous les produits
 *   GET    /api/produits?page=1&limite=5    { donnees, total, page, pages }
 *          options : q (recherche), categorie, tri (nom | prix | -prix)
 *   GET    /api/produits/3                  un produit (404 s'il n'existe pas)
 *   POST   /api/produits                    crée (201), 422 si le nom ou le prix manque
 *   PUT / PATCH / DELETE /api/produits/3    remplace / modifie / supprime (204)
 *   GET    /api/utilisateurs, /api/taches, /api/articles, /api/commentaires
 *   POST   /api/connexion                   { email, motDePasse } → { jeton, utilisateur }
 *   GET    /api/profil                      demande l'en-tête Authorization: Bearer <jeton>
 *   GET    /api/erreur/500                  répond avec ce statut
 *   GET    /api/lent?ms=2000                répond après 2 secondes
 *   GET    /api/instable                    échoue 2 fois (503), puis réussit
 */
(function (racine) {
  'use strict';

  var JETON = 'jeton-devschool-123';

  function donneesDeDepart() {
    var noms = [
      ['Attiéké 1 kg', 1000, 'épicerie'], ['Riz parfumé 5 kg', 4500, 'épicerie'], ['Huile 1 L', 1500, 'épicerie'],
      ['Café moulu', 2500, 'épicerie'], ['Chocolat noir', 1200, 'épicerie'], ['Jus de bissap', 800, 'boissons'],
      ['Jus de gingembre', 800, 'boissons'], ['Eau minérale', 500, 'boissons'], ['Thé vert', 1800, 'boissons'],
      ['Lait en poudre', 3200, 'épicerie'], ['Clavier sans fil', 15000, 'informatique'], ['Souris', 7500, 'informatique'],
      ['Casque audio', 22000, 'informatique'], ['Clé USB 64 Go', 6000, 'informatique'], ['Câble HDMI', 4000, 'informatique'],
      ['Webcam HD', 18000, 'informatique'], ['Cahier 200 pages', 700, 'papeterie'], ['Stylo bleu', 200, 'papeterie'],
      ['Sac à dos', 12000, 'papeterie'], ['Calculatrice', 5500, 'papeterie'], ['Pagne wax', 9000, 'mode'],
      ['Sandales', 6500, 'mode'], ['Chemise', 11000, 'mode'], ['Casquette', 3500, 'mode']
    ];
    return {
      produits: noms.map(function (n, i) {
        return { id: i + 1, nom: n[0], prix: n[1], categorie: n[2], stock: (i * 7) % 23 };
      }),
      utilisateurs: [
        { id: 1, nom: 'Awa Koné', email: 'awa@exemple.ci', ville: 'Abidjan' },
        { id: 2, nom: 'Yao Kouassi', email: 'yao@exemple.ci', ville: 'Bouaké' },
        { id: 3, nom: 'Fatou Diallo', email: 'fatou@exemple.ci', ville: 'Dakar' },
        { id: 4, nom: 'Koffi Mensah', email: 'koffi@exemple.ci', ville: 'Lomé' }
      ],
      taches: [
        { id: 1, titre: 'Apprendre les variables', faite: true },
        { id: 2, titre: 'Comprendre les fonctions', faite: false },
        { id: 3, titre: 'Appeler une API', faite: false }
      ],
      articles: [
        { id: 1, titre: 'Débuter en JavaScript', auteurId: 1, contenu: 'Commence par les variables.' },
        { id: 2, titre: 'Comprendre async / await', auteurId: 2, contenu: 'Une promesse est une valeur future.' },
        { id: 3, titre: 'Vue 3 en douceur', auteurId: 1, contenu: 'Un ref, un template, et c\'est parti.' }
      ],
      commentaires: [
        { id: 1, articleId: 1, auteur: 'Yao', texte: 'Très clair, merci.' },
        { id: 2, articleId: 1, auteur: 'Fatou', texte: 'La partie sur const m\'a aidée.' },
        { id: 3, articleId: 2, auteur: 'Koffi', texte: 'Enfin compris await.' }
      ]
    };
  }

  function sansAccent(s) {
    return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function creerApiSimulee() {
    var base = donneesDeDepart();
    var essaisInstables = 0;

    function rep(statut, corps, latence) {
      return { statut: statut, corps: corps === undefined ? null : corps, latence: latence };
    }

    function valider(ressource, corps, partiel) {
      if (ressource !== 'produits') return null;
      var erreurs = {};
      if (!partiel || 'nom' in corps) if (!corps.nom || !String(corps.nom).trim()) erreurs.nom = 'Le nom est obligatoire.';
      if (!partiel || 'prix' in corps) if (typeof corps.prix !== 'number' || !(corps.prix > 0)) erreurs.prix = 'Le prix doit être un nombre positif.';
      return Object.keys(erreurs).length ? erreurs : null;
    }

    function lister(ressource, query) {
      var liste = base[ressource].slice();
      var q = query.get('q');
      if (q) {
        var mot = sansAccent(q.trim());
        liste = liste.filter(function (x) { return sansAccent(x.nom || x.titre || x.texte).indexOf(mot) >= 0; });
      }
      ['categorie', 'articleId', 'auteurId', 'ville'].forEach(function (champ) {
        var v = query.get(champ);
        if (v) liste = liste.filter(function (x) { return String(x[champ]) === v; });
      });
      var tri = query.get('tri');
      if (tri) {
        var sens = tri[0] === '-' ? -1 : 1;
        var cle = tri.replace(/^-/, '');
        liste.sort(function (a, b) {
          return sens * (typeof a[cle] === 'number' ? a[cle] - b[cle] : String(a[cle]).localeCompare(String(b[cle]), 'fr'));
        });
      }
      if (query.has('page') || query.has('limite')) {
        var limite = Math.max(1, Number(query.get('limite')) || 10);
        var pages = Math.max(1, Math.ceil(liste.length / limite));
        var page = Math.max(1, Number(query.get('page')) || 1);
        return { donnees: liste.slice((page - 1) * limite, page * limite), total: liste.length, page: page, pages: pages };
      }
      return liste;
    }

    function traiter(methode, adresse, corps, entetes) {
      methode = (methode || 'GET').toUpperCase();
      entetes = entetes || {};
      var url = new URL(adresse, 'http://devschool.local');
      var parties = url.pathname.replace(/\/+$/, '').split('/').slice(2); // enlève « /api »
      var ressource = parties[0];
      var id = parties[1] === undefined ? null : Number(parties[1]);

      if (ressource === 'erreur') return rep(Number(parties[1]) || 500, { message: 'Erreur demandée : ' + (Number(parties[1]) || 500) });
      if (ressource === 'lent') return rep(200, { message: 'Réponse lente' }, Number(url.searchParams.get('ms')) || 2000);
      if (ressource === 'instable') {
        essaisInstables++;
        if (essaisInstables % 3 !== 0) return rep(503, { message: 'Serveur occupé, réessaie.' });
        return rep(200, { message: 'Réussi au 3e essai' });
      }
      if (ressource === 'connexion' && methode === 'POST') {
        if (corps && corps.email === 'awa@exemple.ci' && corps.motDePasse === 'secret') {
          return rep(200, { jeton: JETON, utilisateur: base.utilisateurs[0] });
        }
        return rep(401, { message: 'Email ou mot de passe incorrect.' });
      }
      if (ressource === 'profil') {
        if (entetes.authorization === 'Bearer ' + JETON) return rep(200, base.utilisateurs[0]);
        return rep(401, { message: 'Connecte-toi d\'abord.' });
      }

      var liste = Object.prototype.hasOwnProperty.call(base, ressource) ? base[ressource] : null;
      if (!liste) return rep(404, { message: 'Adresse inconnue : ' + url.pathname });

      if (id === null) {
        if (methode === 'GET') return rep(200, lister(ressource, url.searchParams));
        if (methode === 'POST') {
          var erreurs = valider(ressource, corps || {}, false);
          if (erreurs) return rep(422, { message: 'Données invalides', erreurs: erreurs });
          var nouvelId = liste.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1;
          var nouveau = Object.assign({}, corps, { id: nouvelId });
          liste.push(nouveau);
          return rep(201, nouveau);
        }
        return rep(405, { message: 'Méthode ' + methode + ' refusée ici.' });
      }

      var index = liste.findIndex(function (x) { return x.id === id; });
      if (index < 0) return rep(404, { message: 'Élément ' + parties[1] + ' introuvable.' });
      if (methode === 'GET') return rep(200, liste[index]);
      if (methode === 'DELETE') { liste.splice(index, 1); return rep(204, null); }
      if (methode === 'PUT' || methode === 'PATCH') {
        var pb = valider(ressource, corps || {}, methode === 'PATCH');
        if (pb) return rep(422, { message: 'Données invalides', erreurs: pb });
        liste[index] = Object.assign(methode === 'PATCH' ? {} : { id: id }, methode === 'PATCH' ? liste[index] : null, corps, { id: id });
        return rep(200, liste[index]);
      }
      return rep(405, { message: 'Méthode ' + methode + ' refusée ici.' });
    }

    return { traiter: traiter };
  }

  function normaliserEntetes(h) {
    var r = {};
    new Headers(h || {}).forEach(function (v, k) { r[k.toLowerCase()] = v; });
    return r;
  }

  function installerApiSimulee(cible, options) {
    options = options || {};
    var api = creerApiSimulee();
    var latence = options.latence === undefined ? 300 : options.latence;
    var original = cible.fetch ? cible.fetch.bind(cible) : null;
    var appels = [];

    cible.fetch = function (entree, init) {
      init = init || {};
      var adresse = typeof entree === 'string' ? entree : (entree && (entree.url || entree.href)) || String(entree);
      var chemin = adresse.replace(/^https?:\/\/[^/]+/, '');
      if (chemin.indexOf('/api/') !== 0) {
        if (original) return original(entree, init);
        return Promise.reject(new TypeError('Failed to fetch'));
      }
      var methode = (init.method || 'GET').toUpperCase();
      var corps;
      if (typeof init.body === 'string') { try { corps = JSON.parse(init.body); } catch (e) { corps = undefined; } }
      appels.push({ url: adresse, method: methode, json: corps, headers: normaliserEntetes(init.headers) });

      return new Promise(function (resolve, reject) {
        var signal = init.signal;
        function erreurAbandon() {
          return signal.reason || new DOMException('La requête a été annulée.', 'AbortError');
        }
        if (signal && signal.aborted) return reject(erreurAbandon());
        var r = api.traiter(methode, chemin, corps, normaliserEntetes(init.headers));
        var minuteur = setTimeout(function () {
          if (signal) signal.removeEventListener('abort', annuler);
          var vide = r.statut === 204;
          resolve(new Response(vide ? null : JSON.stringify(r.corps), {
            status: r.statut,
            headers: vide ? {} : { 'Content-Type': 'application/json' }
          }));
        }, r.latence === undefined ? latence : r.latence);
        function annuler() { clearTimeout(minuteur); reject(erreurAbandon()); }
        if (signal) signal.addEventListener('abort', annuler, { once: true });
      });
    };
    return appels;
  }

  racine.creerApiSimulee = creerApiSimulee;
  racine.installerApiSimulee = installerApiSimulee;
})(globalThis);

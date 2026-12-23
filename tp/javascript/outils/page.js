/*
 * Chargé en premier dans chaque projet. Tu n'as pas besoin d'y toucher.
 *
 * - localStorage est rangé dans un coin réservé au projet : tu ne peux pas effacer
 *   ta progression devSchool par erreur, même avec localStorage.clear().
 * - fetch('/api/…') répond avec l'API simulée : tout marche sans internet.
 * - Les erreurs sont envoyées à l'atelier, qui les affiche.
 */
(function () {
  'use strict';
  var parties = location.pathname.split('/');
  var projet = parties[parties.length - 2];
  var version = parties[parties.length - 3];
  var enTest = new URLSearchParams(location.search).has('test');
  var vrai = null;
  try { vrai = window.localStorage; } catch (e) { /* stockage bloqué */ }

  // En test : une boîte en mémoire, gardée par l'atelier pour simuler un rechargement.
  var memoire = (enTest && parent !== window && parent.__stockageTests) || new Map();
  var prefixe = 'devschool:projet:' + version + ':' + projet + ':';
  function cles() {
    if (enTest || !vrai) return Array.from(memoire.keys());
    return Object.keys(vrai).filter(function (k) { return k.indexOf(prefixe) === 0; }).map(function (k) { return k.slice(prefixe.length); });
  }
  var stockage = {
    getItem: function (k) {
      if (enTest || !vrai) return memoire.has(String(k)) ? memoire.get(String(k)) : null;
      return vrai.getItem(prefixe + k);
    },
    setItem: function (k, v) {
      if (enTest || !vrai) memoire.set(String(k), String(v));
      else vrai.setItem(prefixe + k, String(v));
    },
    removeItem: function (k) {
      if (enTest || !vrai) memoire.delete(String(k));
      else vrai.removeItem(prefixe + k);
    },
    clear: function () { cles().forEach(stockage.removeItem); },
    key: function (i) { return cles()[i] || null; },
    get length() { return cles().length; }
  };
  Object.defineProperty(window, 'localStorage', { value: stockage, configurable: true });

  window.__erreurs = [];
  window.addEventListener('error', function (e) { window.__erreurs.push((e.error && e.error.message) || e.message); });
  window.addEventListener('unhandledrejection', function (e) { window.__erreurs.push(String((e.reason && e.reason.message) || e.reason)); });

  if (window.installerApiSimulee) {
    window.__appels = installerApiSimulee(window, { latence: enTest ? 15 : 350 });
    var fetchApi = window.fetch;
    window.fetch = function (url, options) {
      // __panne = true : simule un serveur en panne (utilisé par les tests).
      if (window.__panne) return Promise.resolve(new Response('{"message":"Panne"}', { status: 500, headers: { 'Content-Type': 'application/json' } }));
      return fetchApi(url, options);
    };
  }
})();

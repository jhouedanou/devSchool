/*
 * Affichage lisible des valeurs pour les exemples interactifs.
 * Script classique : ajoute formaterValeur(v) et capturerConsole(envoyer).
 */
(function (racine) {
  'use strict';

  function formater(v, profondeur, vus) {
    profondeur = profondeur || 0;
    vus = vus || [];
    if (typeof v === 'string') return profondeur ? "'" + v.replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'" : v;
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (Object.is(v, -0)) return '-0';
    if (typeof v === 'bigint') return v + 'n';
    if (typeof v === 'function') return /^class\s/.test(Function.prototype.toString.call(v)) ? 'class ' + v.name : 'ƒ ' + (v.name || 'anonyme') + '()';
    if (typeof v !== 'object') return String(v);
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toISOString();
    if (v instanceof RegExp) return String(v);
    if (v instanceof Promise) return 'Promise { … }';
    if (typeof Element !== 'undefined' && v instanceof Element) return v.outerHTML.length > 160 ? v.outerHTML.slice(0, 157) + '…' : v.outerHTML;
    if (vus.indexOf(v) >= 0) return '[Circulaire]';
    if (profondeur > 4) return Array.isArray(v) ? '[…]' : '{…}';
    vus = vus.concat([v]);
    var sous = function (x) { return formater(x, profondeur + 1, vus); };

    if (Array.isArray(v)) {
      if (!v.length) return '[]';
      var elements = v.slice(0, 100).map(sous);
      if (v.length > 100) elements.push('… ' + (v.length - 100) + ' de plus');
      return assembler('[', elements, ']', profondeur);
    }
    if (v instanceof Map) return 'Map(' + v.size + ') ' + assembler('{', Array.from(v).slice(0, 50).map(function (e) { return sous(e[0]) + ' => ' + sous(e[1]); }), '}', profondeur);
    if (v instanceof Set) return 'Set(' + v.size + ') ' + assembler('{', Array.from(v).slice(0, 50).map(sous), '}', profondeur);
    if (typeof Response !== 'undefined' && v instanceof Response) return 'Response { ok: ' + v.ok + ', status: ' + v.status + ' }';

    var cles = Object.keys(v);
    var nom = v.constructor && v.constructor !== Object && v.constructor.name ? v.constructor.name + ' ' : '';
    if (!cles.length) return nom + '{}';
    return nom + assembler('{', cles.slice(0, 50).map(function (k) {
      return (/^[A-Za-zÀ-ÿ_$][\wÀ-ÿ$]*$/.test(k) ? k : "'" + k + "'") + ': ' + sous(v[k]);
    }), '}', profondeur);
  }

  function assembler(debut, morceaux, fin, profondeur) {
    var espace = debut === '{' ? ' ' : '';
    var ligne = debut + espace + morceaux.join(', ') + espace + fin;
    if (ligne.length <= 72 && ligne.indexOf('\n') < 0) return ligne;
    var marge = new Array(profondeur + 2).join('  ');
    return debut + '\n' + morceaux.map(function (m) { return marge + m; }).join(',\n') + '\n' + marge.slice(2) + fin;
  }

  function capturerConsole(envoyer) {
    var minuteurs = {};
    var compteurs = {};
    var niveauGroupe = 0;
    function emettre(niveau, args) {
      var retrait = new Array(niveauGroupe + 1).join('  ');
      envoyer(niveau, retrait + Array.prototype.map.call(args, function (a) { return formater(a); }).join(' ').replace(/\n/g, '\n' + retrait));
    }
    ['log', 'info', 'debug', 'warn', 'error'].forEach(function (n) {
      var original = console[n].bind(console);
      console[n] = function () { emettre(n === 'debug' ? 'log' : n, arguments); original.apply(null, arguments); };
    });
    console.table = function (t) {
      if (!t || typeof t !== 'object') return console.log(t);
      var cles = Array.isArray(t) ? t.map(function (_, i) { return i; }) : Object.keys(t);
      var colonnes = [];
      cles.forEach(function (k) {
        var l = t[k];
        if (l && typeof l === 'object') Object.keys(l).forEach(function (c) { if (colonnes.indexOf(c) < 0) colonnes.push(c); });
      });
      if (!colonnes.length) colonnes = ['valeur'];
      var lignes = [['#'].concat(colonnes)].concat(cles.map(function (k) {
        var l = t[k];
        return [String(k)].concat(colonnes.map(function (c) { return l && typeof l === 'object' ? (c in l ? formater(l[c]) : '') : formater(l); }));
      }));
      var tailles = lignes[0].map(function (_, i) { return Math.max.apply(null, lignes.map(function (l) { return l[i].length; })); });
      emettre('log', [lignes.map(function (l) { return l.map(function (c, i) { return c.padEnd(tailles[i]); }).join(' │ '); }).join('\n')]);
    };
    console.group = console.groupCollapsed = function () { if (arguments.length) emettre('log', arguments); niveauGroupe++; };
    console.groupEnd = function () { niveauGroupe = Math.max(0, niveauGroupe - 1); };
    console.time = function (n) { minuteurs[n || 'default'] = performance.now(); };
    console.timeEnd = function (n) {
      n = n || 'default';
      if (minuteurs[n] !== undefined) emettre('log', [n + ' : ' + (performance.now() - minuteurs[n]).toFixed(2) + ' ms']);
      delete minuteurs[n];
    };
    console.count = function (n) { n = n || 'default'; compteurs[n] = (compteurs[n] || 0) + 1; emettre('log', [n + ' : ' + compteurs[n]]); };
  }

  racine.formaterValeur = formater;
  racine.capturerConsole = capturerConsole;
})(globalThis);

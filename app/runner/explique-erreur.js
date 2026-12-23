/*
 * Traduit les erreurs JavaScript courantes en français facile.
 * Script classique : ajoute la fonction globale expliquerErreur(message) → texte ou ''.
 */
(function (racine) {
  'use strict';

  var REGLES = [
    [/^(?:ReferenceError: )?(\S+) is not defined/, function (m) { return '« ' + m[1] + ' » n\'existe pas ici. Vérifie l\'orthographe, les majuscules, et que la variable est déclarée (const ou let).'; }],
    [/Cannot access '(.+?)' before initialization/, function (m) { return 'Tu utilises « ' + m[1] + ' » avant sa déclaration. Déplace la ligne const/let plus haut.'; }],
    [/Assignment to constant variable/, function () { return 'Tu changes une variable déclarée avec const. Utilise let si sa valeur doit changer.'; }],
    [/"(.+?)" is read-only/, function (m) { return '« ' + m[1] + ' » est déclarée avec const : on ne peut pas la changer. Utilise let.'; }],
    [/Cannot read properties of (undefined|null) \(reading '(.+?)'\)/, function (m) { return 'Tu lis « .' + m[2] + ' » sur une valeur qui vaut ' + m[1] + '. Vérifie ce qu\'il y a juste avant le point (ou utilise ?.).'; }],
    [/Cannot set properties of (undefined|null) \(setting '(.+?)'\)/, function (m) { return 'Tu écris « .' + m[2] + ' » sur une valeur qui vaut ' + m[1] + '. L\'objet n\'existe pas encore.'; }],
    [/(\S+) is not a function/, function (m) { return '« ' + m[1] + ' » n\'est pas une fonction. Vérifie le nom de la méthode et le type de la valeur.'; }],
    [/(\S+) is not iterable/, function (m) { return '« ' + m[1] + ' » ne peut pas être parcouru. Il faut un tableau, une chaîne, un Set ou une Map.'; }],
    [/Identifier '(.+?)' has already been declared/, function (m) { return 'Tu déclares « ' + m[1] + ' » deux fois. Enlève le deuxième const/let, ou change le nom.'; }],
    [/Missing initializer in const declaration/, function () { return 'Une const doit recevoir une valeur tout de suite : const x = …'; }],
    [/missing \) after argument list/, function () { return 'Il manque une parenthèse fermante « ) », une virgule ou un guillemet dans un appel de fonction.'; }],
    [/Unexpected end of (input|JSON input)/, function (m) { return m[1] === 'input' ? 'Le code s\'arrête trop tôt : il manque sûrement une accolade « } » ou une parenthèse « ) ».' : 'Le texte JSON est vide ou incomplet.'; }],
    [/Invalid or unexpected token/, function () { return 'Un caractère est mal placé. Regarde les guillemets : ouverts et fermés de la même façon ?'; }],
    [/Unexpected (?:token|identifier|string|number)/, function () { return 'La syntaxe est incorrecte à cet endroit. Il manque souvent une virgule, une parenthèse ou un guillemet juste avant.'; }],
    [/is not valid JSON|in JSON at position/, function () { return 'Ce texte n\'est pas du JSON correct. En JSON, les clés et les textes ont des guillemets doubles.'; }],
    [/await is only valid in async/, function () { return 'await s\'utilise dans une fonction async. Ajoute async devant la fonction.'; }],
    [/Maximum call stack size exceeded/, function () { return 'La fonction s\'appelle elle-même sans fin. Ajoute une condition d\'arrêt.'; }],
    [/Failed to fetch|NetworkError/, function () { return 'La requête n\'est pas partie : pas de connexion, mauvaise adresse, ou serveur éteint.'; }],
    [/Invalid array length/, function () { return 'La taille du tableau est négative ou trop grande.'; }],
    [/toFixed\(\) digits argument/, function () { return 'toFixed() accepte un nombre entre 0 et 100.'; }],
    [/Converting circular structure to JSON/, function () { return 'Cet objet se contient lui-même : JSON.stringify ne peut pas le convertir.'; }]
  ];

  racine.expliquerErreur = function (message) {
    var texte = String(message || '');
    for (var i = 0; i < REGLES.length; i++) {
      var m = texte.match(REGLES[i][0]);
      if (m) return REGLES[i][1](m);
    }
    return '';
  };
})(globalThis);

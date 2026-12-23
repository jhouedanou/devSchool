/*
 * Exécute les exemples JavaScript des leçons dans un Web Worker.
 * Avantage : une boucle infinie ne bloque pas la page. La page arrête le worker et prévient l'élève.
 */
importScripts('api-simulee.js', 'explique-erreur.js', 'console-demo.js');

installerApiSimulee(self, { latence: 300 });
capturerConsole((niveau, texte) => postMessage({ type: 'log', niveau, texte }));

// Un petit localStorage en mémoire : les workers n'en ont pas.
const boite = new Map();
self.localStorage = {
  getItem: (k) => (boite.has(String(k)) ? boite.get(String(k)) : null),
  setItem: (k, v) => { boite.set(String(k), String(v)); },
  removeItem: (k) => { boite.delete(String(k)); },
  clear: () => boite.clear(),
  key: (i) => [...boite.keys()][i] ?? null,
  get length() { return boite.size; },
};
self.alert = (m) => console.log('[alert] ' + m);

// Le worker dit régulièrement « je suis vivant ». Sans message, la page l'arrête.
setInterval(() => postMessage({ type: 'battement' }), 400);

function signaler(e) {
  const nom = e && e.name ? e.name : 'Erreur';
  const message = e && e.message !== undefined ? e.message : String(e);
  // Le code est placé dans une fonction : elle ajoute 2 lignes avant la première ligne de l'élève.
  const position = String((e && e.stack) || '').match(/(?:<anonymous>|Function|anonymous):(\d+):\d+/);
  const ligne = position ? Number(position[1]) - 2 : 0;
  postMessage({
    type: 'erreur',
    texte: `${nom}: ${message}${ligne > 0 ? ` (ligne ${ligne})` : ''}`,
    explication: expliquerErreur(message),
  });
}

self.addEventListener('unhandledrejection', (e) => { e.preventDefault(); signaler(e.reason); });
self.addEventListener('error', (e) => { e.preventDefault(); signaler(e.error || { name: 'Error', message: e.message }); });

self.onmessage = async ({ data }) => {
  const FonctionAsync = (async () => {}).constructor;
  try {
    const executer = new FonctionAsync('"use strict";' + data.code + '\n');
    await executer();
  } catch (e) {
    signaler(e);
  }
  postMessage({ type: 'fin' });
};

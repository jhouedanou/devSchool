/*
 * Exécute les exemples JavaScript des leçons dans un Web Worker.
 * Avantage : une boucle infinie ne bloque pas la page. La page arrête le worker et prévient l'élève.
 */
importScripts('api-simulee.js', 'explique-erreur.js', 'console-demo.js');

installerApiSimulee(self, { latence: 300 });
capturerConsole((niveau, texte) => { nbLogs++; postMessage({ type: 'log', niveau, texte }); });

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

/* Mode pas à pas : __pas(ligne, variables) est ajouté par app/pas-a-pas.js avant chaque instruction. */
const trace = [];
let nbLogs = 0;
let pasMax = 0;
function envoyerTrace(tronque) {
  postMessage({ type: 'trace', pas: trace, tronque });
  pasMax = 0;
}
self.__pas = (ligne, lecteurs) => {
  if (!pasMax) return;
  const variables = {};
  for (const nom of Object.keys(lecteurs)) {
    let valeur;
    try { valeur = lecteurs[nom](); } catch { continue; } // pas encore déclarée
    if (typeof valeur === 'function') continue;
    const texte = formaterValeur(valeur, 1);
    variables[nom] = texte.length > 220 ? texte.slice(0, 217) + '…' : texte;
  }
  trace.push({ ligne, variables, logs: nbLogs });
  if (trace.length >= pasMax) envoyerTrace(true);
};

self.onmessage = async ({ data }) => {
  pasMax = data.pasMax || 0;
  const FonctionAsync = (async () => {}).constructor;
  try {
    const executer = new FonctionAsync('"use strict";' + data.code + '\n');
    await executer();
  } catch (e) {
    signaler(e);
    nbLogs++;
    // Dernière étape : l'erreur devient visible dans la console du lecteur.
    if (pasMax && trace.length) trace.push({ ...trace.at(-1), logs: nbLogs });
  }
  if (pasMax) envoyerTrace(false);
  postMessage({ type: 'fin' });
};

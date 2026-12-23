// Petit outil de test des projets. Chaque test ouvre ton projet dans une page neuve,
// clique dedans comme un utilisateur, puis vérifie le résultat.
import '../../../app/runner/explique-erreur.js';
import '../../../app/runner/console-demo.js';

const f = (v) => (typeof v === 'string' ? `« ${v} »` : globalThis.formaterValeur(v));

function egal(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a).filter((k) => a[k] !== undefined);
  const kb = Object.keys(b).filter((k) => b[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => egal(a[k], b[k]));
}

export function expect(recu) {
  const creer = (non) => {
    const v = (ok, message) => { if (non ? ok : !ok) throw new Error(non ? `Ne devrait pas être vrai : ${message}` : message); };
    const attendu = (x) => `Attendu : ${f(x)}\nReçu : ${f(recu)}`;
    return {
      toBe: (x) => v(Object.is(recu, x), attendu(x)),
      toEqual: (x) => v(egal(recu, x), attendu(x)),
      toContain: (x) => v(typeof recu === 'string' ? recu.includes(x) : [...recu].some((y) => egal(y, x)), `${f(recu)} devrait contenir ${f(x)}`),
      toHaveLength: (n) => v(recu?.length === n, `Longueur attendue : ${n}\nLongueur reçue : ${recu?.length}`),
      toBeTruthy: () => v(!!recu, `${f(recu)} devrait être vrai`),
      toBeFalsy: () => v(!recu, `${f(recu)} devrait être faux`),
      toBeNull: () => v(recu === null, attendu(null)),
      toBeUndefined: () => v(recu === undefined, attendu(undefined)),
      toBeGreaterThan: (n) => v(recu > n, `${f(recu)} devrait être plus grand que ${n}`),
      toBeLessThan: (n) => v(recu < n, `${f(recu)} devrait être plus petit que ${n}`),
      toThrow: (x) => {
        let e = null;
        try { recu(); } catch (err) { e = err; }
        v(!!e && (x === undefined || String(e.message).includes(x)), e ? `Erreur levée : ${f(e.message)}\nAttendu : ${f(x)}` : 'La fonction devait lever une erreur');
      },
    };
  };
  return { ...creer(false), not: creer(true) };
}

export const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Réessaie fn jusqu'à ce qu'elle ne lève plus d'erreur. */
export async function attendre(fn, limite = 2000) {
  const fin = performance.now() + limite;
  for (;;) {
    try { return fn(); } catch (e) {
      if (performance.now() > fin) throw e;
      await pause(20);
    }
  }
}

async function ouvrir(url) {
  const iframe = document.createElement('iframe');
  iframe.className = 'cadre-cache';
  iframe.title = 'Test en cours';
  iframe.src = url;
  const charge = new Promise((ok) => { iframe.onload = ok; });
  document.body.appendChild(iframe);
  await Promise.race([charge, pause(5000)]);
  await pause(0);
  return iframe;
}

/** Ce que reçoit chaque test. */
function creerOutils(etat, url) {
  const doc = () => etat.iframe.contentDocument;
  const fen = () => etat.iframe.contentWindow;
  const un = (sel) => {
    const el = typeof sel === 'string' ? doc().querySelector(sel) : sel;
    if (!el) throw new Error(`Élément introuvable dans la page : « ${sel} »`);
    return el;
  };
  const evenement = (type, init) => new (fen()[/^key/.test(type) ? 'KeyboardEvent' : 'Event'])(type, { bubbles: true, cancelable: true, ...init });
  return {
    expect, pause, attendre,
    get fenetre() { return fen(); },
    un,
    tous: (sel) => [...doc().querySelectorAll(sel)],
    texte: (sel) => un(sel).textContent.replace(/\s+/g, ' ').trim(),
    textes: (sel) => [...doc().querySelectorAll(sel)].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
    visible: (sel) => { const el = un(sel); return !el.closest('[hidden]') && fen().getComputedStyle(el).display !== 'none'; },
    clic: async (sel) => { un(sel).click(); await pause(0); },
    saisir: async (sel, valeur) => {
      const el = un(sel);
      el.value = valeur;
      el.dispatchEvent(evenement('input'));
      el.dispatchEvent(evenement('change'));
      await pause(0);
    },
    envoyer: async (sel) => { un(sel).requestSubmit(); await pause(0); },
    touche: async (sel, key) => { un(sel).dispatchEvent(evenement('keydown', { key })); await pause(0); },
    /** Importe un fichier du projet : const { ajouter } = await t.importer('liste.js') */
    importer: (fichier) => fen().eval(`import(${JSON.stringify(new URL(fichier, new URL(url, location.href)).href)})`),
    /** Recharge la page du projet, en gardant son localStorage. */
    recharger: async () => { etat.iframe.remove(); etat.iframe = await ouvrir(url); },
    appels: () => fen().__appels || [],
    panne: (oui = true) => { fen().__panne = oui; },
  };
}

/** Lance tous les tests. onAvance(resultat, index) est appelée après chacun. */
export async function lancerTests({ base, tests, onAvance }) {
  const resultats = [];
  for (const [i, test] of tests.entries()) {
    window.__stockageTests = new Map();
    const url = `${base}index.html?test=${i}`;
    const etat = { iframe: await ouvrir(url) };
    let message = '';
    try {
      await Promise.race([
        (async () => test.run(creerOutils(etat, url)))(),
        pause(8000).then(() => { throw new Error('Le test ne se termine pas (8 secondes).'); }),
      ]);
    } catch (e) {
      const erreurs = etat.iframe.contentWindow?.__erreurs || [];
      message = e.message || String(e);
      const cause = erreurs[0] || message;
      if (erreurs.length) message += `\nErreur dans ton code : ${erreurs[0]}`;
      const explication = globalThis.expliquerErreur(cause);
      if (explication) message += `\n→ ${explication}`;
    }
    etat.iframe.remove();
    const r = { nom: test.nom, aide: test.aide || '', ok: !message, message };
    resultats.push(r);
    onAvance?.(r, i);
  }
  return resultats;
}

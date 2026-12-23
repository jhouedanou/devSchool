export default {
  id: '18-cache-api',
  titre: 'Un cache et une recherche sûre',
  type: 'js',
  consigne: `**1.** \`creerCache(charger, dureeMs)\` retourne \`{ lire(cle), oublier(cle) }\`.

- \`lire(cle)\` appelle \`charger(cle)\` la première fois, puis redonne le résultat gardé pendant \`dureeMs\`.
- Deux \`lire\` au même moment font **un seul** chargement : range la promesse.
- Un échec n'est **pas** gardé : l'appel suivant recharge.
- \`oublier(cle)\` efface une entrée.

**2.** \`creerRecherche(chercher, afficher)\` retourne une fonction \`lancer(mot)\`.

- \`chercher(mot, signal)\` retourne une promesse.
- Chaque \`lancer\` **annule** le précédent avec un \`AbortController\`.
- \`afficher(resultat)\` est appelée seulement pour la dernière recherche.
- Une \`AbortError\` est ignorée.`,
  depart: `export function creerCache(charger, dureeMs) {
  return {
    lire(cle) {
      return charger(cle)
    },
    oublier(cle) {},
  }
}

export function creerRecherche(chercher, afficher) {
  return async function lancer(mot) {
    afficher(await chercher(mot))
  }
}
`,
  solution: `export function creerCache(charger, dureeMs) {
  const entrees = new Map()

  return {
    lire(cle) {
      const entree = entrees.get(cle)
      if (entree && Date.now() < entree.expire) return entree.promesse

      const promesse = charger(cle)
      entrees.set(cle, { promesse, expire: Date.now() + dureeMs })
      promesse.catch(() => entrees.delete(cle))
      return promesse
    },
    oublier(cle) {
      entrees.delete(cle)
    },
  }
}

export function creerRecherche(chercher, afficher) {
  let controleur = null

  return async function lancer(mot) {
    controleur?.abort()
    controleur = new AbortController()
    const { signal } = controleur
    try {
      const resultat = await chercher(mot, signal)
      if (!signal.aborted) afficher(resultat)
    } catch (erreur) {
      if (erreur.name !== 'AbortError') throw erreur
    }
  }
}
`,
  indices: [
    'Une Map : clé → { promesse, expire }. expire = Date.now() + dureeMs.',
    'promesse.catch(() => entrees.delete(cle)) oublie un échec.',
    'Garde controleur dans la closure. À chaque lancer : abort() sur l\'ancien, puis new AbortController().',
    'Certaines fonctions ignorent le signal : vérifie aussi signal.aborted avant d\'afficher.',
  ],
  tests: [
    { nom: 'Le cache charge une seule fois', run: async (t) => { const c = t.fn(async (k) => k + '!'); const cache = t.module.creerCache(c, 1000); t.expect(await cache.lire('a')).toBe('a!'); t.expect(await cache.lire('a')).toBe('a!'); await cache.lire('b'); t.expect(c).toHaveBeenCalledTimes(2); } },
    { nom: 'Deux lectures en même temps : un seul chargement', run: async (t) => { const c = t.fn(async () => 1); const cache = t.module.creerCache(c, 1000); await Promise.all([cache.lire('a'), cache.lire('a')]); t.expect(c).toHaveBeenCalledTimes(1); } },
    { nom: 'Le cache expire', run: async (t) => { const c = t.fn(async () => 1); const cache = t.module.creerCache(c, 40); await cache.lire('a'); await t.pause(70); await cache.lire('a'); t.expect(c).toHaveBeenCalledTimes(2); } },
    {
      nom: "Un échec n'est pas gardé, et oublier() efface",
      run: async (t) => {
        let n = 0; const c = t.fn(async () => { if (++n === 1) throw new Error('panne'); return 'ok'; });
        const cache = t.module.creerCache(c, 1000);
        await cache.lire('a').catch(() => {});
        t.expect(await cache.lire('a')).toBe('ok');
        cache.oublier('a'); await cache.lire('a');
        t.expect(c).toHaveBeenCalledTimes(3);
      },
    },
    {
      nom: 'Seule la dernière recherche est affichée',
      aide: 'La recherche « r » répond après « riz ». Son résultat doit être ignoré.',
      run: async (t) => {
        const afficher = t.fn();
        const chercher = (mot) => new Promise((ok) => setTimeout(() => ok(mot), mot === 'r' ? 120 : 20));
        const lancer = t.module.creerRecherche(chercher, afficher);
        await Promise.all([lancer('r'), lancer('riz')]);
        t.expect(afficher.mock.calls).toEqual([['riz']]);
      },
    },
    {
      nom: 'La recherche précédente reçoit un signal annulé, sans erreur visible',
      run: async (t) => {
        const signaux = [];
        const chercher = (mot, signal) => new Promise((ok, ko) => { signaux.push(signal); signal.addEventListener('abort', () => ko(signal.reason)); setTimeout(() => ok(mot), 40); });
        const lancer = t.module.creerRecherche(chercher, t.fn());
        await Promise.all([lancer('a'), lancer('ab')]);
        t.expect(signaux[0].aborted).toBe(true); t.expect(signaux[1].aborted).toBe(false);
      },
    },
  ],
};

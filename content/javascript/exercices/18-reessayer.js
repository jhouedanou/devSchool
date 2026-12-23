export default {
  id: '18-reessayer',
  titre: 'Une requête qui insiste',
  type: 'js',
  consigne: `Écris \`fetchPatient(url, { essais = 3, delai = 100, signal } = {})\`.

- Si la réponse est bonne (\`ok\`), retourne le JSON.
- Si le réseau est coupé, ou si le statut est \`429\` ou \`5xx\` : attends, puis réessaie. Le nombre **total** d'essais est \`essais\`.
- La pause double à chaque fois : \`delai\`, \`delai * 2\`, \`delai * 4\`…
- Pour un autre statut (404, 422…), n'insiste pas.
- Quand c'est fini, lève une \`Error\` avec le message \`Erreur 503\` (le dernier statut), ou \`Réseau indisponible\`.
- Passe \`signal\` à \`fetch\`. Une \`AbortError\` est relancée tout de suite, sans nouvel essai.`,
  depart: `const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms))

export async function fetchPatient(url, { essais = 3, delai = 100, signal } = {}) {
  const reponse = await fetch(url)
  return reponse.json()
}
`,
  solution: `const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms))

export async function fetchPatient(url, { essais = 3, delai = 100, signal } = {}) {
  let message = ''

  for (let essai = 1; essai <= essais; essai++) {
    let reponse = null
    try {
      reponse = await fetch(url, { signal })
    } catch (erreur) {
      if (erreur.name === 'AbortError') throw erreur
    }

    if (reponse?.ok) return reponse.json()

    message = reponse ? \`Erreur \${reponse.status}\` : 'Réseau indisponible'
    const reessayable = !reponse || reponse.status === 429 || reponse.status >= 500
    if (!reessayable) break

    if (essai < essais) await attendre(delai * 2 ** (essai - 1))
  }

  throw new Error(message)
}
`,
  indices: [
    'Une boucle for (let essai = 1; essai <= essais; essai++) convient bien.',
    'Entoure fetch d\'un try / catch : le réseau coupé lève une erreur, un statut 503 non.',
    'break sort de la boucle pour un 404. Après la boucle : throw new Error(message).',
    'delai * 2 ** (essai - 1) donne 100, 200, 400…',
  ],
  tests: [
    { nom: 'Réussit du premier coup', run: async (t) => { const a = t.mockFetch({ '/x': { ok: 1 } }); t.expect(await t.module.fetchPatient('/x')).toEqual({ ok: 1 }); t.expect(a).toHaveLength(1); } },
    {
      nom: 'Réussit au troisième essai',
      run: async (t) => {
        let n = 0; const a = t.mockFetch(() => (++n < 3 ? t.reponse({}, 503) : { ok: true }));
        t.expect(await t.module.fetchPatient('/x', { delai: 5 })).toEqual({ ok: true }); t.expect(a).toHaveLength(3);
      },
    },
    {
      nom: 'Abandonne après le nombre d\'essais prévu',
      run: async (t) => {
        const a = t.mockFetch(() => t.reponse({}, 503)); let m = '';
        try { await t.module.fetchPatient('/x', { essais: 2, delai: 5 }); } catch (e) { m = e.message; }
        t.expect(m).toBe('Erreur 503'); t.expect(a).toHaveLength(2);
      },
    },
    {
      nom: "N'insiste pas pour un 404",
      run: async (t) => {
        const a = t.mockFetch(() => t.reponse({}, 404)); let m = '';
        try { await t.module.fetchPatient('/x', { delai: 5 }); } catch (e) { m = e.message; }
        t.expect(m).toBe('Erreur 404'); t.expect(a).toHaveLength(1);
      },
    },
    {
      nom: 'Réessaie si le réseau est coupé',
      run: async (t) => {
        const a = t.mockFetch(() => { throw new TypeError('Failed to fetch'); }); let m = '';
        try { await t.module.fetchPatient('/x', { delai: 5 }); } catch (e) { m = e.message; }
        t.expect(m).toBe('Réseau indisponible'); t.expect(a).toHaveLength(3);
      },
    },
    {
      nom: 'La pause double entre les essais',
      aide: 'Avec delai = 60 : 60 ms puis 120 ms, soit au moins 180 ms.',
      run: async (t) => {
        t.mockFetch(() => t.reponse({}, 500)); const d = performance.now();
        try { await t.module.fetchPatient('/x', { delai: 60 }); } catch { /* attendu */ }
        const duree = performance.now() - d;
        t.expect(duree).toBeGreaterThanOrEqual(170); t.expect(duree).toBeLessThan(400);
      },
    },
    {
      nom: 'Une annulation arrête tout',
      run: async (t) => {
        const c = new AbortController();
        const a = t.mockFetch((url, init) => { t.expect(init.signal).toBe(c.signal); throw new DOMException('annulé', 'AbortError'); }); let nom = '';
        try { await t.module.fetchPatient('/x', { delai: 5, signal: c.signal }); } catch (e) { nom = e.name; }
        t.expect(nom).toBe('AbortError'); t.expect(a).toHaveLength(1);
      },
    },
  ],
};

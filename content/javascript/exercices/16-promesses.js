export default {
  id: '16-promesses',
  titre: 'Attendre correctement',
  type: 'js',
  consigne: `1. \`attendre(ms)\` : retourne une promesse tenue après \`ms\` millisecondes.
2. \`chargerTout(ids, charger)\` : \`charger(id)\` retourne une promesse. Lance **tous** les chargements en même temps, et retourne le tableau des résultats dans l'ordre.
3. \`chargerAvecSecours(charger, secours)\` : retourne le résultat de \`charger()\`. Si ça échoue, retourne \`secours\`.
4. \`avecDelai(promesse, ms)\` : retourne le résultat de la promesse. Si elle dépasse \`ms\`, lève \`Error('Trop long')\`. Pense à \`Promise.race\`.`,
  depart: `export function attendre(ms) {
}

export async function chargerTout(ids, charger) {
  const resultats = []
  for (const id of ids) {
    resultats.push(await charger(id)) // un par un : trop lent
  }
  return resultats
}

export async function chargerAvecSecours(charger, secours) {
  return charger()
}

export async function avecDelai(promesse, ms) {
  return promesse
}
`,
  solution: `export function attendre(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function chargerTout(ids, charger) {
  return Promise.all(ids.map((id) => charger(id)))
}

export async function chargerAvecSecours(charger, secours) {
  try {
    return await charger()
  } catch {
    return secours
  }
}

export async function avecDelai(promesse, ms) {
  let minuteur
  const limite = new Promise((_, reject) => {
    minuteur = setTimeout(() => reject(new Error('Trop long')), ms)
  })
  try {
    return await Promise.race([promesse, limite])
  } finally {
    clearTimeout(minuteur)
  }
}
`,
  indices: [
    'new Promise((resolve) => setTimeout(resolve, ms))',
    'ids.map(…) donne un tableau de promesses. Promise.all les attend toutes.',
    'Dans le try, écris return await charger(). Sans await, le catch ne voit pas l\'erreur.',
    'Crée une deuxième promesse qui se rejette après ms, puis mets les deux dans Promise.race.',
  ],
  tests: [
    { nom: 'attendre', run: async (t) => { const d = performance.now(); await t.module.attendre(60); t.expect(performance.now() - d).toBeGreaterThanOrEqual(55); } },
    {
      nom: 'chargerTout lance tout en même temps, dans le bon ordre',
      aide: 'Quatre chargements de 80 ms doivent durer environ 80 ms, pas 320.',
      run: async (t) => {
        const charger = (id) => new Promise((ok) => setTimeout(() => ok('r' + id), id === 1 ? 100 : 80));
        const d = performance.now();
        t.expect(await t.module.chargerTout([1, 2, 3, 4], charger)).toEqual(['r1', 'r2', 'r3', 'r4']);
        t.expect(performance.now() - d).toBeLessThan(250);
      },
    },
    { nom: 'chargerAvecSecours : réussite', run: async (t) => { t.expect(await t.module.chargerAvecSecours(async () => 'ok', 'secours')).toBe('ok'); } },
    { nom: 'chargerAvecSecours : échec', aide: 'return await dans le try.', run: async (t) => { t.expect(await t.module.chargerAvecSecours(async () => { throw new Error('x'); }, 'secours')).toBe('secours'); } },
    { nom: 'avecDelai : assez rapide', run: async (t) => { t.expect(await t.module.avecDelai(Promise.resolve('vite'), 100)).toBe('vite'); } },
    {
      nom: 'avecDelai : trop lent',
      run: async (t) => {
        let message = '';
        try { await t.module.avecDelai(new Promise((ok) => setTimeout(ok, 500)), 50); } catch (e) { message = e.message; }
        t.expect(message).toBe('Trop long');
      },
    },
  ],
};

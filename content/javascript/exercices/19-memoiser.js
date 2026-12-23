export default {
  id: '19-memoiser',
  titre: 'Accélérer un rapport',
  type: 'js',
  consigne: `Le code de départ de \`construireRapport\` donne le **bon résultat**, mais il est beaucoup trop lent. Les tests l'essaient avec 30 000 commandes.

**1.** \`construireRapport(commandes, clients, idsBloques)\` : garde le même résultat, mais remplace les recherches répétées par une \`Map\` et un \`Set\`.

**2.** \`memoiser(fn, max = 100)\` : garde les résultats de \`fn\` (un seul paramètre). Quand il y a plus de \`max\` résultats, oublie le **plus ancien**.

Astuce : une \`Map\` garde l'ordre d'ajout. \`map.keys().next().value\` donne la plus ancienne clé.`,
  depart: `export function construireRapport(commandes, clients, idsBloques) {
  return commandes
    .filter((c) => !idsBloques.includes(c.clientId))
    .map((c) => ({
      id: c.id,
      client: clients.find((x) => x.id === c.clientId)?.nom ?? 'Inconnu',
      montant: c.montant,
    }))
}

export function memoiser(fn, max = 100) {
  return fn
}
`,
  solution: `export function construireRapport(commandes, clients, idsBloques) {
  const nomParId = new Map(clients.map((c) => [c.id, c.nom]))
  const bloques = new Set(idsBloques)

  return commandes
    .filter((c) => !bloques.has(c.clientId))
    .map((c) => ({
      id: c.id,
      client: nomParId.get(c.clientId) ?? 'Inconnu',
      montant: c.montant,
    }))
}

export function memoiser(fn, max = 100) {
  const cache = new Map()
  return (x) => {
    if (cache.has(x)) return cache.get(x)
    const resultat = fn(x)
    cache.set(x, resultat)
    if (cache.size > max) cache.delete(cache.keys().next().value)
    return resultat
  }
}
`,
  indices: [
    'new Map(clients.map((c) => [c.id, c.nom])) prépare tous les noms en un seul passage.',
    'new Set(idsBloques), puis bloques.has(id) au lieu de includes.',
    'Dans memoiser, teste cache.has(x) et pas cache.get(x) : un résultat peut valoir 0 ou undefined.',
  ],
  tests: [
    {
      nom: 'Le rapport est correct',
      run: async (t) => {
        const r = t.module.construireRapport([{ id: 1, clientId: 7, montant: 10 }, { id: 2, clientId: 8, montant: 20 }, { id: 3, clientId: 99, montant: 5 }], [{ id: 7, nom: 'Awa' }, { id: 8, nom: 'Yao' }], [8]);
        t.expect(r).toEqual([{ id: 1, client: 'Awa', montant: 10 }, { id: 3, client: 'Inconnu', montant: 5 }]);
      },
    },
    {
      nom: 'Le rapport est rapide : 30 000 commandes en moins de 300 ms',
      aide: 'Aucun find ni includes à l\'intérieur de filter ou map.',
      run: async (t) => {
        const n = 30000;
        const clients = Array.from({ length: n }, (_, i) => ({ id: i, nom: 'C' + i }));
        const commandes = Array.from({ length: n }, (_, i) => ({ id: i, clientId: n - 1 - i, montant: i }));
        const bloques = Array.from({ length: 5000 }, (_, i) => i * 2);
        const d = performance.now();
        const r = t.module.construireRapport(commandes, clients, bloques);
        const ms = performance.now() - d;
        t.expect(r).toHaveLength(25000);
        t.expect(ms).toBeLessThan(300);
      },
    },
    { nom: 'memoiser ne recalcule pas', run: async (t) => { const f = t.fn((x) => x * 2); const m = t.module.memoiser(f); t.expect([m(3), m(3), m(4)]).toEqual([6, 6, 8]); t.expect(f).toHaveBeenCalledTimes(2); } },
    { nom: 'memoiser garde aussi 0 et undefined', run: async (t) => { const f = t.fn(() => undefined); const m = t.module.memoiser(f); m(1); m(1); t.expect(f).toHaveBeenCalledTimes(1); } },
    { nom: 'memoiser oublie le plus ancien au-delà de max', run: async (t) => { const f = t.fn((x) => x); const m = t.module.memoiser(f, 2); m(1); m(2); m(3); m(3); m(2); t.expect(f).toHaveBeenCalledTimes(3); m(1); t.expect(f).toHaveBeenCalledTimes(4); } },
  ],
};

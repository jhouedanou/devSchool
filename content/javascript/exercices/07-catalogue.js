export default {
  id: '07-catalogue',
  titre: 'Filtrer un catalogue',
  type: 'js',
  consigne: `Tu reçois une liste de produits de cette forme :

\`\`\`js
{ nom: 'Riz', prix: 4500, categorie: 'épicerie', stock: 12 }
\`\`\`

1. \`nomsDisponibles(produits)\` : les **noms** des produits avec un stock supérieur à 0.
2. \`rechercher(produits, texte)\` : les produits dont le nom **contient** le texte, sans tenir compte des majuscules.
3. \`moinsChers(produits, n)\` : les \`n\` produits les moins chers, du moins cher au plus cher. Le tableau reçu ne doit **pas** changer.
4. \`trouverParNom(produits, nom)\` : le produit, ou \`null\` s'il n'existe pas.`,
  depart: `export function nomsDisponibles(produits) {
  return produits
}

export function rechercher(produits, texte) {
  return produits
}

export function moinsChers(produits, n) {
  return produits
}

export function trouverParNom(produits, nom) {
  return null
}
`,
  solution: `export function nomsDisponibles(produits) {
  return produits.filter((p) => p.stock > 0).map((p) => p.nom)
}

export function rechercher(produits, texte) {
  const mot = texte.toLowerCase()
  return produits.filter((p) => p.nom.toLowerCase().includes(mot))
}

export function moinsChers(produits, n) {
  return produits.toSorted((a, b) => a.prix - b.prix).slice(0, n)
}

export function trouverParNom(produits, nom) {
  return produits.find((p) => p.nom === nom) ?? null
}
`,
  indices: [
    'Pour nomsDisponibles : filter d\'abord, map ensuite.',
    'Mets les deux textes en minuscules avec toLowerCase(), puis utilise includes().',
    'toSorted rend une copie triée. slice(0, n) garde les n premiers.',
    'find rend undefined si rien ne convient. ?? null transforme undefined en null.',
  ],
  tests: [
    {
      nom: 'nomsDisponibles garde les produits en stock',
      run: async (t) => {
        const p = [{ nom: 'Riz', stock: 3 }, { nom: 'Café', stock: 0 }, { nom: 'Huile', stock: 1 }];
        t.expect(t.module.nomsDisponibles(p)).toEqual(['Riz', 'Huile']);
      },
    },
    {
      nom: 'rechercher ignore les majuscules',
      run: async (t) => {
        const p = [{ nom: 'Café moulu' }, { nom: 'Thé' }, { nom: 'Tasse à CAFÉ' }];
        t.expect(t.module.rechercher(p, 'café')).toHaveLength(2);
        t.expect(t.module.rechercher(p, 'THÉ')).toEqual([{ nom: 'Thé' }]);
      },
    },
    { nom: 'rechercher un texte absent donne un tableau vide', run: async (t) => { t.expect(t.module.rechercher([{ nom: 'Riz' }], 'zzz')).toEqual([]); } },
    {
      nom: 'moinsChers trie et coupe',
      run: async (t) => {
        const p = [{ nom: 'A', prix: 900 }, { nom: 'B', prix: 1000 }, { nom: 'C', prix: 50 }];
        t.expect(t.module.moinsChers(p, 2).map((x) => x.nom)).toEqual(['C', 'A']);
      },
    },
    {
      nom: "moinsChers ne change pas le tableau d'origine",
      aide: 'Utilise toSorted, pas sort.',
      run: async (t) => {
        const p = [{ nom: 'A', prix: 900 }, { nom: 'C', prix: 50 }];
        t.expect(t.module.moinsChers(p, 1)).toHaveLength(1);
        t.expect(p.map((x) => x.nom)).toEqual(['A', 'C']);
      },
    },
    { nom: 'trouverParNom', run: async (t) => { const p = [{ nom: 'Riz', prix: 1 }]; t.expect(t.module.trouverParNom(p, 'Riz')).toEqual({ nom: 'Riz', prix: 1 }); t.expect(t.module.trouverParNom(p, 'Mil')).toBeNull(); } },
  ],
};

export default {
  id: '07-statistiques',
  titre: 'Statistiques de ventes avec reduce',
  type: 'js',
  consigne: `Une vente ressemble à ceci : \`{ produit: 'Riz', ville: 'Abidjan', prix: 4500, quantite: 2 }\`.

1. \`chiffreAffaires(ventes)\` : la somme de tous les \`prix * quantite\`. Une liste vide donne \`0\`.
2. \`moyenne(nombres)\` : la moyenne. Une liste vide donne \`0\`.
3. \`totalParVille(ventes)\` : un objet avec le total de chaque ville, par exemple \`{ Abidjan: 9000, Bouaké: 1500 }\`.
4. \`meilleureVille(ventes)\` : le nom de la ville qui a le plus gros total. Réutilise \`totalParVille\`.`,
  depart: `export function chiffreAffaires(ventes) {
}

export function moyenne(nombres) {
}

export function totalParVille(ventes) {
}

export function meilleureVille(ventes) {
}
`,
  solution: `export function chiffreAffaires(ventes) {
  return ventes.reduce((total, v) => total + v.prix * v.quantite, 0)
}

export function moyenne(nombres) {
  if (nombres.length === 0) return 0
  return nombres.reduce((somme, n) => somme + n, 0) / nombres.length
}

export function totalParVille(ventes) {
  return ventes.reduce((totaux, v) => {
    totaux[v.ville] = (totaux[v.ville] ?? 0) + v.prix * v.quantite
    return totaux
  }, {})
}

export function meilleureVille(ventes) {
  const classement = Object.entries(totalParVille(ventes)).toSorted((a, b) => b[1] - a[1])
  return classement[0][0]
}
`,
  indices: [
    'reduce((total, v) => total + …, 0) : ne perds pas le 0 final.',
    'Pour la moyenne, traite la liste vide en premier : sinon tu divises par zéro.',
    'totaux[v.ville] ?? 0 donne 0 la première fois qu\'une ville apparaît.',
    "Object.entries({ A: 3, B: 5 }) donne [['A', 3], ['B', 5]] : tu peux trier ce tableau sur l'élément 1.",
  ],
  tests: [
    { nom: 'chiffreAffaires', run: async (t) => { t.expect(t.module.chiffreAffaires([{ prix: 100, quantite: 2 }, { prix: 50, quantite: 1 }])).toBe(250); } },
    { nom: 'chiffreAffaires sans vente vaut 0', aide: 'Donne une valeur de départ à reduce.', run: async (t) => { t.expect(t.module.chiffreAffaires([])).toBe(0); } },
    { nom: 'moyenne', run: async (t) => { t.expect(t.module.moyenne([10, 15, 20])).toBe(15); t.expect(t.module.moyenne([])).toBe(0); } },
    {
      nom: 'totalParVille',
      run: async (t) => {
        const v = [{ ville: 'Abidjan', prix: 100, quantite: 1 }, { ville: 'Bouaké', prix: 30, quantite: 2 }, { ville: 'Abidjan', prix: 10, quantite: 5 }];
        t.expect(t.module.totalParVille(v)).toEqual({ Abidjan: 150, 'Bouaké': 60 });
      },
    },
    {
      nom: 'meilleureVille',
      run: async (t) => {
        const v = [{ ville: 'Abidjan', prix: 100, quantite: 1 }, { ville: 'Bouaké', prix: 30, quantite: 9 }];
        t.expect(t.module.meilleureVille(v)).toBe('Bouaké');
      },
    },
  ],
};

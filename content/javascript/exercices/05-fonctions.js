export default {
  id: '05-fonctions',
  titre: 'Ta boîte à outils',
  type: 'js',
  consigne: `Écris quatre fonctions. Cette fois, tu écris tout : n'oublie pas \`export\` devant chaque fonction, pour que les tests la trouvent.

1. \`estPair(n)\` retourne \`true\` si \`n\` est pair, sinon \`false\`.
2. \`prixFinal(prix, remise)\` enlève \`remise\` pour cent. Sans remise, elle vaut \`0\`. \`prixFinal(1000, 20)\` → \`800\`.
3. \`plusGrand(...nombres)\` retourne le plus grand nombre reçu. Utilise une boucle, pas \`Math.max\`.
4. \`executerFois(fois, action)\` appelle \`action\` le nombre de fois demandé, avec le numéro du tour, **à partir de 1**.`,
  depart: `export function estPair(n) {
}

// Écris prixFinal, plusGrand et executerFois ici, avec export devant
`,
  solution: `export function estPair(n) {
  return n % 2 === 0
}

export function prixFinal(prix, remise = 0) {
  return prix - (prix * remise) / 100
}

export function plusGrand(...nombres) {
  let max = nombres[0]
  for (const n of nombres) {
    if (n > max) max = n
  }
  return max
}

export function executerFois(fois, action) {
  for (let i = 1; i <= fois; i++) {
    action(i)
  }
}
`,
  indices: [
    'Un nombre est pair si le reste de sa division par 2 vaut 0 : n % 2 === 0',
    'Pour plusGrand, pars du premier nombre (nombres[0]), pas de 0 : sinon les nombres négatifs posent problème.',
    'Dans executerFois, une boucle for appelle action(i).',
  ],
  tests: [
    { nom: 'estPair', run: async (t) => { t.expect(t.module.estPair(4)).toBe(true); t.expect(t.module.estPair(7)).toBe(false); t.expect(t.module.estPair(0)).toBe(true); } },
    { nom: 'prixFinal avec une remise', aide: 'Vérifie que la fonction est exportée : export function prixFinal…', run: async (t) => { t.expect(t.module.prixFinal(1000, 20)).toBe(800); } },
    { nom: 'prixFinal sans remise', aide: 'Donne une valeur par défaut au paramètre : remise = 0.', run: async (t) => { t.expect(t.module.prixFinal(1000)).toBe(1000); } },
    { nom: 'plusGrand', run: async (t) => { t.expect(t.module.plusGrand(3, 12, 7)).toBe(12); } },
    { nom: 'plusGrand avec des nombres négatifs', aide: 'Ne commence pas à 0.', run: async (t) => { t.expect(t.module.plusGrand(-8, -3, -20)).toBe(-3); } },
    {
      nom: 'executerFois appelle la fonction avec 1, 2, 3',
      run: async (t) => {
        const action = t.fn();
        t.module.executerFois(3, action);
        t.expect(action.mock.calls).toEqual([[1], [2], [3]]);
      },
    },
  ],
};

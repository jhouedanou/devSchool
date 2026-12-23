export default {
  id: '03-tarif-transport',
  titre: 'Le prix du billet',
  type: 'js',
  consigne: `Une compagnie de bus calcule ses prix ainsi :

- moins de 5 ans : \`0\` ;
- de 5 à 17 ans : \`500\` ;
- de 18 à 64 ans : \`1000\` ;
- 65 ans et plus : \`600\`.

**Étape 1.** Complète \`prixBillet(age, estAbonne)\`. Un abonné paie la **moitié** du prix.

**Étape 2.** Complète \`messageAccueil(nom)\`. Elle retourne \`Bienvenue Awa\`. Si \`nom\` vaut \`null\` ou \`undefined\`, elle retourne \`Bienvenue voyageur\`.`,
  depart: `export function prixBillet(age, estAbonne) {
  let prix = 1000

  // Change le prix selon l'âge avec if / else if / else

  // Un abonné paie la moitié

  return prix
}

export function messageAccueil(nom) {
  return 'Bienvenue ' + nom
}
`,
  solution: `export function prixBillet(age, estAbonne) {
  let prix

  if (age < 5) {
    prix = 0
  } else if (age < 18) {
    prix = 500
  } else if (age < 65) {
    prix = 1000
  } else {
    prix = 600
  }

  return estAbonne ? prix / 2 : prix
}

export function messageAccueil(nom) {
  return \`Bienvenue \${nom ?? 'voyageur'}\`
}
`,
  indices: [
    'Commence par le plus petit âge : if (age < 5), puis else if (age < 18)…',
    'Quand tu arrives au deuxième test, tu sais déjà que age vaut 5 ou plus.',
    "nom ?? 'voyageur' donne « voyageur » seulement pour null et undefined.",
  ],
  tests: [
    { nom: 'Gratuit à 4 ans', run: async (t) => { t.expect(t.module.prixBillet(4, false)).toBe(0); } },
    {
      nom: '500 F à 5 ans et à 17 ans',
      aide: 'Vérifie les limites : 5 ans paie déjà, 17 ans est encore un enfant.',
      run: async (t) => { t.expect(t.module.prixBillet(5, false)).toBe(500); t.expect(t.module.prixBillet(17, false)).toBe(500); },
    },
    { nom: '1000 F à 18 ans et à 64 ans', run: async (t) => { t.expect(t.module.prixBillet(18, false)).toBe(1000); t.expect(t.module.prixBillet(64, false)).toBe(1000); } },
    { nom: '600 F à 65 ans', run: async (t) => { t.expect(t.module.prixBillet(65, false)).toBe(600); } },
    { nom: 'Moitié prix pour un abonné', run: async (t) => { t.expect(t.module.prixBillet(30, true)).toBe(500); t.expect(t.module.prixBillet(70, true)).toBe(300); } },
    {
      nom: 'Message avec et sans nom',
      run: async (t) => {
        t.expect(t.module.messageAccueil('Awa')).toBe('Bienvenue Awa');
        t.expect(t.module.messageAccueil(null)).toBe('Bienvenue voyageur');
        t.expect(t.module.messageAccueil(undefined)).toBe('Bienvenue voyageur');
      },
    },
  ],
};

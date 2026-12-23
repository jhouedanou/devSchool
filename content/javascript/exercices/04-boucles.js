export default {
  id: '04-boucles',
  titre: 'Trois boucles utiles',
  type: 'js',
  consigne: `Complète les trois fonctions, chacune avec une boucle.

1. \`sommeJusqua(n)\` : additionne tous les nombres de 1 à \`n\`. \`sommeJusqua(4)\` → \`10\`.
2. \`compterVoyelles(texte)\` : compte les voyelles \`a e i o u y\`, en minuscules ou en majuscules. \`'Abidjan'\` → \`3\`.
3. \`moisPourEpargner(objectif, parMois)\` : compte les mois nécessaires pour atteindre l'objectif. \`(100, 30)\` → \`4\`.`,
  depart: `export function sommeJusqua(n) {
  let somme = 0
  // for…
  return somme
}

export function compterVoyelles(texte) {
  let compte = 0
  // for…of sur texte.toLowerCase()
  // 'aeiouy'.includes(lettre) dit si la lettre est une voyelle
  return compte
}

export function moisPourEpargner(objectif, parMois) {
  let epargne = 0
  let mois = 0
  // while…
  return mois
}
`,
  solution: `export function sommeJusqua(n) {
  let somme = 0
  for (let i = 1; i <= n; i++) {
    somme += i
  }
  return somme
}

export function compterVoyelles(texte) {
  let compte = 0
  for (const lettre of texte.toLowerCase()) {
    if ('aeiouy'.includes(lettre)) compte++
  }
  return compte
}

export function moisPourEpargner(objectif, parMois) {
  let epargne = 0
  let mois = 0
  while (epargne < objectif) {
    epargne += parMois
    mois++
  }
  return mois
}
`,
  indices: [
    'Pour aller de 1 à n inclus : for (let i = 1; i <= n; i++)',
    'for (const lettre of texte.toLowerCase()) { if (…) compte++ }',
    'Dans le while, ajoute parMois à epargne ET 1 à mois à chaque tour.',
  ],
  tests: [
    { nom: 'sommeJusqua(4) vaut 10', run: async (t) => { t.expect(t.module.sommeJusqua(4)).toBe(10); } },
    { nom: 'sommeJusqua(100) vaut 5050', aide: 'Le nombre n doit être inclus : <= et pas <.', run: async (t) => { t.expect(t.module.sommeJusqua(100)).toBe(5050); } },
    { nom: 'compterVoyelles(\'Abidjan\') vaut 3', run: async (t) => { t.expect(t.module.compterVoyelles('Abidjan')).toBe(3); } },
    { nom: 'compterVoyelles(\'OUI\') vaut 3 et \'brrr\' vaut 0', run: async (t) => { t.expect(t.module.compterVoyelles('OUI')).toBe(3); t.expect(t.module.compterVoyelles('brrr')).toBe(0); } },
    { nom: 'moisPourEpargner(100, 30) vaut 4', run: async (t) => { t.expect(t.module.moisPourEpargner(100, 30)).toBe(4); } },
    { nom: 'moisPourEpargner(90, 30) vaut 3', aide: 'Arrête-toi dès que l\'objectif est atteint : while (epargne < objectif).', run: async (t) => { t.expect(t.module.moisPourEpargner(90, 30)).toBe(3); } },
  ],
};

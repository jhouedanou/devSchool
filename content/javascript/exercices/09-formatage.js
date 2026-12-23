export default {
  id: '09-formatage',
  titre: 'Nettoyer et afficher',
  type: 'js',
  consigne: `1. \`nomPropre(texte)\` : \`'  aWA   koné '\` → \`'Awa Koné'\`. Attention aux espaces en double.
2. \`creerSlug(titre)\` : une adresse web propre. \`'Été à Abidjan !'\` → \`'ete-a-abidjan'\`. La ligne qui enlève les accents est donnée.
3. \`formaterPrix(montant)\` : \`1250000\` → \`'1 250 000 F'\` avec des **espaces normaux**.
4. \`joursEntre(debut, fin)\` : le nombre de jours entre deux dates écrites \`'2026-01-31'\`.`,
  depart: `export function nomPropre(texte) {
  return texte
}

export function creerSlug(titre) {
  const sansAccent = titre.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')
  return sansAccent
}

export function formaterPrix(montant) {
  return montant
}

export function joursEntre(debut, fin) {
  return 0
}
`,
  solution: `export function nomPropre(texte) {
  return texte
    .trim()
    .split(/\\s+/)
    .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1).toLowerCase())
    .join(' ')
}

export function creerSlug(titre) {
  const sansAccent = titre.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')
  return sansAccent
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function formaterPrix(montant) {
  return montant.toLocaleString('fr-FR').replace(/\\s/g, ' ') + ' F'
}

export function joursEntre(debut, fin) {
  const JOUR = 24 * 60 * 60 * 1000
  return (new Date(fin) - new Date(debut)) / JOUR
}
`,
  indices: [
    'split(/\\s+/) coupe sur un ou plusieurs espaces.',
    'Slug : minuscules, puis replace(/[^a-z0-9]+/g, \'-\') remplace tout le reste par un tiret. Enlève enfin les tirets du début et de la fin avec replace(/^-|-$/g, \'\').',
    "toLocaleString('fr-FR') met un espace spécial. replace(/\\s/g, ' ') le transforme en espace normal.",
    'new Date(fin) - new Date(debut) donne des millisecondes. Divise par 24 * 60 * 60 * 1000.',
  ],
  tests: [
    { nom: 'nomPropre', run: async (t) => { t.expect(t.module.nomPropre('  aWA   koné ')).toBe('Awa Koné'); } },
    { nom: 'creerSlug', run: async (t) => { t.expect(t.module.creerSlug('Été à Abidjan !')).toBe('ete-a-abidjan'); } },
    { nom: 'creerSlug avec des chiffres et des tirets', aide: 'Pas de tiret au début ni à la fin.', run: async (t) => { t.expect(t.module.creerSlug('  Vue 3 -- les bases')).toBe('vue-3-les-bases'); } },
    { nom: 'formaterPrix', aide: "L'espace d'Intl n'est pas un espace normal : remplace-le.", run: async (t) => { t.expect(t.module.formaterPrix(1250000)).toBe('1 250 000 F'); t.expect(t.module.formaterPrix(500)).toBe('500 F'); } },
    { nom: 'joursEntre', run: async (t) => { t.expect(t.module.joursEntre('2026-01-31', '2026-03-01')).toBe(29); t.expect(t.module.joursEntre('2026-05-01', '2026-05-01')).toBe(0); } },
  ],
};

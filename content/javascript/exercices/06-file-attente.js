export default {
  id: '06-file-attente',
  titre: "La file d'attente",
  type: 'js',
  consigne: `Une clinique gère sa file avec un tableau de prénoms. Complète les fonctions.

1. \`arriver(file, nom)\` ajoute \`nom\` à la **fin** de la file.
2. \`urgence(file, nom)\` ajoute \`nom\` au **début**.
3. \`suivant(file)\` enlève la première personne et **retourne** son nom.
4. \`position(file, nom)\` retourne la place dans la file, à partir de **1**. Si la personne est absente, retourne \`0\`.
5. \`afficher(file)\` retourne \`Awa > Yao > Fatou\`. Si la file est vide, retourne \`File vide\`.`,
  depart: `export function arriver(file, nom) {
}

export function urgence(file, nom) {
}

export function suivant(file) {
}

export function position(file, nom) {
}

export function afficher(file) {
}
`,
  solution: `export function arriver(file, nom) {
  file.push(nom)
}

export function urgence(file, nom) {
  file.unshift(nom)
}

export function suivant(file) {
  return file.shift()
}

export function position(file, nom) {
  return file.indexOf(nom) + 1
}

export function afficher(file) {
  if (file.length === 0) return 'File vide'
  return file.join(' > ')
}
`,
  indices: [
    'push ajoute à la fin, unshift au début, shift enlève le premier et le retourne.',
    'indexOf donne -1 si la personne est absente. Que vaut -1 + 1 ?',
    "join(' > ') colle les éléments avec ce séparateur.",
  ],
  tests: [
    { nom: 'arriver ajoute à la fin', run: async (t) => { const f = ['Awa']; t.module.arriver(f, 'Yao'); t.expect(f).toEqual(['Awa', 'Yao']); } },
    { nom: 'urgence ajoute au début', run: async (t) => { const f = ['Awa']; t.module.urgence(f, 'Koffi'); t.expect(f).toEqual(['Koffi', 'Awa']); } },
    { nom: 'suivant enlève et retourne le premier', aide: "N'oublie pas return.", run: async (t) => { const f = ['Awa', 'Yao']; t.expect(t.module.suivant(f)).toBe('Awa'); t.expect(f).toEqual(['Yao']); } },
    { nom: 'position commence à 1', run: async (t) => { t.expect(t.module.position(['Awa', 'Yao'], 'Yao')).toBe(2); } },
    { nom: 'position vaut 0 pour un absent', run: async (t) => { t.expect(t.module.position(['Awa'], 'Zoé')).toBe(0); } },
    { nom: 'afficher', run: async (t) => { t.expect(t.module.afficher(['Awa', 'Yao', 'Fatou'])).toBe('Awa > Yao > Fatou'); t.expect(t.module.afficher([])).toBe('File vide'); } },
  ],
};

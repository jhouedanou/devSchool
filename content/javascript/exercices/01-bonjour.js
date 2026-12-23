export default {
  id: '01-bonjour',
  titre: 'Trois messages dans la console',
  type: 'js',
  consigne: `Ton premier exercice corrigé par des tests.

La fonction \`demarrer\` est déjà écrite. Une fonction est un morceau de code qui a un nom : tu verras ça à la leçon 5. Pour l'instant, écris **entre ses accolades** \`{ }\`.

Affiche trois lignes, dans cet ordre :

1. le texte \`Bonjour\` ;
2. le résultat du calcul \`7 * 6\` ;
3. le texte \`J'apprends JavaScript\`.

Puis clique sur **Lancer les tests**. Ouvre l'onglet **Console** pour voir tes messages.`,
  depart: `export function demarrer() {
  // Écris tes trois console.log() ici
}
`,
  solution: `export function demarrer() {
  console.log('Bonjour')
  console.log(7 * 6)
  console.log("J'apprends JavaScript")
}
`,
  indices: [
    "Une ligne ressemble à ceci : console.log('Mon texte')",
    'Un calcul s\'écrit sans guillemets : console.log(7 * 6)',
    'Pour un texte avec une apostrophe, utilise des guillemets doubles : "J\'apprends JavaScript"',
  ],
  tests: [
    {
      nom: 'Affiche `Bonjour` en premier',
      aide: "Vérifie la majuscule et l'absence d'espace en trop.",
      run: async (t) => { t.module.demarrer(); t.expect(t.logs[0]).toBe('Bonjour'); },
    },
    {
      nom: 'Affiche le résultat de 7 * 6',
      aide: 'Sans guillemets, JavaScript fait le calcul.',
      run: async (t) => { t.module.demarrer(); t.expect(t.logs[1]).toBe('42'); },
    },
    {
      nom: "Affiche `J'apprends JavaScript`",
      run: async (t) => { t.module.demarrer(); t.expect(t.logs[2]).toBe("J'apprends JavaScript"); },
    },
    {
      nom: 'Affiche exactement trois messages',
      run: async (t) => { t.module.demarrer(); t.expect(t.logs).toHaveLength(3); },
    },
  ],
};

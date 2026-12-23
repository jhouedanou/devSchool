export default {
  id: '08-repertoire',
  titre: 'Répertoire et comptage',
  type: 'js',
  consigne: `1. \`resumer(commande)\` retourne \`Awa (Abidjan) : 3 articles\`. La commande a cette forme :

\`\`\`js
{ client: { nom: 'Awa', adresse: { ville: 'Abidjan' } }, lignes: [{ quantite: 2 }, { quantite: 1 }] }
\`\`\`

   Si l'adresse manque, écris \`ville inconnue\` à la place de la ville.

2. \`compterMots(texte)\` retourne un objet : \`compterMots('oui non oui')\` → \`{ oui: 2, non: 1 }\`.
3. \`sansDoublons(liste)\` retourne un tableau sans doublon, dans le même ordre.
4. \`indexerParId(liste)\` retourne une \`Map\` : clé = \`id\`, valeur = l'élément.`,
  depart: `export function resumer(commande) {
}

export function compterMots(texte) {
  const compte = {}
  return compte
}

export function sansDoublons(liste) {
}

export function indexerParId(liste) {
  const index = new Map()
  return index
}
`,
  solution: `export function resumer(commande) {
  const ville = commande.client.adresse?.ville ?? 'ville inconnue'
  const articles = commande.lignes.reduce((total, l) => total + l.quantite, 0)
  return \`\${commande.client.nom} (\${ville}) : \${articles} articles\`
}

export function compterMots(texte) {
  const compte = {}
  for (const mot of texte.split(' ')) {
    compte[mot] = (compte[mot] ?? 0) + 1
  }
  return compte
}

export function sansDoublons(liste) {
  return [...new Set(liste)]
}

export function indexerParId(liste) {
  const index = new Map()
  for (const element of liste) {
    index.set(element.id, element)
  }
  return index
}
`,
  indices: [
    "commande.client.adresse?.ville ?? 'ville inconnue' couvre les deux cas.",
    "texte.split(' ') donne les mots. Pour chacun : compte[mot] = (compte[mot] ?? 0) + 1",
    '[...new Set(liste)] enlève les doublons.',
    'index.set(cle, valeur) ajoute dans une Map.',
  ],
  tests: [
    { nom: 'resumer une commande complète', run: async (t) => { t.expect(t.module.resumer({ client: { nom: 'Awa', adresse: { ville: 'Abidjan' } }, lignes: [{ quantite: 2 }, { quantite: 1 }] })).toBe('Awa (Abidjan) : 3 articles'); } },
    { nom: 'resumer sans adresse', aide: 'Utilise ?. avant .ville', run: async (t) => { t.expect(t.module.resumer({ client: { nom: 'Yao' }, lignes: [{ quantite: 5 }] })).toBe('Yao (ville inconnue) : 5 articles'); } },
    { nom: 'compterMots', run: async (t) => { t.expect(t.module.compterMots('oui non oui')).toEqual({ oui: 2, non: 1 }); } },
    { nom: 'sansDoublons', run: async (t) => { t.expect(t.module.sansDoublons([3, 1, 3, 2, 1])).toEqual([3, 1, 2]); } },
    {
      nom: 'indexerParId retourne une Map',
      run: async (t) => {
        const m = t.module.indexerParId([{ id: 7, nom: 'A' }, { id: 9, nom: 'B' }]);
        t.expect(m).toBeInstanceOf(Map);
        t.expect(m.size).toBe(2);
        t.expect(m.get(9)).toEqual({ id: 9, nom: 'B' });
      },
    },
  ],
};

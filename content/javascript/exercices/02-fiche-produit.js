export default {
  id: '02-fiche-produit',
  titre: 'La fiche produit',
  type: 'js',
  consigne: `Un formulaire envoie un nom, un prix et une quantité. Attention : \`prixTexte\` et \`quantiteTexte\` sont des **textes**, comme dans un vrai formulaire.

Dans la fonction \`creerFiche\` :

1. convertis le prix et la quantité en nombres ;
2. calcule le total ;
3. retourne (mot-clé \`return\`, déjà écrit) un texte de cette forme exacte :

\`\`\`text
Café : 3 x 2500 F = 7500 F
\`\`\``,
  depart: `export function creerFiche(nom, prixTexte, quantiteTexte) {
  // 1. Convertis les deux textes en nombres
  const prix = prixTexte
  const quantite = quantiteTexte

  // 2. Calcule le total
  const total = 0

  // 3. Construis le texte avec un modèle entre accents graves
  return ''
}
`,
  solution: `export function creerFiche(nom, prixTexte, quantiteTexte) {
  const prix = Number(prixTexte)
  const quantite = Number(quantiteTexte)

  const total = prix * quantite

  return \`\${nom} : \${quantite} x \${prix} F = \${total} F\`
}
`,
  indices: [
    'Number(prixTexte) transforme un texte en nombre.',
    'Un modèle s\'écrit entre accents graves : `${nom} : …`',
    'Compare caractère par caractère avec l\'exemple : espaces autour de « : », du « x » et du « = ».',
  ],
  tests: [
    {
      nom: 'Café, 2500 F, 3 → `Café : 3 x 2500 F = 7500 F`',
      run: async (t) => { t.expect(t.module.creerFiche('Café', '2500', '3')).toBe('Café : 3 x 2500 F = 7500 F'); },
    },
    {
      nom: 'Marche avec un autre produit',
      aide: "N'écris pas « Café » dans ton code : utilise la variable nom.",
      run: async (t) => { t.expect(t.module.creerFiche('Riz', '4500', '2')).toBe('Riz : 2 x 4500 F = 9000 F'); },
    },
    {
      nom: 'Accepte un texte avec des espaces autour du nombre',
      aide: "Number(' 100 ') donne 100. Utilise la variable convertie dans le texte final, pas le texte d'origine.",
      run: async (t) => { t.expect(t.module.creerFiche('Stylo', ' 200 ', '1')).toBe('Stylo : 1 x 200 F = 200 F'); },
    },
  ],
};

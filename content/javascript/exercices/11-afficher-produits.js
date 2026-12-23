export default {
  id: '11-afficher-produits',
  titre: 'Afficher une liste de produits',
  type: 'js',
  page: `<h2 class="titre"></h2>
<ul class="liste"></ul>
<p class="vide" hidden>Aucun produit</p>`,
  consigne: `La page contient déjà ce HTML :

\`\`\`html
<h2 class="titre"></h2>
<ul class="liste"></ul>
<p class="vide" hidden>Aucun produit</p>
\`\`\`

Complète \`afficherProduits(racine, produits)\`. \`racine\` est l'élément qui contient la page : utilise \`racine.querySelector(…)\`.

1. Le titre affiche \`2 produits\` (le nombre de produits).
2. La liste contient un \`<li>\` par produit, avec le texte \`Riz : 4500 F\`.
3. Un produit avec \`stock: 0\` reçoit la classe \`rupture\`.
4. Le paragraphe \`.vide\` est visible seulement si la liste est vide : utilise \`element.hidden = true\` ou \`false\`.
5. Un nouvel appel **remplace** la liste, il n'ajoute pas à la suite.

La fonction \`demarrer\` lance l'aperçu. N'y touche pas.`,
  depart: `export function afficherProduits(racine, produits) {
  const titre = racine.querySelector('.titre')
  const liste = racine.querySelector('.liste')
  const vide = racine.querySelector('.vide')

  // À toi !
}

export default function demarrer(racine) {
  afficherProduits(racine, [
    { nom: 'Riz', prix: 4500, stock: 12 },
    { nom: 'Café', prix: 2500, stock: 0 },
  ])
}
`,
  solution: `export function afficherProduits(racine, produits) {
  const titre = racine.querySelector('.titre')
  const liste = racine.querySelector('.liste')
  const vide = racine.querySelector('.vide')

  titre.textContent = \`\${produits.length} produits\`
  vide.hidden = produits.length > 0

  const lignes = produits.map((produit) => {
    const li = document.createElement('li')
    li.textContent = \`\${produit.nom} : \${produit.prix} F\`
    if (produit.stock === 0) li.classList.add('rupture')
    return li
  })
  liste.replaceChildren(...lignes)
}

export default function demarrer(racine) {
  afficherProduits(racine, [
    { nom: 'Riz', prix: 4500, stock: 12 },
    { nom: 'Café', prix: 2500, stock: 0 },
  ])
}
`,
  indices: [
    'vide.hidden = produits.length > 0 cache le message quand il y a des produits.',
    "Pour chaque produit : createElement('li'), puis textContent, puis classList.add('rupture') si besoin.",
    'liste.replaceChildren(...lignes) vide la liste et met les nouvelles lignes.',
  ],
  tests: [
    { nom: 'Le titre affiche le nombre de produits', run: async (t) => { const p = t.page(); t.module.afficherProduits(p.element, [{ nom: 'Riz', prix: 1, stock: 1 }, { nom: 'Mil', prix: 2, stock: 1 }]); t.expect(p.get('.titre').text()).toBe('2 produits'); } },
    {
      nom: 'Un <li> par produit, avec le bon texte',
      run: async (t) => {
        const p = t.page();
        t.module.afficherProduits(p.element, [{ nom: 'Riz', prix: 4500, stock: 1 }, { nom: 'Mil', prix: 900, stock: 1 }]);
        t.expect(p.findAll('li').map((l) => l.text())).toEqual(['Riz : 4500 F', 'Mil : 900 F']);
      },
    },
    {
      nom: 'La classe rupture seulement pour un stock à 0',
      run: async (t) => {
        const p = t.page();
        t.module.afficherProduits(p.element, [{ nom: 'A', prix: 1, stock: 0 }, { nom: 'B', prix: 1, stock: 5 }]);
        t.expect(p.findAll('li').map((l) => l.classes('rupture'))).toEqual([true, false]);
      },
    },
    { nom: 'Message « Aucun produit » si la liste est vide', aide: 'element.hidden = false rend un élément visible.', run: async (t) => { const p = t.page(); t.module.afficherProduits(p.element, []); t.expect(p.get('.vide').isVisible()).toBe(true); t.expect(p.get('.titre').text()).toBe('0 produits'); } },
    {
      nom: 'Un deuxième appel remplace la liste',
      aide: 'Utilise replaceChildren.',
      run: async (t) => {
        const p = t.page();
        t.module.afficherProduits(p.element, [{ nom: 'A', prix: 1, stock: 1 }]);
        t.module.afficherProduits(p.element, [{ nom: 'B', prix: 1, stock: 1 }]);
        t.expect(p.findAll('li')).toHaveLength(1);
        t.expect(p.get('.vide').isVisible()).toBe(false);
      },
    },
    {
      nom: 'Un nom qui contient du HTML est affiché comme du texte',
      aide: 'Utilise textContent, pas innerHTML.',
      run: async (t) => {
        const p = t.page();
        t.module.afficherProduits(p.element, [{ nom: '<b>Riz</b>', prix: 1, stock: 1 }]);
        t.expect(p.find('li b').exists()).toBe(false);
        t.expect(p.get('li').text()).toBe('<b>Riz</b> : 1 F');
      },
    },
  ],
};

export default {
  id: '12-compteur-dom',
  titre: 'Un compteur avec des boutons',
  type: 'js',
  page: `<button class="moins">-1</button>
<strong class="valeur"></strong>
<button class="plus">+1</button>
<button class="zero">Remettre à zéro</button>`,
  consigne: `La page contient \`.moins\`, \`.valeur\`, \`.plus\` et \`.zero\`.

Complète \`demarrer(racine)\` :

1. affiche \`0\` au départ ;
2. \`.plus\` ajoute 1, \`.moins\` enlève 1, \`.zero\` remet à 0 ;
3. le compteur ne descend **jamais** sous 0 ;
4. quand le compteur vaut 0, le bouton \`.moins\` est désactivé (\`bouton.disabled = true\`).

Conseil : garde le nombre dans une variable. Écris une fonction \`afficher()\` et appelle-la après chaque changement.`,
  depart: `export default function demarrer(racine) {
  const valeur = racine.querySelector('.valeur')
  const moins = racine.querySelector('.moins')
  const plus = racine.querySelector('.plus')
  const zero = racine.querySelector('.zero')

  let compte = 0

  function afficher() {
    // met la page à jour à partir de compte
  }

  // écoute les trois boutons

  afficher()
}
`,
  solution: `export default function demarrer(racine) {
  const valeur = racine.querySelector('.valeur')
  const moins = racine.querySelector('.moins')
  const plus = racine.querySelector('.plus')
  const zero = racine.querySelector('.zero')

  let compte = 0

  function afficher() {
    valeur.textContent = compte
    moins.disabled = compte === 0
  }

  plus.addEventListener('click', () => {
    compte++
    afficher()
  })
  moins.addEventListener('click', () => {
    if (compte > 0) compte--
    afficher()
  })
  zero.addEventListener('click', () => {
    compte = 0
    afficher()
  })

  afficher()
}
`,
  indices: [
    'Dans afficher() : valeur.textContent = compte, puis moins.disabled = compte === 0.',
    "plus.addEventListener('click', () => { compte++; afficher() })",
  ],
  tests: [
    { nom: 'Affiche 0 au départ', run: async (t) => { const p = t.page(); t.module.default(p.element); t.expect(p.get('.valeur').text()).toBe('0'); } },
    { nom: '+1 ajoute, -1 enlève', run: async (t) => { const p = t.page(); t.module.default(p.element); await p.get('.plus').click(); await p.get('.plus').click(); await p.get('.moins').click(); t.expect(p.get('.valeur').text()).toBe('1'); } },
    { nom: 'Remet à zéro', run: async (t) => { const p = t.page(); t.module.default(p.element); await p.get('.plus').click(); await p.get('.plus').click(); await p.get('.zero').click(); t.expect(p.get('.valeur').text()).toBe('0'); } },
    {
      nom: 'Le bouton -1 est désactivé à 0, actif ensuite',
      aide: 'Mets à jour disabled dans afficher(), à chaque changement.',
      run: async (t) => {
        const p = t.page(); t.module.default(p.element);
        t.expect(p.get('.moins').disabled).toBe(true);
        await p.get('.plus').click();
        t.expect(p.get('.moins').disabled).toBe(false);
        await p.get('.moins').click();
        t.expect(p.get('.moins').disabled).toBe(true);
      },
    },
  ],
};

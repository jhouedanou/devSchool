export default {
  id: '10-panier-immuable',
  titre: 'Un panier sans effet surprise',
  type: 'js',
  consigne: `Le panier est un tableau : \`[{ id: 1, nom: 'Riz', quantite: 2 }]\`. Chaque fonction retourne un **nouveau** panier. Les tests **gèlent** le panier de départ : toute modification lève une erreur.

1. \`ajouter(panier, produit)\` : si le produit (même \`id\`) est déjà là, augmente sa quantité de 1. Sinon, ajoute-le avec \`quantite: 1\`.
2. \`retirer(panier, id)\` : enlève la ligne.
3. \`changerQuantite(panier, id, quantite)\` : change la quantité. Si elle vaut 0 ou moins, enlève la ligne.
4. \`changerVille(client, ville)\` : le client est \`{ nom, adresse: { ville, quartier } }\`. Retourne un nouveau client avec la nouvelle ville, et garde le quartier.`,
  depart: `export function ajouter(panier, produit) {
  panier.push(produit) // ❌ modifie l'original
  return panier
}

export function retirer(panier, id) {
  return panier
}

export function changerQuantite(panier, id, quantite) {
  return panier
}

export function changerVille(client, ville) {
  return client
}
`,
  solution: `export function ajouter(panier, produit) {
  const existe = panier.some((l) => l.id === produit.id)
  if (existe) {
    return panier.map((l) => (l.id === produit.id ? { ...l, quantite: l.quantite + 1 } : l))
  }
  return [...panier, { ...produit, quantite: 1 }]
}

export function retirer(panier, id) {
  return panier.filter((l) => l.id !== id)
}

export function changerQuantite(panier, id, quantite) {
  if (quantite <= 0) return retirer(panier, id)
  return panier.map((l) => (l.id === id ? { ...l, quantite } : l))
}

export function changerVille(client, ville) {
  return { ...client, adresse: { ...client.adresse, ville } }
}
`,
  indices: [
    'some dit si le produit est déjà là. Ensuite : map pour modifier, spread pour ajouter.',
    'Modifier une ligne : panier.map((l) => (l.id === id ? { ...l, quantite: … } : l))',
    'Dans changerQuantite, réutilise retirer quand la quantité est 0 ou moins.',
    'Pour la ville, copie deux niveaux : { ...client, adresse: { ...client.adresse, ville } }',
  ],
  tests: [
    {
      nom: 'ajouter un nouveau produit, sans modifier le panier',
      aide: 'Retourne [...panier, nouvelleLigne].',
      run: async (t) => {
        const p = Object.freeze([]);
        t.expect(t.module.ajouter(p, { id: 1, nom: 'Riz' })).toEqual([{ id: 1, nom: 'Riz', quantite: 1 }]);
        t.expect(p).toHaveLength(0);
      },
    },
    {
      nom: 'ajouter deux fois augmente la quantité',
      run: async (t) => {
        const p = Object.freeze([Object.freeze({ id: 1, nom: 'Riz', quantite: 2 })]);
        t.expect(t.module.ajouter(p, { id: 1, nom: 'Riz' })).toEqual([{ id: 1, nom: 'Riz', quantite: 3 }]);
        t.expect(p[0].quantite).toBe(2);
      },
    },
    { nom: 'retirer', run: async (t) => { const p = Object.freeze([{ id: 1 }, { id: 2 }]); t.expect(t.module.retirer(p, 1)).toEqual([{ id: 2 }]); } },
    {
      nom: 'changerQuantite',
      run: async (t) => {
        const p = Object.freeze([Object.freeze({ id: 1, quantite: 1 }), Object.freeze({ id: 2, quantite: 1 })]);
        t.expect(t.module.changerQuantite(p, 2, 5)).toEqual([{ id: 1, quantite: 1 }, { id: 2, quantite: 5 }]);
      },
    },
    { nom: 'changerQuantite à 0 enlève la ligne', run: async (t) => { const p = Object.freeze([Object.freeze({ id: 1, quantite: 1 })]); t.expect(t.module.changerQuantite(p, 1, 0)).toEqual([]); } },
    {
      nom: 'changerVille garde le quartier et l\'original',
      run: async (t) => {
        const c = Object.freeze({ nom: 'Awa', adresse: Object.freeze({ ville: 'Man', quartier: 'Centre' }) });
        t.expect(t.module.changerVille(c, 'Abidjan')).toEqual({ nom: 'Awa', adresse: { ville: 'Abidjan', quartier: 'Centre' } });
        t.expect(c.adresse.ville).toBe('Man');
      },
    },
  ],
};

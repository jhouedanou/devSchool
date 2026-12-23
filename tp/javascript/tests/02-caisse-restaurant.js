const garba = { id: 1, nom: 'Garba', prix: 1000, categorie: 'plat' };
const bissap = { id: 6, nom: 'Bissap', prix: 500, categorie: 'boisson' };
const geler = (liste) => Object.freeze(liste.map((l) => Object.freeze({ ...l })));

export default [
  {
    nom: 'ajouter : un nouveau plat, puis le même',
    aide: 'Ne modifie pas le tableau reçu : retourne [...commande, nouvelleLigne] ou commande.map(…).',
    run: async (t) => {
      const { ajouter } = await t.importer('caisse.js');
      const un = ajouter(geler([]), garba);
      t.expect(un).toEqual([{ ...garba, quantite: 1 }]);
      t.expect(ajouter(geler(un), garba)).toEqual([{ ...garba, quantite: 2 }]);
      t.expect(ajouter(geler(un), bissap)).toHaveLength(2);
    },
  },
  {
    nom: 'retirerUn : diminue, puis enlève la ligne',
    run: async (t) => {
      const { retirerUn } = await t.importer('caisse.js');
      t.expect(retirerUn(geler([{ ...garba, quantite: 2 }]), 1)).toEqual([{ ...garba, quantite: 1 }]);
      t.expect(retirerUn(geler([{ ...garba, quantite: 1 }, { ...bissap, quantite: 3 }]), 1)).toEqual([{ ...bissap, quantite: 3 }]);
    },
  },
  {
    nom: 'sousTotal',
    run: async (t) => {
      const { sousTotal } = await t.importer('caisse.js');
      t.expect(sousTotal([{ ...garba, quantite: 2 }, { ...bissap, quantite: 3 }])).toBe(3500);
      t.expect(sousTotal([])).toBe(0);
    },
  },
  {
    nom: 'calculerRemise : les limites comptent',
    aide: 'Teste le plus grand montant en premier.',
    run: async (t) => {
      const { calculerRemise } = await t.importer('caisse.js');
      t.expect(calculerRemise(9999)).toBe(0);
      t.expect(calculerRemise(10000)).toBe(500);
      t.expect(calculerRemise(20000)).toBe(2000);
    },
  },
  {
    nom: 'calculerTotaux',
    run: async (t) => {
      const { calculerTotaux } = await t.importer('caisse.js');
      t.expect(calculerTotaux([{ ...garba, quantite: 2 }, { ...bissap, quantite: 1 }])).toEqual({ sousTotal: 2500, remise: 0, tva: 450, total: 2950 });
      t.expect(calculerTotaux([{ ...garba, quantite: 12 }])).toEqual({ sousTotal: 12000, remise: 600, tva: 2052, total: 13452 });
    },
  },
  {
    nom: 'compterParCategorie',
    run: async (t) => {
      const { compterParCategorie } = await t.importer('caisse.js');
      t.expect(compterParCategorie([{ ...garba, quantite: 2 }, { ...garba, id: 2, quantite: 1 }, { ...bissap, quantite: 1 }])).toEqual({ plat: 3, boisson: 1 });
    },
  },
  {
    nom: 'creerTicket : aligné sur 30 caractères',
    aide: "gauche + droite.padStart(30 - gauche.length) aligne le montant à droite.",
    run: async (t) => {
      const { creerTicket } = await t.importer('caisse.js');
      t.expect(creerTicket([])).toBe('Aucun article');
      const ticket = creerTicket([{ ...garba, quantite: 2 }, { ...bissap, quantite: 1 }]);
      t.expect(ticket).toBe([
        '2 x Garba               2000 F',
        '1 x Bissap               500 F',
        '------------------------------',
        'Sous-total              2500 F',
        'TVA 18 %                 450 F',
        'TOTAL                   2950 F',
      ].join('\n'));
    },
  },
  {
    nom: 'creerTicket : avec une remise',
    run: async (t) => {
      const { creerTicket } = await t.importer('caisse.js');
      const lignes = creerTicket([{ ...garba, quantite: 12 }]).split('\n');
      t.expect(lignes[3]).toBe('Remise                  -600 F');
      t.expect(lignes).toHaveLength(6);
    },
  },
  {
    nom: 'Dans la page : prendre une commande',
    run: async (t) => {
      await t.clic('[data-plat="1"]');
      await t.clic('[data-plat="1"]');
      await t.clic('[data-plat="6"]');
      t.expect(t.textes('#commande span')).toEqual(['2 × Garba', '1 × Bissap']);
      t.expect(t.texte('#ticket')).toContain('2950 F');
      await t.clic('[data-retirer="6"]');
      t.expect(t.textes('#commande span')).toEqual(['2 × Garba']);
    },
  },
];

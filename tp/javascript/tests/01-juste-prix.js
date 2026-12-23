export default [
  {
    nom: 'tirerPrix respecte les bornes',
    aide: 'De 1 à 100, il y a 100 possibilités : max - min + 1.',
    run: async (t) => {
      const { tirerPrix } = await t.importer('jeu.js');
      t.expect(tirerPrix(1, 100, () => 0)).toBe(1);
      t.expect(tirerPrix(1, 100, () => 0.999)).toBe(100);
      t.expect(tirerPrix(10, 20, () => 0.5)).toBe(15);
    },
  },
  {
    nom: 'comparer : plus, moins, gagné',
    aide: "'plus' veut dire : le prix caché est plus grand que l'essai.",
    run: async (t) => {
      const { comparer } = await t.importer('jeu.js');
      t.expect(comparer(50, 20)).toBe('plus');
      t.expect(comparer(50, 80)).toBe('moins');
      t.expect(comparer(50, 50)).toBe('gagné');
    },
  },
  {
    nom: 'comparer : essai invalide',
    run: async (t) => {
      const { comparer } = await t.importer('jeu.js');
      for (const x of [0, 101, -4, NaN]) t.expect(comparer(50, x)).toBe('invalide');
    },
  },
  {
    nom: 'creerMessage',
    aide: 'Attention au « s » : « Encore 1 essai », mais « Encore 3 essais ».',
    run: async (t) => {
      const { creerMessage } = await t.importer('jeu.js');
      t.expect(creerMessage('plus', 3)).toBe("C'est plus ! Encore 3 essais");
      t.expect(creerMessage('moins', 1)).toBe("C'est moins ! Encore 1 essai");
      t.expect(creerMessage('gagné', 2)).toBe('Gagné !');
      t.expect(creerMessage('invalide', 2)).toBe('Donne un nombre entre 1 et 100');
    },
  },
  {
    nom: 'etatPartie',
    aide: 'Une partie gagnée au 7e essai est gagnée, pas perdue.',
    run: async (t) => {
      const { etatPartie } = await t.importer('jeu.js');
      t.expect(etatPartie([], 50)).toBe('en cours');
      t.expect(etatPartie([10, 50], 50)).toBe('gagnée');
      t.expect(etatPartie([1, 2, 3, 4, 5, 6, 7], 50)).toBe('perdue');
      t.expect(etatPartie([1, 2, 3, 4, 5, 6, 50], 50)).toBe('gagnée');
    },
  },
  {
    nom: 'Dans la page : on peut jouer et gagner',
    run: async (t) => {
      // Recherche par moitié : on trouve toujours en 7 essais au plus.
      let bas = 1; let haut = 100;
      for (let i = 0; i < 7; i++) {
        const essai = Math.floor((bas + haut) / 2);
        await t.saisir('[name="essai"]', String(essai));
        await t.envoyer('form');
        const m = t.texte('#message');
        if (m === 'Gagné !') break;
        if (m.startsWith("C'est plus")) bas = essai + 1; else haut = essai - 1;
      }
      t.expect(t.texte('#message')).toBe('Gagné !');
      t.expect(t.visible('#rejouer')).toBe(true);
    },
  },
  {
    nom: 'Dans la page : un essai invalide ne compte pas',
    run: async (t) => {
      await t.saisir('[name="essai"]', '500');
      await t.envoyer('form');
      t.expect(t.texte('#message')).toBe('Donne un nombre entre 1 et 100');
      t.expect(t.texte('#restants')).toBe('7');
    },
  },
];

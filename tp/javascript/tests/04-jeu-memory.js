const sansMelange = (l) => l;
const nouveau = async (t, symboles = ['A', 'B']) => {
  const { JeuMemory } = await t.importer('jeu.js');
  return new JeuMemory(symboles, sansMelange);
};

// Joue dans la page en se souvenant des symboles vus. Rend les ids regroupés par symbole.
async function explorer(t) {
  const parSymbole = {};
  const n = t.tous('.carte').length;
  t.expect(n).toBe(12);
  for (let id = 0; id < n; id++) {
    const carte = () => t.un(`.carte[data-id="${id}"]`);
    if (carte().classList.contains('trouvee')) continue;
    await t.attendre(() => t.expect(t.tous('.carte.visible').length).toBeLessThan(2));
    await t.clic(carte());
    (parSymbole[carte().textContent] ??= []).push(id);
  }
  await t.attendre(() => t.expect(t.tous('.carte.visible').length).toBeLessThan(2));
  return parSymbole;
}

export default [
  {
    nom: 'jeu.js : crée deux cartes par symbole, toutes cachées',
    aide: 'melange([...symboles, ...symboles]).map((symbole, id) => ({ … }))',
    run: async (t) => {
      const jeu = await nouveau(t);
      t.expect(jeu.cartes).toEqual([
        { id: 0, symbole: 'A', etat: 'cachée' }, { id: 1, symbole: 'B', etat: 'cachée' },
        { id: 2, symbole: 'A', etat: 'cachée' }, { id: 3, symbole: 'B', etat: 'cachée' },
      ]);
      t.expect(jeu.coups).toBe(0);
    },
  },
  {
    nom: 'jeu.js : trouver une paire',
    run: async (t) => {
      const jeu = await nouveau(t);
      t.expect(jeu.retourner(0)).toBe('première');
      t.expect(jeu.coups).toBe(0);
      t.expect(jeu.retourner(2)).toBe('paire');
      t.expect(jeu.cartes[0].etat).toBe('trouvée');
      t.expect(jeu.cartes[2].etat).toBe('trouvée');
      t.expect(jeu.coups).toBe(1);
    },
  },
  {
    nom: 'jeu.js : un coup raté, puis cacher',
    run: async (t) => {
      const jeu = await nouveau(t);
      jeu.retourner(0);
      t.expect(jeu.retourner(1)).toBe('ratée');
      t.expect(jeu.visibles.map((c) => c.id)).toEqual([0, 1]);
      jeu.cacherVisibles();
      t.expect(jeu.visibles).toHaveLength(0);
      t.expect(jeu.coups).toBe(1);
    },
  },
  {
    nom: 'jeu.js : ignore les clics impossibles',
    aide: 'Même carte deux fois, carte déjà trouvée, ou troisième carte.',
    run: async (t) => {
      const jeu = await nouveau(t, ['A', 'B', 'C']);
      jeu.retourner(0);
      t.expect(jeu.retourner(0)).toBe('ignorée');
      jeu.retourner(1);
      t.expect(jeu.retourner(2)).toBe('ignorée');
      jeu.cacherVisibles();
      jeu.retourner(0); jeu.retourner(3);
      t.expect(jeu.retourner(0)).toBe('ignorée');
      t.expect(jeu.coups).toBe(2);
    },
  },
  {
    nom: 'jeu.js : gagner',
    run: async (t) => {
      const jeu = await nouveau(t);
      t.expect(jeu.gagne).toBe(false);
      [0, 2, 1, 3].forEach((id) => jeu.retourner(id));
      t.expect(jeu.gagne).toBe(true);
    },
  },
  {
    nom: 'Page : 12 cartes cachées, et une carte se retourne',
    run: async (t) => {
      t.expect(t.textes('.carte')).toEqual(Array(12).fill('?'));
      await t.clic('.carte[data-id="0"]');
      t.expect(t.texte('.carte[data-id="0"]')).not.toBe('?');
      t.expect(t.un('.carte[data-id="0"]').classList.contains('visible')).toBe(true);
    },
  },
  {
    nom: 'Page : après un coup raté, les cartes se cachent toutes seules',
    aide: "Si retourner() donne 'ratée' : setTimeout(() => { jeu.cacherVisibles(); afficher() }, DELAI)",
    run: async (t) => {
      await t.clic('.carte[data-id="0"]');
      const premier = t.texte('.carte[data-id="0"]');
      t.expect(premier).not.toBe('?');
      for (let id = 1; id < 12; id++) {
        await t.clic(`.carte[data-id="${id}"]`);
        if (t.texte(`.carte[data-id="${id}"]`) !== premier) {
          t.expect(t.tous('.carte.visible')).toHaveLength(2);
          await t.attendre(() => t.expect(t.tous('.carte.visible')).toHaveLength(0));
          return;
        }
        await t.clic('.carte:not(.trouvee)');
      }
    },
  },
  {
    nom: 'Page : jouer une partie entière et gagner',
    run: async (t) => {
      const paires = await explorer(t);
      for (const [a, b] of Object.values(paires)) {
        if (t.un(`.carte[data-id="${a}"]`).classList.contains('trouvee')) continue;
        await t.clic(`.carte[data-id="${a}"]`);
        await t.clic(`.carte[data-id="${b}"]`);
      }
      t.expect(t.tous('.carte.trouvee')).toHaveLength(12);
      t.expect(t.visible('#victoire')).toBe(true);
      t.expect(t.texte('#victoire')).toBe(`Gagné en ${t.texte('#coups')} coups !`);
      await t.clic('#rejouer');
      t.expect(t.visible('#victoire')).toBe(false);
      t.expect(t.texte('#coups')).toBe('0');
    },
  },
];

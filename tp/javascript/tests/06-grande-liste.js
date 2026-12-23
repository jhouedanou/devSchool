const sansEspaceSpecial = (s) => s.replace(/\s/g, ' ');

export default [
  {
    nom: 'outils.js : fenetreVisible',
    run: async (t) => {
      const { fenetreVisible } = await t.importer('outils.js');
      const base = { hauteur: 400, hauteurLigne: 40, total: 20000, marge: 2 };
      t.expect(fenetreVisible({ ...base, defilement: 400 })).toEqual({ debut: 8, fin: 22 });
      t.expect(fenetreVisible({ ...base, defilement: 0 })).toEqual({ debut: 0, fin: 12 });
      t.expect(fenetreVisible({ ...base, defilement: 410 })).toEqual({ debut: 8, fin: 23 });
    },
  },
  {
    nom: 'outils.js : fenetreVisible reste dans la liste',
    aide: 'Math.max(0, …) pour debut, Math.min(total, …) pour fin.',
    run: async (t) => {
      const { fenetreVisible } = await t.importer('outils.js');
      t.expect(fenetreVisible({ defilement: 799600, hauteur: 400, hauteurLigne: 40, total: 20000, marge: 5 })).toEqual({ debut: 19985, fin: 20000 });
      t.expect(fenetreVisible({ defilement: 0, hauteur: 400, hauteurLigne: 40, total: 3, marge: 5 })).toEqual({ debut: 0, fin: 3 });
    },
  },
  {
    nom: 'outils.js : la recherche ignore accents et majuscules',
    run: async (t) => {
      const { creerRecherche } = await t.importer('outils.js');
      const c = [{ nom: 'Awa Koné', ville: 'Bouaké' }, { nom: 'Yao Koné', ville: 'Man' }, { nom: 'Awa Yapi', ville: 'Man' }];
      const chercher = creerRecherche(c);
      t.expect(chercher('KONE')).toEqual([c[0], c[1]]);
      t.expect(chercher('  kone   bouake ')).toEqual([c[0]]);
      t.expect(chercher('')).toHaveLength(3);
      t.expect(chercher('zzz')).toEqual([]);
    },
  },
  {
    nom: 'outils.js : 30 recherches sur 20 000 clients en moins de 700 ms',
    aide: 'Normalise les textes une seule fois, dans creerRecherche, pas dans chercher.',
    run: async (t) => {
      const { creerRecherche } = await t.importer('outils.js');
      const { creerClients } = await t.importer('donnees.js');
      const chercher = creerRecherche(creerClients());
      const debut = performance.now();
      let trouves = [];
      for (let i = 0; i < 30; i++) trouves = chercher('yao bouake');
      const duree = performance.now() - debut;
      t.expect(trouves.length).toBe(500);
      t.expect(Math.round(duree)).toBeLessThan(700);
    },
  },
  {
    nom: 'Page : peu de lignes dans la page, mais toute la hauteur',
    aide: "espace.style.height = `${resultats.length * HAUTEUR_LIGNE}px`",
    run: async (t) => {
      const lignes = t.tous('.ligne').length;
      t.expect(lignes).toBeGreaterThan(9);
      t.expect(lignes).toBeLessThan(40);
      t.expect(t.un('#cadre').scrollHeight).toBe(800000);
      t.expect(sansEspaceSpecial(t.texte('#compte'))).toBe('20 000 clients');
    },
  },
  {
    nom: 'Page : le défilement montre les bonnes lignes',
    aide: 'Les lignes visibles ont leur vraie place : translateY(index × 40).',
    run: async (t) => {
      t.un('#cadre').scrollTop = 400000; // ligne 10 001
      await t.attendre(() => {
        const cadre = t.un('#cadre').getBoundingClientRect();
        const ligne = t.tous('.ligne').find((l) => Math.abs(l.getBoundingClientRect().top - cadre.top) < 3);
        t.expect(ligne?.firstElementChild.textContent.endsWith(' 10001')).toBe(true);
      });
      t.expect(t.tous('.ligne').length).toBeLessThan(40);
    },
  },
  {
    nom: 'Page : aller tout en bas affiche le dernier client',
    run: async (t) => {
      t.un('#cadre').scrollTop = 999999;
      await t.attendre(() => t.expect(t.textes('.ligne span:first-child').at(-1).endsWith(' 20000')).toBe(true));
    },
  },
  {
    nom: 'Page : la recherche filtre et revient en haut',
    run: async (t) => {
      t.un('#cadre').scrollTop = 400000;
      await t.pause(60);
      await t.saisir('#recherche', 'yao bouake');
      await t.attendre(() => t.expect(sansEspaceSpecial(t.texte('#compte'))).toBe('500 clients'));
      t.expect(t.un('#cadre').scrollTop).toBe(0);
      t.expect(t.un('#cadre').scrollHeight).toBe(20000);
      t.expect(t.textes('.ligne span:last-child').every((v) => v === 'Bouaké')).toBe(true);
    },
  },
];

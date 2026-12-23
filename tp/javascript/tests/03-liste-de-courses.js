const ajouterDansPage = async (t, ...noms) => {
  for (const nom of noms) {
    await t.saisir('[name="nom"]', nom);
    await t.envoyer('form');
  }
};

export default [
  {
    nom: 'liste.js : ajouter',
    aide: 'Pour l\'id : Math.max(0, ...articles.map((a) => a.id)) + 1',
    run: async (t) => {
      const { ajouter } = await t.importer('liste.js');
      const a = ajouter(Object.freeze([]), '  Riz ');
      t.expect(a).toEqual([{ id: 1, nom: 'Riz', achete: false }]);
      t.expect(ajouter([{ id: 7, nom: 'Riz', achete: false }], 'Sel')[1].id).toBe(8);
    },
  },
  {
    nom: 'liste.js : ajouter refuse un nom vide ou en double',
    run: async (t) => {
      const { ajouter } = await t.importer('liste.js');
      t.expect(() => ajouter([], '   ')).toThrow('Écris un article');
      t.expect(() => ajouter([{ id: 1, nom: 'Riz', achete: false }], 'RIZ')).toThrow('Déjà dans la liste');
    },
  },
  {
    nom: 'liste.js : basculer et supprimer, sans modifier l\'original',
    run: async (t) => {
      const { basculer, supprimer } = await t.importer('liste.js');
      const a = Object.freeze([Object.freeze({ id: 1, nom: 'Riz', achete: false }), Object.freeze({ id: 2, nom: 'Sel', achete: true })]);
      t.expect(basculer(a, 1)[0].achete).toBe(true);
      t.expect(basculer(a, 2)[1].achete).toBe(false);
      t.expect(supprimer(a, 1)).toEqual([a[1]]);
    },
  },
  {
    nom: 'liste.js : filtrer et resumer',
    run: async (t) => {
      const { filtrer, resumer } = await t.importer('liste.js');
      const a = [{ id: 1, achete: false }, { id: 2, achete: true }, { id: 3, achete: false }];
      t.expect(filtrer(a, 'a-acheter').map((x) => x.id)).toEqual([1, 3]);
      t.expect(filtrer(a, 'achete').map((x) => x.id)).toEqual([2]);
      t.expect(filtrer(a, 'tout')).toHaveLength(3);
      t.expect(resumer(a)).toBe('2 articles à acheter');
      t.expect(resumer([a[0]])).toBe('1 article à acheter');
      t.expect(resumer([a[1]])).toBe('Tout est acheté');
    },
  },
  {
    nom: 'Page : ajouter un article et vider le champ',
    aide: "Dans l'écouteur submit : event.preventDefault(), puis changer(ajouter(articles, …)).",
    run: async (t) => {
      await ajouterDansPage(t, 'Riz', 'Huile');
      t.expect(t.textes('#liste label')).toEqual(['Riz', 'Huile']);
      t.expect(t.un('[name="nom"]').value).toBe('');
      t.expect(t.texte('#resume')).toBe('2 articles à acheter');
    },
  },
  {
    nom: "Page : affiche l'erreur, puis l'efface",
    run: async (t) => {
      await ajouterDansPage(t, '  ');
      t.expect(t.texte('#erreur')).toBe('Écris un article');
      await ajouterDansPage(t, 'Riz');
      t.expect(t.texte('#erreur')).toBe('');
    },
  },
  {
    nom: 'Page : cocher et supprimer',
    aide: 'dataset.id est un texte : convertis avec Number().',
    run: async (t) => {
      await ajouterDansPage(t, 'Riz', 'Huile');
      await t.clic('#liste li input');
      t.expect(t.un('#liste li').classList.contains('achete')).toBe(true);
      t.expect(t.texte('#resume')).toBe('1 article à acheter');
      await t.clic('#liste li [data-action="supprimer"]');
      t.expect(t.textes('#liste label')).toEqual(['Huile']);
    },
  },
  {
    nom: 'Page : filtres et bouton « Enlever »',
    run: async (t) => {
      t.expect(t.visible('#vider')).toBe(false);
      await ajouterDansPage(t, 'Riz', 'Huile');
      await t.clic('#liste li input');
      await t.clic('[data-filtre="a-acheter"]');
      t.expect(t.textes('#liste label')).toEqual(['Huile']);
      t.expect(t.un('[data-filtre="a-acheter"]').classList.contains('actif')).toBe(true);
      t.expect(t.un('[data-filtre="tout"]').classList.contains('actif')).toBe(false);
      await t.clic('[data-filtre="tout"]');
      await t.clic('#vider');
      t.expect(t.textes('#liste label')).toEqual(['Huile']);
      t.expect(t.visible('#vider')).toBe(false);
    },
  },
  {
    nom: 'Page : la liste revient après un rechargement',
    aide: 'JSON.stringify pour écrire, JSON.parse pour lire.',
    run: async (t) => {
      await ajouterDansPage(t, 'Riz', 'Huile');
      await t.clic('#liste li input');
      await t.recharger();
      t.expect(t.textes('#liste label')).toEqual(['Riz', 'Huile']);
      t.expect(t.un('#liste li').classList.contains('achete')).toBe(true);
    },
  },
  {
    nom: 'Page : une sauvegarde abîmée ne casse rien',
    aide: 'Entoure JSON.parse avec try / catch dans lire().',
    run: async (t) => {
      await ajouterDansPage(t, 'Riz');
      t.fenetre.localStorage.setItem('courses', '{{{ abîmé');
      await t.recharger();
      t.expect(t.textes('#liste label')).toEqual([]);
      await ajouterDansPage(t, 'Sel');
      t.expect(t.textes('#liste label')).toEqual(['Sel']);
    },
  },
  {
    nom: 'Page : un nom avec du HTML reste du texte',
    aide: 'Utilise textContent ou append(texte), pas innerHTML.',
    run: async (t) => {
      await ajouterDansPage(t, '<b>Riz</b>');
      t.expect(t.textes('#liste label')).toEqual(['<b>Riz</b>']);
    },
  },
];

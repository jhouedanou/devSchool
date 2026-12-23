const noms = (t) => t.textes('#produits li span');
const pret = (t) => t.attendre(() => { t.expect(t.tous('#produits li').length).toBeGreaterThan(0); t.expect(t.texte('#etat')).toBe(''); });

export default [
  {
    nom: 'api.js : lister et créer',
    aide: 'new URLSearchParams({ q, tri, page, limite: 5 })',
    run: async (t) => {
      const { listerProduits, creerProduit } = await t.importer('api.js');
      const r = await listerProduits({ q: 'jus', tri: 'nom', page: 1 });
      t.expect(r.total).toBe(2);
      const cree = await creerProduit({ nom: 'Miel', prix: 3500 });
      t.expect(cree.id).toBe(25);
    },
  },
  {
    nom: 'api.js : une ErreurApi avec le statut et les détails',
    run: async (t) => {
      const { creerProduit, supprimerProduit } = await t.importer('api.js');
      let e = null;
      try { await creerProduit({ nom: '', prix: 100 }); } catch (x) { e = x; }
      t.expect(e?.statut).toBe(422);
      t.expect(e.erreurs.nom).toBe('Le nom est obligatoire.');
      t.expect(await supprimerProduit(4)).toBeNull();
    },
  },
  {
    nom: 'Page : affiche « Chargement… », puis 5 produits',
    run: async (t) => {
      await pret(t);
      await t.clic('#suivant');
      t.expect(t.texte('#etat')).toBe('Chargement…');
      await pret(t);
      t.expect(noms(t)).toHaveLength(5);
      t.expect(t.texte('#page')).toBe('Page 2 / 5');
    },
  },
  {
    nom: 'Page : boutons désactivés aux deux bouts',
    run: async (t) => {
      await pret(t);
      t.expect(t.un('#precedent').disabled).toBe(true);
      for (let i = 2; i <= 5; i++) {
        await t.clic('#suivant');
        await t.attendre(() => t.expect(t.texte('#page')).toBe(`Page ${i} / 5`));
      }
      t.expect(t.un('#suivant').disabled).toBe(true);
      t.expect(t.un('#precedent').disabled).toBe(false);
    },
  },
  {
    nom: 'Page : trier par prix revient à la page 1',
    run: async (t) => {
      await pret(t);
      await t.clic('#suivant');
      await t.saisir('#tri', '-prix');
      await t.attendre(() => t.expect(noms(t)[0]).toBe('Casque audio'));
      t.expect(t.texte('#page')).toBe('Page 1 / 5');
    },
  },
  {
    nom: 'Page : la recherche attend la fin de la frappe',
    aide: 'Un debounce de 300 ms, créé une seule fois.',
    run: async (t) => {
      await pret(t);
      const avant = t.appels().length;
      for (const mot of ['j', 'ju', 'jus']) await t.saisir('#recherche', mot);
      await t.attendre(() => t.expect(noms(t)).toEqual(['Jus de bissap', 'Jus de gingembre']));
      t.expect(t.appels().length - avant).toBe(1);
    },
  },
  {
    nom: 'Page : aucun résultat',
    run: async (t) => {
      await pret(t);
      await t.saisir('#recherche', 'zzz');
      await t.attendre(() => t.expect(t.texte('#etat')).toBe('Aucun produit'));
    },
  },
  {
    nom: 'Page : une vieille réponse ne remplace pas la nouvelle',
    aide: 'Annule la requête précédente avec controleur.abort() et passe signal à fetch.',
    run: async (t) => {
      await pret(t);
      const vrai = t.fenetre.fetch;
      let n = 0;
      // La première requête répond en dernier.
      t.fenetre.fetch = async (url, options) => {
        const lente = n++ === 0;
        const r = await vrai(url, { ...options, signal: undefined });
        if (lente) await new Promise((ok) => setTimeout(ok, 250));
        if (options?.signal?.aborted) throw new DOMException('annulée', 'AbortError');
        return r;
      };
      await t.saisir('#tri', 'prix');
      await t.saisir('#tri', '-prix');
      await t.pause(450);
      t.expect(noms(t)[0]).toBe('Casque audio');
      t.expect(t.texte('#etat')).toBe('');
    },
  },
  {
    nom: 'Page : panne du serveur, puis « Réessayer »',
    run: async (t) => {
      await pret(t);
      t.expect(t.visible('#reessayer')).toBe(false);
      t.panne();
      await t.clic('#suivant');
      await t.attendre(() => t.expect(t.texte('#etat')).toBe('Impossible de charger les produits'));
      t.expect(t.visible('#reessayer')).toBe(true);
      t.panne(false);
      await t.clic('#reessayer');
      await pret(t);
      t.expect(t.visible('#reessayer')).toBe(false);
    },
  },
  {
    nom: 'Page : suppression optimiste',
    aide: 'Change l\'écran AVANT le await.',
    run: async (t) => {
      await pret(t);
      const premier = noms(t)[0];
      await t.clic('#produits li [data-action="supprimer"]');
      t.expect(noms(t)).not.toContain(premier);
      await t.attendre(() => t.expect(t.appels().some((a) => a.method === 'DELETE')).toBe(true));
    },
  },
  {
    nom: 'Page : la ligne revient si la suppression échoue',
    run: async (t) => {
      await pret(t);
      const avant = noms(t);
      t.panne();
      await t.clic('#produits li [data-action="supprimer"]');
      await t.attendre(() => t.expect(t.texte('#etat')).toBe('Suppression impossible'));
      t.expect(noms(t)).toEqual(avant);
    },
  },
  {
    nom: 'Page : ajouter un produit',
    aide: "Le prix du formulaire est un texte : Number(prix).",
    run: async (t) => {
      await pret(t);
      await t.saisir('#ajout [name="nom"]', 'Aaa premier');
      await t.saisir('#ajout [name="prix"]', '900');
      await t.envoyer('#ajout');
      await t.attendre(() => t.expect(noms(t)[0]).toBe('Aaa premier'));
      t.expect(t.un('#ajout [name="nom"]').value).toBe('');
    },
  },
  {
    nom: 'Page : erreurs du formulaire sous chaque champ',
    run: async (t) => {
      await pret(t);
      await t.saisir('#ajout [name="nom"]', '');
      await t.saisir('#ajout [name="prix"]', '-5');
      await t.envoyer('#ajout');
      await t.attendre(() => t.expect(t.texte('[data-erreur="nom"]')).toBe('Le nom est obligatoire.'));
      t.expect(t.texte('[data-erreur="prix"]')).toBe('Le prix doit être un nombre positif.');
    },
  },
];

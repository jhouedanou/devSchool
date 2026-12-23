export default {
  id: '17-client-api',
  titre: "Écrire un client d'API",
  type: 'js',
  consigne: `Écris un petit client pour \`/api/produits\`.

1. \`requete(url, options)\` : la base de tout le reste.
   - \`options.method\` vaut \`'GET'\` par défaut ;
   - si \`options.corps\` existe, envoie-le en JSON avec l'en-tête \`Content-Type: application/json\` ;
   - pour un statut 204, retourne \`null\` ;
   - si \`reponse.ok\` est faux, lève une \`Error\` avec le \`message\` envoyé par le serveur, et ajoute \`erreur.statut\` ;
   - sinon, retourne le JSON.
2. \`listerProduits({ q, page })\` : \`GET /api/produits?q=…&page=…\`. Utilise \`URLSearchParams\`.
3. \`creerProduit(produit)\` : \`POST /api/produits\`.
4. \`changerPrix(id, prix)\` : \`PATCH /api/produits/:id\`.
5. \`supprimerProduit(id)\` : \`DELETE /api/produits/:id\`.`,
  depart: `export async function requete(url, { method = 'GET', corps } = {}) {
  const reponse = await fetch(url)
  return reponse.json()
}

export function listerProduits({ q = '', page = 1 } = {}) {
}

export function creerProduit(produit) {
}

export function changerPrix(id, prix) {
}

export function supprimerProduit(id) {
}
`,
  solution: `export async function requete(url, { method = 'GET', corps } = {}) {
  const reponse = await fetch(url, {
    method,
    headers: corps ? { 'Content-Type': 'application/json' } : {},
    body: corps ? JSON.stringify(corps) : undefined,
  })
  if (reponse.status === 204) return null

  const donnees = await reponse.json()
  if (!reponse.ok) {
    const erreur = new Error(donnees.message)
    erreur.statut = reponse.status
    throw erreur
  }
  return donnees
}

export function listerProduits({ q = '', page = 1 } = {}) {
  const params = new URLSearchParams({ q, page })
  return requete(\`/api/produits?\${params}\`)
}

export function creerProduit(produit) {
  return requete('/api/produits', { method: 'POST', corps: produit })
}

export function changerPrix(id, prix) {
  return requete(\`/api/produits/\${id}\`, { method: 'PATCH', corps: { prix } })
}

export function supprimerProduit(id) {
  return requete(\`/api/produits/\${id}\`, { method: 'DELETE' })
}
`,
  indices: [
    'fetch(url, { method, headers, body }) : le corps passe par JSON.stringify.',
    'Teste le statut 204 avant de lire le JSON.',
    'const erreur = new Error(donnees.message); erreur.statut = reponse.status; throw erreur',
    'Les quatre autres fonctions tiennent en une ligne : elles appellent requete(). N\'oublie pas return.',
  ],
  tests: [
    { nom: 'requete lit du JSON', run: async (t) => { t.api(); t.expect((await t.module.requete('/api/produits/1')).id).toBe(1); } },
    {
      nom: "requete lève l'erreur du serveur, avec le statut",
      run: async (t) => {
        t.api(); let e = null;
        try { await t.module.requete('/api/produits/999'); } catch (x) { e = x; }
        t.expect(e).toBeInstanceOf(Error); t.expect(e.message).toBe('Élément 999 introuvable.'); t.expect(e.statut).toBe(404);
      },
    },
    {
      nom: 'listerProduits envoie la recherche et la page',
      aide: 'Avec URLSearchParams, les espaces et les accents sont gérés pour toi.',
      run: async (t) => {
        const appels = t.api();
        const r = await t.module.listerProduits({ q: 'jus de', page: 1 });
        t.expect(r.total).toBe(2);
        const url = new URL(appels[0].url, 'http://x');
        t.expect(url.searchParams.get('q')).toBe('jus de'); t.expect(url.searchParams.get('page')).toBe('1');
      },
    },
    {
      nom: 'creerProduit envoie du JSON en POST',
      run: async (t) => {
        const appels = t.api();
        const r = await t.module.creerProduit({ nom: 'Miel', prix: 3500 });
        t.expect(r.id).toBeGreaterThan(20);
        t.expect(appels[0].method).toBe('POST'); t.expect(appels[0].json).toEqual({ nom: 'Miel', prix: 3500 });
        t.expect(appels[0].headers['content-type']).toContain('application/json');
      },
    },
    { nom: 'changerPrix ne change que le prix', run: async (t) => { t.api(); const avant = await t.module.requete('/api/produits/1'); const r = await t.module.changerPrix(1, 1234); t.expect(r.prix).toBe(1234); t.expect(r.nom).toBe(avant.nom); } },
    { nom: 'supprimerProduit gère le statut 204', aide: 'Un 204 n\'a pas de corps : ne lis pas le JSON.', run: async (t) => { const appels = t.api(); t.expect(await t.module.supprimerProduit(3)).toBeNull(); t.expect(appels[0].method).toBe('DELETE'); } },
  ],
};

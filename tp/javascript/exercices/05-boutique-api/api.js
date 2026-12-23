// Le client d'API. Il ne connaît pas la page.

/** Une erreur envoyée par le serveur : elle garde le statut et les détails. */
export class ErreurApi extends Error {
  constructor(statut, donnees) {
    super(donnees?.message ?? `Erreur ${statut}`)
    this.name = 'ErreurApi'
    this.statut = statut
    this.erreurs = donnees?.erreurs ?? {}
  }
}

/**
 * La base de toutes les requêtes.
 * - envoie « corps » en JSON s'il existe
 * - 204 → null
 * - pas ok → lève une ErreurApi
 */
async function requete(url, { method = 'GET', corps, signal } = {}) {
  // TODO 1
}

/** GET /api/produits?q=…&tri=…&page=…&limite=5 → { donnees, total, page, pages } */
export function listerProduits({ q, tri, page }, signal) {
  // TODO 2 : URLSearchParams
}

/** POST /api/produits */
export function creerProduit(produit) {
  // TODO 3
}

/** DELETE /api/produits/:id */
export function supprimerProduit(id) {
  // TODO 4
}

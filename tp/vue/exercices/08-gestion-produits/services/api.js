// Le client d'API. Il ne connaît ni Vue, ni Pinia.

export class ErreurApi extends Error {
  constructor(statut, donnees) {
    super(donnees?.message ?? `Erreur ${statut}`)
    this.name = 'ErreurApi'
    this.statut = statut
    this.erreurs = donnees?.erreurs ?? {} // { nom: '…', prix: '…' } pour un 422
  }
}

/**
 * Envoie une requête et retourne le JSON.
 * - corps : envoyé en JSON s'il existe
 * - 204 : retourne null
 * - statut d'erreur : lève une ErreurApi
 */
export async function requete(url, { method = 'GET', corps, signal } = {}) {
  // TODO 1
}

export const apiProduits = {
  /** GET /api/produits?q=…&tri=…&page=…&limite=… → { donnees, total, page, pages } */
  lister(filtres, signal) {
    // TODO 2 : URLSearchParams
  },
  creer(produit) {
    // TODO 3 : POST
  },
  modifier(id, changements) {
    // TODO 4 : PATCH
  },
  supprimer(id) {
    // TODO 5 : DELETE
  },
}

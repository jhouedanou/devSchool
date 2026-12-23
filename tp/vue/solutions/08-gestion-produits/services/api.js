// Le client d'API. Il ne connaît ni Vue, ni Pinia.

export class ErreurApi extends Error {
  constructor(statut, donnees) {
    super(donnees?.message ?? `Erreur ${statut}`)
    this.name = 'ErreurApi'
    this.statut = statut
    this.erreurs = donnees?.erreurs ?? {}
  }
}

export async function requete(url, { method = 'GET', corps, signal } = {}) {
  const reponse = await fetch(url, {
    method,
    signal,
    headers: corps ? { 'Content-Type': 'application/json' } : {},
    body: corps ? JSON.stringify(corps) : undefined,
  })
  if (reponse.status === 204) return null
  const donnees = await reponse.json().catch(() => null)
  if (!reponse.ok) throw new ErreurApi(reponse.status, donnees)
  return donnees
}

export const apiProduits = {
  lister(filtres, signal) {
    return requete(`/api/produits?${new URLSearchParams(filtres)}`, { signal })
  },
  creer(produit) {
    return requete('/api/produits', { method: 'POST', corps: produit })
  },
  modifier(id, changements) {
    return requete(`/api/produits/${id}`, { method: 'PATCH', corps: changements })
  },
  supprimer(id) {
    return requete(`/api/produits/${id}`, { method: 'DELETE' })
  },
}

// Le client d'API. Il ne connaît pas la page.

export class ErreurApi extends Error {
  constructor(statut, donnees) {
    super(donnees?.message ?? `Erreur ${statut}`)
    this.name = 'ErreurApi'
    this.statut = statut
    this.erreurs = donnees?.erreurs ?? {}
  }
}

async function requete(url, { method = 'GET', corps, signal } = {}) {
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

export function listerProduits({ q, tri, page }, signal) {
  const params = new URLSearchParams({ q, tri, page, limite: 5 })
  return requete(`/api/produits?${params}`, { signal })
}

export function creerProduit(produit) {
  return requete('/api/produits', { method: 'POST', corps: produit })
}

export function supprimerProduit(id) {
  return requete(`/api/produits/${id}`, { method: 'DELETE' })
}

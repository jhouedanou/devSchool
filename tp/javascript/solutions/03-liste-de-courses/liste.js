// La logique, sans aucune ligne qui parle de la page.

export function ajouter(articles, nom) {
  const propre = nom.trim()
  if (propre === '') throw new Error('Écris un article')
  if (articles.some((a) => a.nom.toLowerCase() === propre.toLowerCase())) {
    throw new Error('Déjà dans la liste')
  }
  const id = Math.max(0, ...articles.map((a) => a.id)) + 1
  return [...articles, { id, nom: propre, achete: false }]
}

export function basculer(articles, id) {
  return articles.map((a) => (a.id === id ? { ...a, achete: !a.achete } : a))
}

export function supprimer(articles, id) {
  return articles.filter((a) => a.id !== id)
}

export function filtrer(articles, filtre) {
  if (filtre === 'a-acheter') return articles.filter((a) => !a.achete)
  if (filtre === 'achete') return articles.filter((a) => a.achete)
  return articles
}

export function resumer(articles) {
  const reste = articles.filter((a) => !a.achete).length
  if (reste === 0) return 'Tout est acheté'
  return `${reste} ${reste > 1 ? 'articles' : 'article'} à acheter`
}

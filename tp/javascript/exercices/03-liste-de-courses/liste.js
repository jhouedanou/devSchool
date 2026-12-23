// La logique, sans aucune ligne qui parle de la page.
// Un article : { id: 1, nom: 'Riz', achete: false }

/**
 * Ajoute un article. Enlève les espaces autour du nom.
 * Lève une Error si le nom est vide : « Écris un article »
 * ou s'il est déjà dans la liste, sans tenir compte des majuscules : « Déjà dans la liste »
 * L'id est le plus grand id de la liste + 1.
 */
export function ajouter(articles, nom) {
  // TODO 1
  return articles
}

/** Coche ou décoche un article. */
export function basculer(articles, id) {
  // TODO 2
  return articles
}

/** Supprime un article. */
export function supprimer(articles, id) {
  // TODO 3
  return articles
}

/** filtre : 'tout', 'a-acheter' ou 'achete'. */
export function filtrer(articles, filtre) {
  // TODO 4
  return articles
}

/** « 2 articles à acheter », « 1 article à acheter » ou « Tout est acheté ». */
export function resumer(articles) {
  // TODO 5
  return ''
}

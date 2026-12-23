// Les calculs, sans la page.

/** Minuscules et sans accents : « Bouaké » → « bouake ». */
export function normaliser(texte) {
  return texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

/**
 * Prépare la recherche UNE SEULE FOIS : normalise le texte de chaque client.
 * Retourne une fonction chercher(texte) → les clients trouvés.
 *
 *   const chercher = creerRecherche(clients)
 *   chercher('kone bouake')  → tous les mots doivent être présents (nom ou ville)
 *   chercher('')             → tous les clients
 */
export function creerRecherche(clients) {
  // TODO 1 : prépare un tableau de textes normalisés, au même index que clients
  return (texte) => clients
}

/**
 * Quelles lignes faut-il afficher ? Retourne { debut, fin }, fin NON compris.
 * marge : quelques lignes en plus, au-dessus et en dessous, pour un défilement sans trou.
 *
 *   fenetreVisible({ defilement: 400, hauteur: 400, hauteurLigne: 40, total: 20000, marge: 2 })
 *   → { debut: 8, fin: 22 }
 *
 * debut ne descend pas sous 0, fin ne dépasse pas total.
 */
export function fenetreVisible({ defilement, hauteur, hauteurLigne, total, marge = 5 }) {
  // TODO 2 : première ligne visible = Math.floor(defilement / hauteurLigne)
  //          dernière ligne visible = Math.ceil((defilement + hauteur) / hauteurLigne)
  return { debut: 0, fin: total }
}

/** Le debounce de la leçon 19. */
export function debounce(fn, delai) {
  // TODO 3
  return fn
}

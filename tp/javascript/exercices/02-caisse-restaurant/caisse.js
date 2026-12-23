// Tous les calculs de la caisse. C'est ton travail !
//
// Une commande est un tableau de lignes :
//   [{ id: 1, nom: 'Garba', prix: 1000, categorie: 'plat', quantite: 2 }]
//
// Règle d'or : ne modifie JAMAIS le tableau reçu. Retourne un nouveau tableau.

/** Ajoute un plat. S'il est déjà là, augmente sa quantité de 1. */
export function ajouter(commande, plat) {
  // TODO 1
  return commande
}

/** Enlève 1 à la quantité. À 0, la ligne disparaît. */
export function retirerUn(commande, id) {
  // TODO 2
  return commande
}

/** La somme des prix × quantités. */
export function sousTotal(commande) {
  // TODO 3
  return 0
}

/**
 * La remise en francs :
 *   20 000 F ou plus → 10 % ; 10 000 F ou plus → 5 % ; sinon 0.
 */
export function calculerRemise(montant) {
  // TODO 4
  return 0
}

/**
 * Retourne { sousTotal, remise, tva, total }.
 *   tva   = 18 % de (sousTotal - remise), arrondie avec Math.round
 *   total = sousTotal - remise + tva
 */
export function calculerTotaux(commande) {
  // TODO 5 : réutilise tes fonctions
}

/** Le nombre d'articles par catégorie : { plat: 3, boisson: 1 } */
export function compterParCategorie(commande) {
  // TODO 6
  return {}
}

/**
 * Le ticket en texte. Une commande vide donne « Aucun article ».
 * Chaque ligne fait 30 caractères : le nom à gauche, le montant à droite.
 *
 * 2 x Garba               2000 F
 * 1 x Bissap               500 F
 * ------------------------------
 * Sous-total              2500 F
 * TVA 18 %                 450 F
 * TOTAL                   2950 F
 *
 * S'il y a une remise, ajoute la ligne « Remise » entre le sous-total et la TVA,
 * avec un montant négatif : « -600 F ».
 */
export function creerTicket(commande) {
  // TODO 7 : écris d'abord une petite fonction ligne(gauche, montant)
  //          avec padEnd ou padStart, puis colle les lignes avec join('\n')
  return ''
}

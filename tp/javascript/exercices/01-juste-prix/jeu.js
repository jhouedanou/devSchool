// Les règles du jeu. C'est ton travail !
// « export » permet à ecran.js d'utiliser tes fonctions.

export const ESSAIS_MAX = 7

/**
 * Tire un nombre entier au hasard entre min et max, tous les deux compris.
 * « hasard » donne un nombre entre 0 (compris) et 1 (non compris).
 * C'est un paramètre pour que les tests puissent choisir le hasard.
 */
export function tirerPrix(min, max, hasard = Math.random) {
  // TODO 1 : Math.floor(hasard() * (nombre de possibilités)) + min
  return min
}

/**
 * Compare l'essai au prix caché.
 * Retourne 'plus' (le prix est plus grand), 'moins', 'gagné' ou 'invalide'.
 * 'invalide' : pas un nombre, ou en dehors de 1 à 100.
 */
export function comparer(secret, essai) {
  // TODO 2 : commence par le cas 'invalide'
}

/**
 * Le message pour le joueur :
 * 'invalide' → "Donne un nombre entre 1 et 100"
 * 'gagné'    → "Gagné !"
 * 'plus'     → "C'est plus ! Encore 3 essais"  (ou "Encore 1 essai", sans s)
 * 'moins'    → "C'est moins ! Encore 3 essais"
 */
export function creerMessage(resultat, reste) {
  // TODO 3
  return ''
}

/**
 * Retourne 'gagnée', 'perdue' ou 'en cours'.
 * essais est un tableau de nombres : parcours-le avec for…of.
 * Il y a une propriété pratique : essais.length (le nombre d'essais).
 */
export function etatPartie(essais, secret) {
  // TODO 4
  return 'en cours'
}

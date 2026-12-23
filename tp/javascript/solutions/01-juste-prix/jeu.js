// Les règles du jeu.
export const ESSAIS_MAX = 7

export function tirerPrix(min, max, hasard = Math.random) {
  const possibilites = max - min + 1
  return Math.floor(hasard() * possibilites) + min
}

export function comparer(secret, essai) {
  if (Number.isNaN(essai) || essai < 1 || essai > 100) return 'invalide'
  if (essai === secret) return 'gagné'
  return essai < secret ? 'plus' : 'moins'
}

export function creerMessage(resultat, reste) {
  if (resultat === 'invalide') return 'Donne un nombre entre 1 et 100'
  if (resultat === 'gagné') return 'Gagné !'
  const mot = reste > 1 ? 'essais' : 'essai'
  return `C'est ${resultat} ! Encore ${reste} ${mot}`
}

export function etatPartie(essais, secret) {
  for (const essai of essais) {
    if (essai === secret) return 'gagnée'
  }
  return essais.length >= ESSAIS_MAX ? 'perdue' : 'en cours'
}

// Les règles du memory. Aucune ligne ici ne parle de la page.

/** Mélange une copie du tableau (méthode de Fisher-Yates). Déjà écrite pour toi. */
export function melanger(liste) {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

/**
 * Une partie de memory.
 *
 * new JeuMemory(['🥭', '🍍'])           → 4 cartes mélangées
 * new JeuMemory(['🥭', '🍍'], (l) => l) → 4 cartes sans mélange (pour les tests)
 *
 * jeu.cartes : [{ id: 0, symbole: '🥭', etat: 'cachée' }, …]
 *              etat vaut 'cachée', 'visible' ou 'trouvée'. id = position dans le tableau.
 * jeu.coups  : nombre de coups joués (un coup = deux cartes retournées)
 */
export class JeuMemory {
  coups = 0

  constructor(symboles, melange = melanger) {
    // TODO 1 : chaque symbole existe deux fois. Mélange les symboles, PUIS crée les cartes.
    this.cartes = []
  }

  /** Les cartes visibles, pas encore validées (0, 1 ou 2). */
  get visibles() {
    // TODO 2
    return []
  }

  /** true quand toutes les cartes sont trouvées. */
  get gagne() {
    // TODO 3
    return false
  }

  /**
   * Retourne une carte. Résultat :
   *   'ignorée'  : la carte n'est pas cachée, ou deux cartes sont déjà visibles
   *   'première' : c'est la première carte du coup
   *   'paire'    : les deux cartes sont pareilles → elles deviennent 'trouvée'
   *   'ratée'    : elles sont différentes → elles restent visibles jusqu'à cacherVisibles()
   */
  retourner(id) {
    // TODO 4
    return 'ignorée'
  }

  /** Cache les cartes visibles (après un coup raté). */
  cacherVisibles() {
    // TODO 5
  }
}

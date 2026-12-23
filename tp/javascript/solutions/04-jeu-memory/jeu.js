// Les règles du memory. Aucune ligne ici ne parle de la page.

export function melanger(liste) {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

export class JeuMemory {
  coups = 0

  constructor(symboles, melange = melanger) {
    this.cartes = melange([...symboles, ...symboles]).map((symbole, id) => ({ id, symbole, etat: 'cachée' }))
  }

  get visibles() {
    return this.cartes.filter((c) => c.etat === 'visible')
  }

  get gagne() {
    return this.cartes.every((c) => c.etat === 'trouvée')
  }

  retourner(id) {
    const carte = this.cartes[id]
    if (carte?.etat !== 'cachée' || this.visibles.length === 2) return 'ignorée'

    carte.etat = 'visible'
    const [premiere, deuxieme] = this.visibles
    if (!deuxieme) return 'première'

    this.coups++
    if (premiere.symbole !== deuxieme.symbole) return 'ratée'
    premiere.etat = 'trouvée'
    deuxieme.etat = 'trouvée'
    return 'paire'
  }

  cacherVisibles() {
    for (const carte of this.visibles) carte.etat = 'cachée'
  }
}

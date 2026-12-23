// Tous les calculs de la caisse.
const LARGEUR = 30

export function ajouter(commande, plat) {
  const existe = commande.some((l) => l.id === plat.id)
  if (existe) {
    return commande.map((l) => (l.id === plat.id ? { ...l, quantite: l.quantite + 1 } : l))
  }
  return [...commande, { ...plat, quantite: 1 }]
}

export function retirerUn(commande, id) {
  return commande
    .map((l) => (l.id === id ? { ...l, quantite: l.quantite - 1 } : l))
    .filter((l) => l.quantite > 0)
}

export function sousTotal(commande) {
  return commande.reduce((total, l) => total + l.prix * l.quantite, 0)
}

export function calculerRemise(montant) {
  if (montant >= 20000) return montant * 0.1
  if (montant >= 10000) return montant * 0.05
  return 0
}

export function calculerTotaux(commande) {
  const brut = sousTotal(commande)
  const remise = calculerRemise(brut)
  const tva = Math.round((brut - remise) * 0.18)
  return { sousTotal: brut, remise, tva, total: brut - remise + tva }
}

export function compterParCategorie(commande) {
  return commande.reduce((compte, l) => {
    compte[l.categorie] = (compte[l.categorie] ?? 0) + l.quantite
    return compte
  }, {})
}

function ligne(gauche, montant) {
  const droite = `${montant} F`
  return gauche + droite.padStart(LARGEUR - gauche.length)
}

export function creerTicket(commande) {
  if (commande.length === 0) return 'Aucun article'

  const { sousTotal: brut, remise, tva, total } = calculerTotaux(commande)
  const lignes = [
    ...commande.map((l) => ligne(`${l.quantite} x ${l.nom}`, l.prix * l.quantite)),
    '-'.repeat(LARGEUR),
    ligne('Sous-total', brut),
  ]
  if (remise > 0) lignes.push(ligne('Remise', -remise))
  lignes.push(ligne('TVA 18 %', tva), ligne('TOTAL', total))
  return lignes.join('\n')
}

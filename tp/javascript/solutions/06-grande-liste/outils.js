// Les calculs, sans la page.

export function normaliser(texte) {
  return texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function creerRecherche(clients) {
  const index = clients.map((c) => normaliser(`${c.nom} ${c.ville}`))

  return (texte) => {
    const mots = normaliser(texte).split(/\s+/).filter(Boolean)
    if (mots.length === 0) return clients
    return clients.filter((_, i) => mots.every((mot) => index[i].includes(mot)))
  }
}

export function fenetreVisible({ defilement, hauteur, hauteurLigne, total, marge = 5 }) {
  const premiere = Math.floor(defilement / hauteurLigne)
  const derniere = Math.ceil((defilement + hauteur) / hauteurLigne)
  return {
    debut: Math.max(0, premiere - marge),
    fin: Math.min(total, derniere + marge),
  }
}

export function debounce(fn, delai) {
  let minuteur
  return (...args) => {
    clearTimeout(minuteur)
    minuteur = setTimeout(() => fn(...args), delai)
  }
}

import { creerProduit, listerProduits, supprimerProduit } from './api.js'

const un = (selecteur) => document.querySelector(selecteur)

const etat = {
  q: '',
  tri: 'nom',
  page: 1,
  pages: 1,
  produits: [],
  chargement: false,
  erreur: '',
}

/* ---------- Affichage ---------- */

function creerLigne(produit) {
  const li = document.createElement('li')
  li.dataset.id = produit.id
  const nom = document.createElement('span')
  nom.textContent = produit.nom
  const prix = document.createElement('b')
  prix.textContent = `${produit.prix} F`
  const bouton = document.createElement('button')
  bouton.dataset.action = 'supprimer'
  bouton.textContent = 'Supprimer'
  li.append(nom, prix, bouton)
  return li
}

function messageEtat() {
  if (etat.chargement) return 'Chargement…'
  if (etat.erreur) return etat.erreur
  return etat.produits.length === 0 ? 'Aucun produit' : ''
}

function afficher() {
  un('#etat').textContent = messageEtat()
  un('#etat').classList.toggle('erreur', !etat.chargement && etat.erreur !== '')
  un('#reessayer').hidden = etat.chargement || etat.erreur === ''
  un('#produits').replaceChildren(...etat.produits.map(creerLigne))
  un('#produits').classList.toggle('attente', etat.chargement)
  un('#page').textContent = `Page ${etat.page} / ${etat.pages}`
  un('#precedent').disabled = etat.page <= 1
  un('#suivant').disabled = etat.page >= etat.pages
}

/* ---------- Chargement ---------- */

let controleur = null

async function charger() {
  controleur?.abort()
  controleur = new AbortController()
  const { signal } = controleur

  etat.chargement = true
  etat.erreur = ''
  afficher()

  try {
    const resultat = await listerProduits(etat, signal)
    etat.produits = resultat.donnees
    etat.pages = resultat.pages
  } catch (e) {
    if (signal.aborted) return // une autre requête a pris le relais
    etat.erreur = 'Impossible de charger les produits'
  }
  if (signal.aborted) return
  etat.chargement = false
  afficher()
}

function debounce(fn, delai) {
  let minuteur
  return (...args) => {
    clearTimeout(minuteur)
    minuteur = setTimeout(() => fn(...args), delai)
  }
}

/* ---------- Actions ---------- */

const rechercher = debounce((q) => {
  etat.q = q
  etat.page = 1
  charger()
}, 300)

un('#recherche').addEventListener('input', (event) => rechercher(event.target.value))

un('#tri').addEventListener('change', (event) => {
  etat.tri = event.target.value
  etat.page = 1
  charger()
})

function allerPage(page) {
  etat.page = page
  charger()
}
un('#precedent').addEventListener('click', () => allerPage(etat.page - 1))
un('#suivant').addEventListener('click', () => allerPage(etat.page + 1))
un('#reessayer').addEventListener('click', charger)

un('#produits').addEventListener('click', async (event) => {
  if (!event.target.closest('[data-action="supprimer"]')) return
  const id = Number(event.target.closest('li').dataset.id)

  const avant = etat.produits
  etat.produits = etat.produits.filter((p) => p.id !== id)
  etat.erreur = ''
  afficher()
  try {
    await supprimerProduit(id)
  } catch {
    etat.produits = avant
    etat.erreur = 'Suppression impossible'
    afficher()
  }
})

un('#ajout').addEventListener('submit', async (event) => {
  event.preventDefault()
  const formulaire = event.currentTarget
  const { nom, prix } = Object.fromEntries(new FormData(formulaire))
  const montrerErreurs = (erreurs) => {
    for (const zone of formulaire.querySelectorAll('[data-erreur]')) {
      zone.textContent = erreurs[zone.dataset.erreur] ?? ''
    }
  }

  try {
    await creerProduit({ nom, prix: Number(prix) })
    montrerErreurs({})
    formulaire.reset()
    charger()
  } catch (e) {
    montrerErreurs(e.erreurs ?? {})
    if (e.statut !== 422) {
      etat.erreur = 'Ajout impossible'
      afficher()
    }
  }
})

charger()

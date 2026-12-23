import { creerClients } from './donnees.js'
import { creerRecherche, debounce, fenetreVisible } from './outils.js'

const HAUTEUR_LIGNE = 40 // comme dans style.css

const cadre = document.querySelector('#cadre')
const espace = document.querySelector('#espace')
const compte = document.querySelector('#compte')

const clients = creerClients()
const chercher = creerRecherche(clients)

let resultats = clients

function creerLigne(client, index) {
  const ligne = document.createElement('div')
  ligne.className = 'ligne'
  ligne.style.transform = `translateY(${index * HAUTEUR_LIGNE}px)`
  const nom = document.createElement('span')
  nom.textContent = client.nom
  const ville = document.createElement('span')
  ville.textContent = client.ville
  ligne.append(nom, ville)
  return ligne
}

function afficherLignes() {
  const { debut, fin } = fenetreVisible({
    defilement: cadre.scrollTop,
    hauteur: cadre.clientHeight,
    hauteurLigne: HAUTEUR_LIGNE,
    total: resultats.length,
  })
  espace.replaceChildren(...resultats.slice(debut, fin).map((c, i) => creerLigne(c, debut + i)))
}

function afficherResultats() {
  espace.style.height = `${resultats.length * HAUTEUR_LIGNE}px`
  compte.textContent = `${resultats.length.toLocaleString('fr-FR')} clients`
  cadre.scrollTop = 0
  afficherLignes()
}

let prevu = false
cadre.addEventListener('scroll', () => {
  if (prevu) return
  prevu = true
  requestAnimationFrame(() => {
    prevu = false
    afficherLignes()
  })
}, { passive: true })

const rechercher = debounce((texte) => {
  resultats = chercher(texte)
  afficherResultats()
}, 150)
document.querySelector('#recherche').addEventListener('input', (event) => rechercher(event.target.value))

afficherResultats()

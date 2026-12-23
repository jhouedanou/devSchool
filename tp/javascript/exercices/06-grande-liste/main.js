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
  ligne.style.transform = `translateY(${index * HAUTEUR_LIGNE}px)` // sa vraie place dans la liste
  const nom = document.createElement('span')
  nom.textContent = client.nom
  const ville = document.createElement('span')
  ville.textContent = client.ville
  ligne.append(nom, ville)
  return ligne
}

/** Dessine seulement les lignes visibles. */
function afficherLignes() {
  // TODO 4 : calcule { debut, fin } avec fenetreVisible(), en lisant cadre.scrollTop
  //          et cadre.clientHeight. Puis replaceChildren avec les lignes de debut à fin.
  //          (Pour l'instant, on en affiche 100 : le reste est invisible.)
  espace.replaceChildren(...resultats.slice(0, 100).map(creerLigne))
}

/** À appeler quand les résultats changent. */
function afficherResultats() {
  // TODO 5 : #espace doit avoir la hauteur de TOUTES les lignes
  // TODO 6 : #compte affiche « 20 000 clients » (toLocaleString('fr-FR')), et on revient en haut
  afficherLignes()
}

// TODO 7 : au défilement de #cadre, redessine. Au plus une fois par image :
//          requestAnimationFrame, avec une variable « prevu » pour ne pas le demander deux fois.
// TODO 8 : la recherche, avec un debounce de 150 ms.

afficherResultats()

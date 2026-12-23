import { creerProduit, listerProduits, supprimerProduit } from './api.js'

const un = (selecteur) => document.querySelector(selecteur)

// Tout ce que l'écran doit savoir.
const etat = {
  q: '',
  tri: 'nom',
  page: 1,
  pages: 1,
  produits: [],
  chargement: false,
  erreur: '',
}

function afficher() {
  // TODO 5 : #etat affiche « Chargement… », l'erreur (avec la classe « erreur »),
  //          « Aucun produit », ou rien.
  // TODO 6 : #reessayer est visible seulement en cas d'erreur.
  // TODO 7 : la liste, le texte « Page 1 / 5 », et les boutons désactivés aux deux bouts.
}

let controleur = null

async function charger() {
  // TODO 8 :
  //   - annule la requête précédente (AbortController) ;
  //   - chargement à true, erreur vidée, afficher() ;
  //   - appelle listerProduits, range les données ;
  //   - ignore AbortError ; pour les autres erreurs : « Impossible de charger les produits » ;
  //   - à la fin, chargement à false et afficher(), sauf si la requête a été annulée.
}

// TODO 9 : la recherche, avec un debounce de 300 ms. Reviens à la page 1.
// TODO 10 : le tri, les boutons Précédent et Suivant, le bouton Réessayer.
// TODO 11 : la suppression optimiste. La ligne disparaît tout de suite.
//           Si le serveur refuse : elle revient, avec « Suppression impossible ».
// TODO 12 : l'ajout. Si le serveur répond 422, affiche chaque erreur dans [data-erreur="champ"].
//           Si c'est bon : vide le formulaire et recharge la liste.

charger()

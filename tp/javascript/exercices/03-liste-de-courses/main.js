// L'écran : affiche les données, écoute l'utilisateur, sauvegarde.
import { ajouter, basculer, filtrer, resumer, supprimer } from './liste.js'

const CLE = 'courses'

// L'état : tout ce que l'écran doit savoir.
let articles = [] // TODO 6 : relis la sauvegarde avec lire()
let filtre = 'tout'

const formulaire = document.querySelector('form')
const liste = document.querySelector('#liste')

/** Relit localStorage. Retourne [] si c'est vide ou abîmé. */
function lire() {
  // TODO 6
  return []
}

/** Dessine toute la page à partir de l'état. */
function afficher() {
  // TODO 7 : crée un <li> par article filtré (regarde le modèle dans index.html)
  // TODO 8 : le résumé dans #resume, la classe « actif » sur le bon filtre,
  //          et #vider caché s'il n'y a aucun article acheté
}

/** Change les données, sauvegarde, puis redessine. */
function changer(nouveauxArticles) {
  articles = nouveauxArticles
  // TODO 9 : sauvegarde dans localStorage, puis afficher()
}

// TODO 10 : envoi du formulaire → ajouter. Affiche l'erreur dans #erreur avec try / catch.
// TODO 11 : clic dans #liste → cocher ou supprimer (un seul écouteur : la délégation).
// TODO 12 : clic sur un filtre, clic sur #vider.

afficher()

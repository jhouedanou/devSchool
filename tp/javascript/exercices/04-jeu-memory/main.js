import { JeuMemory } from './jeu.js'

const SYMBOLES = ['🥭', '🍍', '🥥', '🍌', '🐘', '🌴']
const DELAI = 700 // temps pour regarder deux cartes différentes

const plateau = document.querySelector('#plateau')

let jeu

function afficher() {
  // TODO 6 : un <button class="carte" data-id="…"> par carte.
  //   cachée  → texte « ? »
  //   visible → son symbole, et la classe « visible »
  //   trouvée → son symbole, et la classe « trouvee »
  // TODO 7 : le nombre de coups, et #victoire (« Gagné en 8 coups ! ») visible à la fin.
}

function nouvellePartie() {
  // TODO 8 : pense à annuler le minuteur d'une partie en cours
  jeu = new JeuMemory(SYMBOLES)
  afficher()
}

// TODO 9 : un seul écouteur sur #plateau. Après un coup raté, attends DELAI ms,
//          puis cacherVisibles() et afficher().

document.querySelector('#rejouer').addEventListener('click', nouvellePartie)
nouvellePartie()

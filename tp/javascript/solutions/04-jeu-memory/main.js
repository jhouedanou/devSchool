import { JeuMemory } from './jeu.js'

const SYMBOLES = ['🥭', '🍍', '🥥', '🍌', '🐘', '🌴']
const DELAI = 700 // temps pour regarder deux cartes différentes

const plateau = document.querySelector('#plateau')
const victoire = document.querySelector('#victoire')

let jeu
let minuteur

function creerCarte(carte) {
  const bouton = document.createElement('button')
  bouton.className = 'carte'
  bouton.dataset.id = carte.id
  bouton.textContent = carte.etat === 'cachée' ? '?' : carte.symbole
  bouton.classList.toggle('visible', carte.etat === 'visible')
  bouton.classList.toggle('trouvee', carte.etat === 'trouvée')
  return bouton
}

function afficher() {
  // On redessine tout : on remet donc le focus sur la carte active, pour jouer au clavier.
  const active = document.activeElement?.dataset?.id
  plateau.replaceChildren(...jeu.cartes.map(creerCarte))
  if (active !== undefined) plateau.querySelector(`[data-id="${active}"]`)?.focus()

  document.querySelector('#coups').textContent = jeu.coups
  victoire.hidden = !jeu.gagne
  victoire.textContent = jeu.gagne ? `Gagné en ${jeu.coups} coups !` : ''
}

function nouvellePartie() {
  clearTimeout(minuteur)
  jeu = new JeuMemory(SYMBOLES)
  afficher()
}

plateau.addEventListener('click', (event) => {
  const bouton = event.target.closest('.carte')
  if (!bouton) return
  const resultat = jeu.retourner(Number(bouton.dataset.id))
  afficher()
  if (resultat === 'ratée') {
    minuteur = setTimeout(() => {
      jeu.cacherVisibles()
      afficher()
    }, DELAI)
  }
})

document.querySelector('#rejouer').addEventListener('click', nouvellePartie)
nouvellePartie()

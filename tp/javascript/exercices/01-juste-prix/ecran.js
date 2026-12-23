// L'écran du jeu. Il est déjà fini : tu n'as rien à changer ici.
// Lis-le quand même : il utilise tes fonctions, et tu sauras l'écrire après le module 3.
import { ESSAIS_MAX, comparer, creerMessage, etatPartie, tirerPrix } from './jeu.js'

const formulaire = document.querySelector('form')
const champ = formulaire.elements.essai
const message = document.querySelector('#message')
const historique = document.querySelector('#historique')
const rejouer = document.querySelector('#rejouer')
const restants = document.querySelector('#restants')

let secret
let essais

function nouvellePartie() {
  secret = tirerPrix(1, 100)
  essais = []
  message.textContent = ''
  historique.replaceChildren()
  rejouer.hidden = true
  champ.disabled = false
  restants.textContent = ESSAIS_MAX
  champ.value = ''
}

formulaire.addEventListener('submit', (event) => {
  event.preventDefault()
  if (champ.disabled) return

  const essai = Number(champ.value)
  const resultat = comparer(secret, essai)
  if (resultat !== 'invalide') {
    essais.push(essai)
    const li = document.createElement('li')
    li.textContent = `${essai} → ${resultat}`
    historique.append(li)
  }

  const reste = ESSAIS_MAX - essais.length
  restants.textContent = reste
  message.textContent = creerMessage(resultat, reste)

  const etat = etatPartie(essais, secret)
  if (etat === 'gagnée' || etat === 'perdue') {
    if (etat === 'perdue') message.textContent = `Perdu ! Le prix était ${secret}.`
    champ.disabled = true
    rejouer.hidden = false
  }
  champ.value = ''
  champ.focus()
})

rejouer.addEventListener('click', nouvellePartie)
nouvellePartie()

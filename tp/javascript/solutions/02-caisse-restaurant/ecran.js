// L'écran de la caisse. Il est déjà fini : il appelle tes fonctions de caisse.js.
import { ajouter, creerTicket, retirerUn } from './caisse.js'
import { menu } from './menu.js'

let commande = []

const zoneMenu = document.querySelector('#menu')
const zoneCommande = document.querySelector('#commande')
const zoneTicket = document.querySelector('#ticket')

for (const plat of menu) {
  const bouton = document.createElement('button')
  bouton.dataset.plat = plat.id
  const prix = document.createElement('b')
  prix.textContent = `${plat.prix} F`
  bouton.append(plat.nom, prix)
  bouton.addEventListener('click', () => {
    commande = ajouter(commande, plat)
    afficher()
  })
  zoneMenu.append(bouton)
}

function afficher() {
  zoneCommande.replaceChildren(
    ...commande.map((ligne) => {
      const li = document.createElement('li')
      const texte = document.createElement('span')
      texte.textContent = `${ligne.quantite} × ${ligne.nom}`
      const moins = document.createElement('button')
      moins.textContent = '−'
      moins.dataset.retirer = ligne.id
      moins.setAttribute('aria-label', `Enlever un ${ligne.nom}`)
      moins.addEventListener('click', () => {
        commande = retirerUn(commande, ligne.id)
        afficher()
      })
      li.append(texte, moins)
      return li
    }),
  )
  zoneTicket.textContent = creerTicket(commande)
}

afficher()

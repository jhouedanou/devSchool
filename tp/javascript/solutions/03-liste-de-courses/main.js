// L'écran : affiche les données, écoute l'utilisateur, sauvegarde.
import { ajouter, basculer, filtrer, resumer, supprimer } from './liste.js'

const CLE = 'courses'

let articles = lire()
let filtre = 'tout'

const formulaire = document.querySelector('form')
const liste = document.querySelector('#liste')
const erreur = document.querySelector('#erreur')
const vider = document.querySelector('#vider')
const filtres = document.querySelector('#filtres')

function lire() {
  try {
    const relu = JSON.parse(localStorage.getItem(CLE))
    return Array.isArray(relu) ? relu : []
  } catch {
    return []
  }
}

function creerLigne(article) {
  const li = document.createElement('li')
  li.dataset.id = article.id
  li.classList.toggle('achete', article.achete)

  const label = document.createElement('label')
  const coche = document.createElement('input')
  coche.type = 'checkbox'
  coche.checked = article.achete
  label.append(coche, ` ${article.nom}`)

  const bouton = document.createElement('button')
  bouton.dataset.action = 'supprimer'
  bouton.setAttribute('aria-label', `Supprimer ${article.nom}`)
  bouton.textContent = '✕'

  li.append(label, bouton)
  return li
}

function afficher() {
  liste.replaceChildren(...filtrer(articles, filtre).map(creerLigne))
  document.querySelector('#resume').textContent = resumer(articles)
  vider.hidden = !articles.some((a) => a.achete)
  for (const bouton of filtres.querySelectorAll('button')) {
    bouton.classList.toggle('actif', bouton.dataset.filtre === filtre)
  }
}

function changer(nouveauxArticles) {
  articles = nouveauxArticles
  localStorage.setItem(CLE, JSON.stringify(articles))
  afficher()
}

formulaire.addEventListener('submit', (event) => {
  event.preventDefault()
  try {
    changer(ajouter(articles, formulaire.elements.nom.value))
    erreur.textContent = ''
    formulaire.reset()
  } catch (e) {
    erreur.textContent = e.message
  }
})

liste.addEventListener('change', (event) => {
  const li = event.target.closest('li')
  changer(basculer(articles, Number(li.dataset.id)))
})

liste.addEventListener('click', (event) => {
  if (!event.target.closest('[data-action="supprimer"]')) return
  changer(supprimer(articles, Number(event.target.closest('li').dataset.id)))
})

filtres.addEventListener('click', (event) => {
  if (!event.target.dataset.filtre) return
  filtre = event.target.dataset.filtre
  afficher()
})

vider.addEventListener('click', () => changer(filtrer(articles, 'a-acheter')))

afficher()

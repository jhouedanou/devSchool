import { ref } from 'vue'
import { defineStore } from 'pinia'
import { apiProduits } from '../services/api.js'

export const useProduitsStore = defineStore('produits', () => {
  const produits = ref([])
  const total = ref(0)
  const pages = ref(1)
  const filtres = ref({ q: '', tri: 'nom', page: 1, limite: 5 })
  const chargement = ref(false)
  const erreur = ref('')

  let controleur = null

  async function charger() {
    controleur?.abort()
    controleur = new AbortController()
    const { signal } = controleur

    chargement.value = true
    erreur.value = ''
    try {
      const r = await apiProduits.lister(filtres.value, signal)
      if (signal.aborted) return
      produits.value = r.donnees
      total.value = r.total
      pages.value = r.pages
    } catch {
      if (signal.aborted) return // une autre requête a pris le relais
      erreur.value = 'Impossible de charger les produits'
    }
    chargement.value = false
  }

  function filtrer(changements) {
    filtres.value = { ...filtres.value, page: 1, ...changements }
    return charger()
  }

  async function creer(produit) {
    await apiProduits.creer(produit)
    await charger()
  }

  async function changerPrix(id, prix) {
    const avant = produits.value
    produits.value = avant.map((p) => (p.id === id ? { ...p, prix } : p))
    erreur.value = ''
    try {
      await apiProduits.modifier(id, { prix })
    } catch {
      produits.value = avant
      erreur.value = 'Modification impossible'
    }
  }

  async function supprimer(id) {
    const avant = produits.value
    produits.value = avant.filter((p) => p.id !== id)
    erreur.value = ''
    try {
      await apiProduits.supprimer(id)
      total.value--
    } catch {
      produits.value = avant
      erreur.value = 'Suppression impossible'
    }
  }

  return { produits, total, pages, filtres, chargement, erreur, charger, filtrer, creer, changerPrix, supprimer }
})

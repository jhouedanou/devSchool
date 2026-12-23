import { ref } from 'vue'
import { defineStore } from 'pinia'
import { apiProduits } from '../services/api.js'

export const useProduitsStore = defineStore('produits', () => {
  // État
  const produits = ref([])
  const total = ref(0)
  const pages = ref(1)
  const filtres = ref({ q: '', tri: 'nom', page: 1, limite: 5 })
  const chargement = ref(false)
  const erreur = ref('')

  let controleur = null

  /** Charge la page demandée par « filtres ». Annule la requête précédente. */
  async function charger() {
    // TODO 6 :
    //   - controleur?.abort(), puis un nouveau AbortController
    //   - chargement à true, erreur vidée
    //   - apiProduits.lister(filtres.value, signal) → produits, total, pages
    //   - une requête annulée ne change rien
    //   - toute autre erreur : « Impossible de charger les produits »
  }

  /** Change un ou plusieurs filtres et recharge. Sauf si on change la page, revient à la page 1. */
  function filtrer(changements) {
    // TODO 7 : filtres.value = { ...filtres.value, page: 1, ...changements }
  }

  /** Crée, puis recharge. Laisse passer l'erreur : le formulaire en a besoin. */
  async function creer(produit) {
    // TODO 8
  }

  /** Change le prix tout de suite. Revient en arrière si le serveur refuse. */
  async function changerPrix(id, prix) {
    // TODO 9 : en cas d'échec, erreur vaut « Modification impossible »
  }

  /** Enlève la ligne tout de suite. La remet si le serveur refuse. */
  async function supprimer(id) {
    // TODO 10 : en cas d'échec, erreur vaut « Suppression impossible »
  }

  return { produits, total, pages, filtres, chargement, erreur, charger, filtrer, creer, changerPrix, supprimer }
})

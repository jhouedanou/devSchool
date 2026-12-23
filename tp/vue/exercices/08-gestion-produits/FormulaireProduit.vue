<script setup>
import { reactive, ref } from 'vue'
import { useProduitsStore } from './stores/produits.js'

const store = useProduitsStore()

const form = reactive({ nom: '', prix: '' })
const erreurs = ref({})   // { nom: '…', prix: '…' }
const envoi = ref(false)

async function envoyer() {
  // TODO 19 :
  //   - envoi à true, erreurs vidées
  //   - store.creer({ nom, prix: Number(prix) })
  //   - si ça marche : vide le formulaire
  //   - si l'erreur a le statut 422 : erreurs.value = e.erreurs
  //   - sinon : erreurs.value = { general: 'Création impossible' }
  //   - dans tous les cas : envoi à false
}
</script>

<template>
  <form data-test="formulaire" @submit.prevent="envoyer">
    <h3>Nouveau produit</h3>
    <label>Nom <input v-model="form.nom" data-test="champ-nom" /></label>
    <small data-test="erreur-nom">{{ erreurs.nom }}</small>
    <label>Prix <input v-model="form.prix" type="number" data-test="champ-prix" /></label>
    <small data-test="erreur-prix">{{ erreurs.prix }}</small>
    <button :disabled="envoi" data-test="creer">{{ envoi ? 'Envoi…' : 'Créer' }}</button>
    <small data-test="erreur-generale">{{ erreurs.general }}</small>
  </form>
</template>

<style scoped>
form { display: grid; gap: 0.35rem; max-width: 18rem; margin-top: 1.5rem; }
small { color: #b3261e; min-height: 1.2em; }
</style>

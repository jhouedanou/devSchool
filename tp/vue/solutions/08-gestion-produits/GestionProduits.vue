<script setup>
import { onMounted, onWatcherCleanup, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import FormulaireProduit from './FormulaireProduit.vue'
import { useProduitsStore } from './stores/produits.js'

const store = useProduitsStore()
const { produits, pages, filtres, chargement, erreur } = storeToRefs(store)

const recherche = ref('')

onMounted(() => store.charger())

watch(recherche, (q) => {
  const minuteur = setTimeout(() => store.filtrer({ q }), 300)
  onWatcherCleanup(() => clearTimeout(minuteur))
})

function changerPrix(produit, event) {
  const prix = Number(event.target.value)
  if (!(prix > 0)) {
    event.target.value = produit.prix
    return
  }
  store.changerPrix(produit.id, prix)
}
</script>

<template>
  <section class="gestion">
    <div class="outils">
      <input v-model="recherche" type="search" placeholder="Rechercher" data-test="recherche" />
      <select :value="filtres.tri" data-test="tri" aria-label="Trier" @change="store.filtrer({ tri: $event.target.value })">
        <option value="nom">Nom</option>
        <option value="prix">Prix croissant</option>
        <option value="-prix">Prix décroissant</option>
      </select>
    </div>

    <p v-if="chargement" data-test="chargement">Chargement…</p>
    <p v-else-if="erreur" class="erreur" data-test="erreur">
      {{ erreur }}
      <button data-test="reessayer" @click="store.charger()">Réessayer</button>
    </p>
    <p v-else-if="produits.length === 0" data-test="vide">Aucun produit</p>

    <table v-if="produits.length" :class="{ attente: chargement }">
      <tbody>
        <tr v-for="p in produits" :key="p.id" data-test="produit">
          <td data-test="nom">{{ p.nom }}</td>
          <td>
            <input type="number" :value="p.prix" :aria-label="`Prix de ${p.nom}`" data-test="prix" @change="changerPrix(p, $event)" />
            F
          </td>
          <td><button data-test="supprimer" @click="store.supprimer(p.id)">Supprimer</button></td>
        </tr>
      </tbody>
    </table>

    <nav aria-label="Pages">
      <button data-test="precedent" :disabled="filtres.page <= 1" @click="store.filtrer({ page: filtres.page - 1 })">Précédent</button>
      <span data-test="page">Page {{ filtres.page }} / {{ pages }}</span>
      <button data-test="suivant" :disabled="filtres.page >= pages" @click="store.filtrer({ page: filtres.page + 1 })">Suivant</button>
    </nav>

    <FormulaireProduit />
  </section>
</template>

<style scoped>
.outils, nav { display: flex; gap: 0.75rem; align-items: center; margin: 0.75rem 0; }
.attente { opacity: 0.5; }
.erreur { color: #b3261e; }
td { padding: 0.35rem 0.75rem 0.35rem 0; }
td input { width: 7rem; }
</style>

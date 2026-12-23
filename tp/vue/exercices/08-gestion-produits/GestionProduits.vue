<script setup>
import { onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import FormulaireProduit from './FormulaireProduit.vue'
import { useProduitsStore } from './stores/produits.js'

const store = useProduitsStore()
// TODO 11 : récupère les refs du store avec storeToRefs

const recherche = ref('')

// TODO 12 : charge les produits au montage
// TODO 13 : quand « recherche » change, attends 300 ms puis store.filtrer({ q }).
//           Nettoie le minuteur avec onWatcherCleanup.

function changerPrix(produit, event) {
  // TODO 14 : lis event.target.value, convertis en nombre, appelle le store.
  //           Si la valeur n'est pas un nombre positif, remets l'ancien prix dans le champ.
}
</script>

<template>
  <section class="gestion">
    <div class="outils">
      <input v-model="recherche" type="search" placeholder="Rechercher" data-test="recherche" />
      <!-- TODO 15 : <select data-test="tri"> avec les valeurs nom, prix et -prix → store.filtrer({ tri }) -->
    </div>

    <!-- TODO 16 : les états
         chargement → <p data-test="chargement">Chargement…</p>
         erreur     → <p data-test="erreur"> le message <button data-test="reessayer">Réessayer</button></p>
         vide       → <p data-test="vide">Aucun produit</p>  (ni chargement, ni erreur) -->

    <!-- TODO 17 : un <tr data-test="produit"> par produit :
         le nom dans data-test="nom",
         le prix dans <input type="number" data-test="prix" :value="…" @change="…">,
         un bouton data-test="supprimer" -->

    <!-- TODO 18 : pagination : data-test="precedent", data-test="page" (« Page 1 / 5 »), data-test="suivant" -->

    <FormulaireProduit />
  </section>
</template>

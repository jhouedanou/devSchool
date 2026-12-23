<script setup>
import { computed, ref } from 'vue'
import { useTableau } from './useTableau.js'

const props = defineProps({
  donnees: { type: Array, required: true },
  hauteurLigne: { type: Number, default: 36 },
  hauteurCadre: { type: Number, default: 432 },
  marge: { type: Number, default: 5 },
})

const COLONNES = [
  { cle: 'id', titre: 'N°' },
  { cle: 'nom', titre: 'Nom' },
  { cle: 'ville', titre: 'Ville' },
  { cle: 'montant', titre: 'Montant' },
]

const { recherche, tri, resultats, total, trierPar } = useTableau(props.donnees)

// TODO 8 : la liste virtuelle.
//   defilement (ref), debut (computed), visibles (computed : { index, ligne }), hauteurTotale, decalage
//   Relis l'exercice « Une liste virtuelle » de la leçon 14.
const visibles = computed(() => resultats.value.slice(0, 30).map((ligne, index) => ({ index, ligne })))

function auDefilement(event) {
  // TODO 9
}

// TODO 10 : la valeur de aria-sort pour une colonne : 'ascending', 'descending' ou 'none'
function sensDe(cle) {
  return 'none'
}
</script>

<template>
  <section>
    <div class="outils">
      <input v-model="recherche" type="search" placeholder="Nom ou ville" data-test="recherche" />
      <span data-test="compte">{{ resultats.length }} lignes</span>
      <strong data-test="total">{{ total.toLocaleString('fr-FR') }} F</strong>
    </div>

    <div role="table" :aria-rowcount="resultats.length">
      <div role="row" class="ligne entete">
        <!-- TODO 11 : un clic sur le bouton trie par cette colonne -->
        <span v-for="c in COLONNES" :key="c.cle" role="columnheader" :aria-sort="sensDe(c.cle)" :data-test="`colonne-${c.cle}`">
          <button>{{ c.titre }}</button>
        </span>
      </div>

      <!-- TODO 12 : branche le défilement, la hauteur totale (data-test="espace") et le décalage -->
      <div class="cadre" :style="{ height: `${hauteurCadre}px` }" data-test="cadre">
        <div data-test="espace">
          <div>
            <div v-for="v in visibles" :key="v.ligne.id" role="row" class="ligne" :style="{ height: `${hauteurLigne}px` }" data-test="ligne">
              <span role="cell">{{ v.ligne.id }}</span>
              <span role="cell">{{ v.ligne.nom }}</span>
              <span role="cell">{{ v.ligne.ville }}</span>
              <span role="cell">{{ v.ligne.montant }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.outils { display: flex; gap: 1rem; align-items: center; margin-bottom: 0.75rem; }
.cadre { overflow-y: auto; border: 1px solid #ccd; }
.ligne { display: grid; grid-template-columns: 5rem 1fr 1fr 7rem; align-items: center; gap: 0.5rem; padding: 0 0.75rem; box-sizing: border-box; }
.entete button { border: 0; background: none; font: inherit; font-weight: 700; padding: 0.4rem 0; cursor: pointer; }
</style>

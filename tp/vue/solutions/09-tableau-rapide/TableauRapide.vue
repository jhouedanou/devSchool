<script setup>
import { computed, ref, useTemplateRef, watch } from 'vue'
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

// La liste virtuelle
const cadre = useTemplateRef('cadre')
const defilement = ref(0)

const debut = computed(() => Math.max(0, Math.floor(defilement.value / props.hauteurLigne) - props.marge))
const fin = computed(() => Math.ceil((defilement.value + props.hauteurCadre) / props.hauteurLigne) + props.marge)
const visibles = computed(() =>
  resultats.value.slice(debut.value, fin.value).map((ligne, i) => ({ index: debut.value + i, ligne })),
)
const hauteurTotale = computed(() => resultats.value.length * props.hauteurLigne)
const decalage = computed(() => debut.value * props.hauteurLigne)

function auDefilement(event) {
  defilement.value = event.target.scrollTop
}

// Nouvelle recherche ou nouveau tri : on remonte en haut.
watch(resultats, () => {
  if (cadre.value) cadre.value.scrollTop = 0
  defilement.value = 0
})

function sensDe(cle) {
  if (tri.value.cle !== cle) return 'none'
  return tri.value.sens === 1 ? 'ascending' : 'descending'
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
        <span v-for="c in COLONNES" :key="c.cle" role="columnheader" :aria-sort="sensDe(c.cle)" :data-test="`colonne-${c.cle}`">
          <button @click="trierPar(c.cle)">{{ c.titre }}</button>
        </span>
      </div>

      <div ref="cadre" class="cadre" :style="{ height: `${hauteurCadre}px` }" data-test="cadre" @scroll="auDefilement">
        <div :style="{ height: `${hauteurTotale}px`, overflow: 'hidden' }" data-test="espace">
          <div :style="{ transform: `translateY(${decalage}px)` }">
            <div
              v-for="v in visibles"
              :key="v.ligne.id"
              role="row"
              :aria-rowindex="v.index + 1"
              class="ligne"
              :style="{ height: `${hauteurLigne}px` }"
              data-test="ligne"
            >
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

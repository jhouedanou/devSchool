import { computed, ref, shallowRef } from 'vue'

/** Minuscules et sans accents. */
export function normaliser(texte) {
  return String(texte).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

/**
 * Recherche et tri d'un grand tableau.
 *
 * @param donneesDeDepart un tableau d'objets { id, nom, ville, montant }
 * @returns {
 *   lignes,              shallowRef : toutes les données
 *   recherche,           ref : le texte cherché (dans nom et ville)
 *   tri,                 ref : { cle: 'nom', sens: 1 }  (1 = croissant, -1 = décroissant)
 *   resultats,           computed : les lignes filtrées puis triées
 *   total,               computed : la somme des montants des résultats
 *   trierPar(cle),       même clé → inverse le sens ; autre clé → croissant
 *   modifier(id, changements)   remplace UNE ligne, sans toucher aux autres
 * }
 */
export function useTableau(donneesDeDepart) {
  // TODO 1 : shallowRef pour les lignes. Pourquoi pas ref ? 50 000 objets profonds coûtent cher.
  const lignes = ref(donneesDeDepart)
  const recherche = ref('')
  const tri = ref({ cle: 'id', sens: 1 })

  // TODO 2 : un computed « index » : le texte normalisé de chaque ligne.
  //          Il se recalcule quand lignes change, pas à chaque frappe.

  // TODO 3 : un computed « filtrees » (sans trier)
  // TODO 4 : un computed « resultats » qui trie « filtrees ».
  //          Changer le tri ne doit pas refaire la recherche.
  //          Nombres : a - b. Textes : un Intl.Collator('fr') créé une seule fois est bien plus
  //          rapide que localeCompare.
  const resultats = computed(() => lignes.value)

  // TODO 5
  const total = computed(() => 0)

  function trierPar(cle) {
    // TODO 6
  }

  function modifier(id, changements) {
    // TODO 7 : lignes.value = lignes.value.map(…)
  }

  return { lignes, recherche, tri, resultats, total, trierPar, modifier }
}

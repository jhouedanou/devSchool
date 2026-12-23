import { computed, ref, shallowRef } from 'vue'

export function normaliser(texte) {
  return String(texte).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

const comparateur = new Intl.Collator('fr') // créé une seule fois

export function useTableau(donneesDeDepart) {
  const lignes = shallowRef(donneesDeDepart)
  const recherche = ref('')
  const tri = ref({ cle: 'id', sens: 1 })

  const index = computed(() => lignes.value.map((l) => normaliser(`${l.nom} ${l.ville}`)))

  const filtrees = computed(() => {
    const mot = normaliser(recherche.value.trim())
    if (!mot) return lignes.value
    const textes = index.value
    return lignes.value.filter((_, i) => textes[i].includes(mot))
  })

  const resultats = computed(() => {
    const { cle, sens } = tri.value
    return filtrees.value.toSorted((a, b) => {
      const ordre = typeof a[cle] === 'number' ? a[cle] - b[cle] : comparateur.compare(a[cle], b[cle])
      return ordre * sens
    })
  })

  const total = computed(() => filtrees.value.reduce((somme, l) => somme + l.montant, 0))

  function trierPar(cle) {
    const sens = tri.value.cle === cle ? -tri.value.sens : 1
    tri.value = { cle, sens }
  }

  function modifier(id, changements) {
    lignes.value = lignes.value.map((l) => (l.id === id ? { ...l, ...changements } : l))
  }

  return { lignes, recherche, tri, resultats, total, trierPar, modifier }
}

export default {
  id: '14-liste-virtuelle',
  titre: 'Une liste virtuelle réutilisable',
  type: 'vue',
  consigne: `Écris un composable \`useListeVirtuelle(lignes, { hauteurLigne, hauteurCadre, marge })\`. \`lignes\` est une ref ou un getter (\`toValue\`).

Il retourne :

- \`auDefilement(event)\` : range \`event.target.scrollTop\` dans une ref ;
- \`debut\` : \`computed\`, l'index de la première ligne à afficher. C'est la première ligne visible moins \`marge\`, sans descendre sous 0 ;
- \`visibles\` : \`computed\`, un tableau \`{ index, donnee }\`. Il va jusqu'à la dernière ligne visible plus \`marge\` ;
- \`hauteurTotale\` : \`computed\`, la hauteur de **toutes** les lignes en pixels ;
- \`decalage\` : \`computed\`, la position en pixels du bloc affiché.

Première ligne visible : \`Math.floor(scrollTop / hauteurLigne)\`. Fin, non comprise : \`Math.ceil((scrollTop + hauteurCadre) / hauteurLigne) + marge\`.

Le template est déjà branché.`,
  depart: `<script>
import { computed, ref, toValue } from 'vue'

export function useListeVirtuelle(lignes, { hauteurLigne, hauteurCadre, marge = 3 }) {
  const defilement = ref(0)

  function auDefilement(event) {}

  const debut = computed(() => 0)
  const visibles = computed(() => toValue(lignes).slice(0, 50).map((donnee, index) => ({ index, donnee })))
  const hauteurTotale = computed(() => 0)
  const decalage = computed(() => 0)

  return { auDefilement, debut, visibles, hauteurTotale, decalage }
}
</script>

<script setup>
import { shallowRef } from 'vue'

const clients = shallowRef(Array.from({ length: 10000 }, (_, i) => 'Client ' + (i + 1)))
const filtre = ref('')
const trouves = computed(() => clients.value.filter((c) => c.includes(filtre.value)))

const { auDefilement, visibles, hauteurTotale, decalage } = useListeVirtuelle(trouves, {
  hauteurLigne: 30,
  hauteurCadre: 300,
})
</script>

<template>
  <input v-model="filtre" placeholder="Filtrer">
  <div class="cadre" @scroll="auDefilement">
    <div class="espace" :style="{ height: hauteurTotale + 'px' }">
      <ul :style="{ transform: 'translateY(' + decalage + 'px)' }">
        <li v-for="v in visibles" :key="v.index">{{ v.donnee }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.cadre { height: 300px; overflow-y: auto; border: 1px solid #ccc; }
.espace { overflow: hidden; }
ul { margin: 0; padding: 0; list-style: none; }
li { height: 30px; box-sizing: border-box; padding: 4px 10px; }
</style>
`,
  solution: `<script>
import { computed, ref, toValue } from 'vue'

export function useListeVirtuelle(lignes, { hauteurLigne, hauteurCadre, marge = 3 }) {
  const defilement = ref(0)

  function auDefilement(event) {
    defilement.value = event.target.scrollTop
  }

  const debut = computed(() => Math.max(0, Math.floor(defilement.value / hauteurLigne) - marge))
  const fin = computed(() => Math.ceil((defilement.value + hauteurCadre) / hauteurLigne) + marge)

  const visibles = computed(() =>
    toValue(lignes)
      .slice(debut.value, fin.value)
      .map((donnee, i) => ({ index: debut.value + i, donnee })),
  )
  const hauteurTotale = computed(() => toValue(lignes).length * hauteurLigne)
  const decalage = computed(() => debut.value * hauteurLigne)

  return { auDefilement, debut, visibles, hauteurTotale, decalage }
}
</script>

<script setup>
import { shallowRef } from 'vue'

const clients = shallowRef(Array.from({ length: 10000 }, (_, i) => 'Client ' + (i + 1)))
const filtre = ref('')
const trouves = computed(() => clients.value.filter((c) => c.includes(filtre.value)))

const { auDefilement, visibles, hauteurTotale, decalage } = useListeVirtuelle(trouves, {
  hauteurLigne: 30,
  hauteurCadre: 300,
})
</script>

<template>
  <input v-model="filtre" placeholder="Filtrer">
  <div class="cadre" @scroll="auDefilement">
    <div class="espace" :style="{ height: hauteurTotale + 'px' }">
      <ul :style="{ transform: 'translateY(' + decalage + 'px)' }">
        <li v-for="v in visibles" :key="v.index">{{ v.donnee }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.cadre { height: 300px; overflow-y: auto; border: 1px solid #ccc; }
.espace { overflow: hidden; }
ul { margin: 0; padding: 0; list-style: none; }
li { height: 30px; box-sizing: border-box; padding: 4px 10px; }
</style>
`,
  indices: [
    'slice(debut, fin) supporte une fin trop grande : pas besoin de Math.min.',
    'Dans le map, l\'index repart à 0. La vraie position est debut.value + i.',
    'decalage = debut.value * hauteurLigne',
  ],
  tests: [
    {
      nom: 'Le composable calcule la fenêtre',
      run: async (t) => {
        const lignes = t.window.Vue.ref(Array.from({ length: 1000 }, (_, i) => i));
        const l = t.module.useListeVirtuelle(lignes, { hauteurLigne: 10, hauteurCadre: 100, marge: 2 });
        t.expect(l.debut.value).toBe(0); t.expect(l.visibles.value).toHaveLength(12); t.expect(l.hauteurTotale.value).toBe(10000);
        l.auDefilement({ target: { scrollTop: 500 } });
        t.expect(l.debut.value).toBe(48); t.expect(l.decalage.value).toBe(480);
        t.expect(l.visibles.value[0]).toEqual({ index: 48, donnee: 48 }); t.expect(l.visibles.value.at(-1).index).toBe(61);
      },
    },
    { nom: 'Suit les changements de la liste', run: async (t) => { const lignes = t.window.Vue.ref([1, 2, 3]); const l = t.module.useListeVirtuelle(() => lignes.value, { hauteurLigne: 10, hauteurCadre: 100 }); t.expect(l.hauteurTotale.value).toBe(30); lignes.value = [1]; t.expect(l.hauteurTotale.value).toBe(10); t.expect(l.visibles.value).toHaveLength(1); } },
    { nom: 'Peu de lignes dans la page, mais la bonne hauteur', run: async (t) => { const w = await t.mount(); t.expect(w.findAll('li').length).toBeLessThan(20); t.expect(w.get('.espace').element.offsetHeight).toBe(300000); } },
    {
      nom: 'Le défilement montre les bons clients',
      run: async (t) => {
        const w = await t.mount(); w.get('.cadre').element.scrollTop = 150000;
        await t.wait(() => t.expect(w.findAll('li').some((l) => l.text() === 'Client 5001')).toBe(true));
        const cadre = w.get('.cadre').element.getBoundingClientRect();
        const li = w.findAll('li').find((l) => l.text() === 'Client 5001').element.getBoundingClientRect();
        t.expect(Math.abs(li.top - cadre.top)).toBeLessThan(3);
      },
    },
    { nom: 'Le filtre réduit la liste', run: async (t) => { const w = await t.mount(); await w.get('input').setValue('9999'); t.expect(w.findAll('li').map((l) => l.text())).toEqual(['Client 9999']); t.expect(w.get('.espace').element.offsetHeight).toBe(30); } },
  ],
};

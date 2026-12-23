export default {
  id: '10-favoris',
  titre: 'Un store de favoris',
  type: 'vue',
  consigne: `Deux composants, \`Catalogue\` et \`Resume\`, partagent des favoris grâce à un store Pinia. Écris le store.

Dans \`defineStore('favoris', () => { … })\` :

1. \`ids\` : une \`ref\` avec un tableau d'identifiants ;
2. \`nombre\` : un \`computed\`, le nombre de favoris ;
3. \`estFavori(id)\` : retourne \`true\` ou \`false\` ;
4. \`basculer(id)\` : ajoute l'id s'il est absent, l'enlève s'il est présent ;
5. \`vider()\` : enlève tout.

N'oublie pas de tout **retourner**. Ensuite, dans \`Resume\`, récupère \`nombre\` avec \`storeToRefs\`, et \`vider\` directement depuis le store.`,
  depart: `<script>
import { computed, ref } from 'vue'
import { defineStore, storeToRefs } from 'pinia'

export const useFavorisStore = defineStore('favoris', () => {
  // TODO
  const ids = ref([])
  return { ids }
})

const Catalogue = {
  setup() {
    const produits = [{ id: 1, nom: 'Riz' }, { id: 2, nom: 'Café' }, { id: 3, nom: 'Miel' }]
    return { favoris: useFavorisStore(), produits }
  },
  template: \`<ul>
    <li v-for="p in produits" :key="p.id">
      {{ p.nom }}
      <button class="coeur" @click="favoris.basculer(p.id)">{{ favoris.estFavori?.(p.id) ? '♥' : '♡' }}</button>
    </li>
  </ul>\`,
}

const Resume = {
  setup() {
    const store = useFavorisStore()
    // TODO : const { nombre } = storeToRefs(store) et const { vider } = store
    return { nombre: 0, vider: () => {} }
  },
  template: \`<p class="nombre">{{ nombre }} favori(s)</p>
    <button class="vider" :disabled="nombre === 0" @click="vider">Tout enlever</button>\`,
}
</script>

<script setup>
// Le template utilise Resume et Catalogue, déclarés ci-dessus.
</script>

<template>
  <Resume />
  <Catalogue />
</template>
`,
  solution: `<script>
import { computed, ref } from 'vue'
import { defineStore, storeToRefs } from 'pinia'

export const useFavorisStore = defineStore('favoris', () => {
  const ids = ref([])
  const nombre = computed(() => ids.value.length)

  function estFavori(id) {
    return ids.value.includes(id)
  }
  function basculer(id) {
    ids.value = estFavori(id) ? ids.value.filter((x) => x !== id) : [...ids.value, id]
  }
  function vider() {
    ids.value = []
  }

  return { ids, nombre, estFavori, basculer, vider }
})

const Catalogue = {
  setup() {
    const produits = [{ id: 1, nom: 'Riz' }, { id: 2, nom: 'Café' }, { id: 3, nom: 'Miel' }]
    return { favoris: useFavorisStore(), produits }
  },
  template: \`<ul>
    <li v-for="p in produits" :key="p.id">
      {{ p.nom }}
      <button class="coeur" @click="favoris.basculer(p.id)">{{ favoris.estFavori?.(p.id) ? '♥' : '♡' }}</button>
    </li>
  </ul>\`,
}

const Resume = {
  setup() {
    const store = useFavorisStore()
    const { nombre } = storeToRefs(store)
    const { vider } = store
    return { nombre, vider }
  },
  template: \`<p class="nombre">{{ nombre }} favori(s)</p>
    <button class="vider" :disabled="nombre === 0" @click="vider">Tout enlever</button>\`,
}
</script>

<script setup>
// Le template utilise Resume et Catalogue, déclarés ci-dessus.
</script>

<template>
  <Resume />
  <Catalogue />
</template>
`,
  indices: [
    'Dans un setup store : ref = état, computed = getter, fonction = action.',
    'basculer : ids.value = estFavori(id) ? ids.value.filter(…) : [...ids.value, id]',
    'const { nombre } = storeToRefs(store) garde la réactivité. Les actions se prennent directement : const { vider } = store.',
  ],
  tests: [
    {
      nom: 'Le store ajoute et enlève un favori',
      run: async (t) => {
        await t.mount(); const s = t.module.useFavorisStore();
        s.basculer(1); s.basculer(2);
        t.expect(s.ids).toEqual([1, 2]); t.expect(s.nombre).toBe(2); t.expect(s.estFavori(2)).toBe(true);
        s.basculer(1);
        t.expect(s.ids).toEqual([2]); t.expect(s.estFavori(1)).toBe(false);
      },
    },
    { nom: 'Un clic remplit le cœur', run: async (t) => { const w = await t.mount(); await w.findAll('.coeur')[1].click(); t.expect(w.findAll('.coeur').map((x) => x.text())).toEqual(['♡', '♥', '♡']); } },
    { nom: 'Le résumé suit, dans un autre composant', aide: 'Utilise storeToRefs pour nombre.', run: async (t) => { const w = await t.mount(); t.expect(w.get('.vider').disabled).toBe(true); await w.findAll('.coeur')[0].click(); await w.findAll('.coeur')[2].click(); t.expect(w.get('.nombre').text()).toBe('2 favori(s)'); } },
    { nom: '« Tout enlever » vide les favoris', run: async (t) => { const w = await t.mount(); await w.findAll('.coeur')[0].click(); await w.get('.vider').click(); t.expect(w.get('.nombre').text()).toBe('0 favori(s)'); t.expect(w.findAll('.coeur')[0].text()).toBe('♡'); } },
  ],
};

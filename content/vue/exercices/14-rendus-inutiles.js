export default {
  id: '14-rendus-inutiles',
  titre: 'Trop de rendus',
  type: 'vue',
  consigne: `Ce tableau de 200 produits marche, mais il travaille beaucoup trop. Les tests comptent les rendus et les calculs. **L'affichage ne doit pas changer.**

1. \`Ligne\` reçoit \`selection\` : à chaque clic, les 200 lignes se redessinent. Donne-lui plutôt une prop booléenne \`choisie\`.
2. \`trier()\` est une fonction appelée dans le template : le tri recommence à chaque rendu. Transforme-la en \`computed\` nommé \`tries\`.
3. \`produits\` est une \`ref\` profonde. Passe à \`shallowRef\`, et adapte \`augmenter()\` : elle doit remplacer le tableau **et** le produit modifié.

Garde \`compteurs\` : c'est lui qui mesure ton travail. L'appel \`compteurs.tris++\` reste dans le code qui trie.`,
  depart: `<script>
import { onUpdated } from 'vue'

export const compteurs = { rendus: 0, tris: 0 }

const Ligne = {
  props: { produit: Object, selection: Number },
  emits: ['choisir'],
  setup() {
    onUpdated(() => { compteurs.rendus++ })
  },
  template: \`<li :class="{ choisie: selection === produit.id }" @click="$emit('choisir', produit.id)">
    {{ produit.nom }} : {{ produit.prix }} F
  </li>\`,
}
</script>

<script setup>
import { ref } from 'vue'

const produits = ref(
  Array.from({ length: 200 }, (_, i) => ({ id: i + 1, nom: 'Produit ' + (i + 1), prix: ((i * 37) % 200) * 100 + 100 })),
)
const selection = ref(null)
const clics = ref(0)

function trier() {
  compteurs.tris++
  return produits.value.toSorted((a, b) => a.prix - b.prix)
}

function augmenter() {
  produits.value.find((p) => p.id === 1).prix += 50
}
</script>

<template>
  <button class="clic" @click="clics++">Clics : {{ clics }}</button>
  <button class="augmenter" @click="augmenter">Augmenter le produit 1</button>
  <ul>
    <Ligne v-for="p in trier()" :key="p.id" :produit="p" :selection="selection" @choisir="(id) => (selection = id)" />
  </ul>
</template>

<style>
.choisie { background: #ffe08a; }
ul { max-height: 240px; overflow: auto; }
</style>
`,
  solution: `<script>
import { onUpdated } from 'vue'

export const compteurs = { rendus: 0, tris: 0 }

const Ligne = {
  props: { produit: Object, choisie: Boolean },
  emits: ['choisir'],
  setup() {
    onUpdated(() => { compteurs.rendus++ })
  },
  template: \`<li :class="{ choisie }" @click="$emit('choisir', produit.id)">
    {{ produit.nom }} : {{ produit.prix }} F
  </li>\`,
}
</script>

<script setup>
import { computed, ref, shallowRef } from 'vue'

const produits = shallowRef(
  Array.from({ length: 200 }, (_, i) => ({ id: i + 1, nom: 'Produit ' + (i + 1), prix: ((i * 37) % 200) * 100 + 100 })),
)
const selection = ref(null)
const clics = ref(0)

const tries = computed(() => {
  compteurs.tris++
  return produits.value.toSorted((a, b) => a.prix - b.prix)
})

function augmenter() {
  produits.value = produits.value.map((p) => (p.id === 1 ? { ...p, prix: p.prix + 50 } : p))
}

function choisir(id) {
  selection.value = id
}
</script>

<template>
  <button class="clic" @click="clics++">Clics : {{ clics }}</button>
  <button class="augmenter" @click="augmenter">Augmenter le produit 1</button>
  <ul>
    <Ligne v-for="p in tries" :key="p.id" :produit="p" :choisie="p.id === selection" @choisir="choisir" />
  </ul>
</template>

<style>
.choisie { background: #ffe08a; }
ul { max-height: 240px; overflow: auto; }
</style>
`,
  indices: [
    'Ligne : props { produit: Object, choisie: Boolean }. Dans le parent : :choisie="p.id === selection".',
    'const tries = computed(() => { compteurs.tris++; return produits.value.toSorted(…) }) puis v-for="p in tries".',
    'Avec shallowRef : produits.value = produits.value.map((p) => (p.id === 1 ? { ...p, prix: p.prix + 50 } : p))',
  ],
  tests: [
    {
      nom: 'Affiche les 200 produits triés par prix',
      run: async (t) => {
        const w = await t.mount(); const prix = w.findAll('li').map((l) => Number(l.text().match(/: (\d+) F/)[1]));
        t.expect(prix).toHaveLength(200); t.expect(prix).toEqual([...prix].sort((a, b) => a - b));
      },
    },
    {
      nom: 'Sélectionner redessine au plus 2 lignes',
      aide: 'Passe un booléen à chaque ligne : :choisie="p.id === selection".',
      run: async (t) => {
        const w = await t.mount(); const c = t.module.compteurs;
        await w.findAll('li')[3].click(); c.rendus = 0;
        await w.findAll('li')[8].click();
        t.expect(w.findAll('li.choisie')).toHaveLength(1); t.expect(w.findAll('li')[8].classes('choisie')).toBe(true);
        t.expect(c.rendus).toBeLessThanOrEqual(2);
      },
    },
    {
      nom: 'Un clic sans rapport ne relance pas le tri',
      aide: 'Un computed garde son résultat tant que produits ne change pas.',
      run: async (t) => {
        const w = await t.mount(); const c = t.module.compteurs; const avant = c.tris;
        t.expect(avant).toBeGreaterThan(0);
        await w.get('.clic').click(); await w.get('.clic').click();
        t.expect(w.get('.clic').text()).toBe('Clics : 2'); t.expect(c.tris).toBe(avant);
      },
    },
    {
      nom: 'Augmenter un prix met une seule ligne à jour',
      aide: 'Remplace le tableau et crée un nouvel objet seulement pour le produit 1.',
      run: async (t) => {
        const w = await t.mount(); const c = t.module.compteurs;
        const ligne = () => w.findAll('li').find((l) => l.text().startsWith('Produit 1 :'));
        const avant = ligne().text(); c.rendus = 0;
        await w.get('.augmenter').click();
        t.expect(ligne().text()).not.toBe(avant); t.expect(c.rendus).toBeLessThanOrEqual(1);
      },
    },
  ],
};

# Optimiser une application Vue

## Objectifs

- Trouver ce qui est lent avant de changer le code.
- Éviter les rendus inutiles.
- Alléger la réactivité avec `shallowRef`.
- Charger le code à la demande.
- Afficher une très longue liste sans ralentir.

> [!NOTE]
> La méthode générale (mesurer, structures de données, debounce) est dans la leçon [Optimiser son code](#/javascript/lecon/19-optimisation). Ici, on parle de ce qui est propre à Vue.

## D'abord, mesurer

Il y a deux lenteurs différentes. Les remèdes ne sont pas les mêmes.

| Lenteur | Symptôme | Outils |
|---------|----------|--------|
| **Chargement** | écran blanc au départ | Lighthouse, onglet Réseau, taille du *bundle* |
| **Utilisation** | la frappe ou le défilement accroche | onglet Performance, Vue DevTools (timeline) |

Mesure toujours la version de **production** (`npm run build`, puis `npm run preview`). La version de développement est bien plus lente.

```js
// main.js, en développement : ajoute les composants dans l'onglet Performance
app.config.performance = true
```

Pour savoir qui se redessine, mets un `onUpdated(() => console.log('rendu'))` provisoire dans un composant suspect.

## Comment Vue décide de redessiner

Un composant se redessine quand :

1. une donnée réactive **lue dans son template** change ;
2. une de ses **props** change.

Ses enfants, eux, ne bougent pas si leurs props sont identiques. Vue est donc déjà rapide. Les problèmes viennent souvent de deux erreurs : des props instables, et un état placé trop haut.

### Des props stables

Voici l'exemple classique. Chaque ligne reçoit `idActif` pour savoir si elle est sélectionnée. Quand il change, **toutes** les lignes se redessinent.

```vue demo
<script>
import { computed, onUpdated, ref } from 'vue'

export const rendus = ref({ avant: 0, apres: 0 })

const LigneAvant = {
  props: ['id', 'idActif'],
  setup: () => { onUpdated(() => queueMicrotask(() => rendus.value.avant++)) },
  template: '<li :class="{ actif: id === idActif }">{{ id }}</li>',
}
const LigneApres = {
  props: ['id', 'actif'],
  setup: () => { onUpdated(() => queueMicrotask(() => rendus.value.apres++)) },
  template: '<li :class="{ actif }">{{ id }}</li>',
}
</script>

<script setup>
const actifId = ref(1)
</script>

<template>
  <button @click="actifId = (actifId % 20) + 1">Sélectionner la suivante</button>
  <div style="display:flex; gap:30px">
    <div><b>:id-actif="actifId"</b><p>{{ rendus.avant }} rendus</p>
      <ul><LigneAvant v-for="n in 20" :key="n" :id="n" :id-actif="actifId" /></ul></div>
    <div><b>:actif="n === actifId"</b><p>{{ rendus.apres }} rendus</p>
      <ul><LigneApres v-for="n in 20" :key="n" :id="n" :actif="n === actifId" /></ul></div>
  </div>
</template>

<style>.actif { background: #ffe08a } ul { max-height: 160px; overflow: auto }</style>
```

À chaque clic : 20 rendus à gauche, **2** à droite (l'ancienne et la nouvelle). Donne à l'enfant la réponse, pas de quoi la calculer.

Même idée avec les objets : `:options="{ taille: 3 }"` crée un **nouvel** objet à chaque rendu du parent. Pour un enfant coûteux, sors l'objet du template.

### Descendre l'état

Un champ de recherche dont la valeur vit dans `App.vue` fait redessiner `App.vue` à chaque lettre. Mets le champ et sa valeur dans un petit composant, qui émet seulement le résultat final.

## computed, pas fonction

```vue demo
<script setup>
import { computed, ref } from 'vue'

const nombres = Array.from({ length: 50_000 }, (_, i) => i)
const clics = ref(0)
let appelsFonction = 0
let appelsComputed = 0

const sommeFonction = () => { appelsFonction++; return nombres.reduce((s, n) => s + n, 0) }
const sommeComputed = computed(() => { appelsComputed++; return nombres.reduce((s, n) => s + n, 0) })
</script>

<template>
  <button @click="clics++">Un clic sans rapport ({{ clics }})</button>
  <p>Fonction : {{ sommeFonction() }} — calculée {{ appelsFonction }} fois</p>
  <p>Computed : {{ sommeComputed }} — calculé {{ appelsComputed }} fois</p>
</template>
```

Une fonction dans le template est refaite à **chaque** rendu. Un `computed` garde son résultat.

> [!TIP]
> Un `computed` qui retourne `true / false`, un nombre ou un texte est encore meilleur : si la valeur finale n'a pas changé, Vue ne redessine rien.

## shallowRef : une réactivité légère

`ref()` rend réactif **chaque** niveau d'un objet. Pour 50 000 lignes venues d'une API, c'est beaucoup de travail pour rien. `shallowRef` surveille seulement le remplacement de `.value`.

```vue demo
<script setup>
import { ref, shallowRef } from 'vue'

const resultat = ref('Clique pour mesurer')
const creer = () => Array.from({ length: 100_000 }, (_, i) => ({ id: i, valeur: { n: i } }))

function mesurer(fabrique) {
  const source = fabrique(creer())
  const debut = performance.now()
  let somme = 0
  for (const ligne of source.value) somme += ligne.valeur.n
  return (performance.now() - debut).toFixed(1) + ' ms'
}

function lancer() {
  resultat.value = `ref : ${mesurer(ref)} — shallowRef : ${mesurer(shallowRef)}`
}
</script>

<template>
  <button @click="lancer">Lire 100 000 lignes</button>
  <p>{{ resultat }}</p>
</template>
```

La contrepartie : modifier l'intérieur ne met **rien** à jour. Il faut remplacer la valeur, comme dans les [copies](#/javascript/lecon/10-copies).

```js
const lignes = shallowRef([])

lignes.value.push(x)               // ❌ l'écran ne bouge pas
lignes.value = [...lignes.value, x] // ✅
```

Pour un objet d'une bibliothèque externe (carte, graphique, éditeur), utilise `shallowRef` ou `markRaw` : Vue ne doit pas y toucher.

## v-memo et v-once

- `v-once` : rendu une fois, jamais mis à jour. Pour un contenu vraiment fixe.
- `v-memo="[a, b]"` : saute la mise à jour du bloc tant que `a` et `b` sont identiques.

```vue
<div v-for="p in produits" :key="p.id" v-memo="[p.prix, p.id === actifId]">
  <!-- redessiné seulement si le prix ou la sélection change -->
</div>
```

`v-memo` est utile pour de longues listes (plus de 1 000 lignes). Oublier une dépendance crée un bug d'affichage : mesure d'abord, et utilise-le en dernier.

## Charger le code à la demande

Le premier affichage n'a pas besoin de la page « Statistiques », ni de sa bibliothèque de graphiques.

```js
// Une route : le fichier est téléchargé à la première visite
{ path: '/stats', component: () => import('@/views/StatsView.vue') }
```

```js
// Un composant lourd, affiché rarement
import { defineAsyncComponent } from 'vue'

const Graphique = defineAsyncComponent({
  loader: () => import('./Graphique.vue'),
  loadingComponent: Chargement, // affiché pendant le téléchargement
  errorComponent: Erreur,
  delay: 200,                   // évite un clignotement si c'est rapide
  timeout: 10000,
})
```

Pour voir ce qui pèse lourd, ajoute `rollup-plugin-visualizer` à Vite, ou lis simplement les tailles affichées par `npm run build`.

| Réflexe | Gain fréquent |
|---------|---------------|
| Importer une fonction, pas toute la bibliothèque : `import debounce from 'lodash-es/debounce'` | gros |
| `Intl` au lieu de `moment` | gros |
| Images en WebP / AVIF, avec `loading="lazy"` et des dimensions | souvent le plus gros |
| Moins de polices et de graisses | moyen |

## La liste virtuelle

10 000 lignes dans la page, même simples, ralentissent tout : le navigateur doit les placer et les peindre. On affiche seulement ce qui est visible.

```vue demo
<script setup>
import { computed, ref, shallowRef } from 'vue'

const HAUTEUR = 32
const VISIBLES = 8

const lignes = shallowRef(Array.from({ length: 100_000 }, (_, i) => `Ligne ${i + 1}`))
const defilement = ref(0)

const debut = computed(() => Math.max(0, Math.floor(defilement.value / HAUTEUR) - 3))
const fenetre = computed(() => lignes.value.slice(debut.value, debut.value + VISIBLES + 6))
</script>

<template>
  <p>{{ lignes.length.toLocaleString('fr-FR') }} lignes, {{ fenetre.length }} dans la page</p>
  <div style="height:256px; overflow-y:auto; border:1px solid #ccc" @scroll="defilement = $event.target.scrollTop">
    <div :style="{ height: lignes.length * HAUTEUR + 'px', position: 'relative' }">
      <div :style="{ transform: `translateY(${debut * HAUTEUR}px)` }">
        <div v-for="l in fenetre" :key="l" :style="{ height: HAUTEUR + 'px' }">{{ l }}</div>
      </div>
    </div>
  </div>
</template>
```

Remarque que `debut` est un `computed` : pendant un petit défilement, il garde la même valeur, donc rien n'est redessiné.

En projet, tu peux prendre une bibliothèque (`@tanstack/vue-virtual`, `vue-virtual-scroller`). Elles gèrent les lignes de hauteur variable.

> [!TIP]
> Avant de virtualiser, pose-toi la question : l'utilisateur a-t-il besoin de 10 000 lignes ? Une recherche et des pages suffisent souvent.

## Nettoyer

Une page visitée dix fois ne doit pas laisser dix minuteurs. Tout ce que tu lances toi-même s'arrête dans `onUnmounted` ou `onWatcherCleanup` : minuteurs, écouteurs sur `window`, connexions, observateurs, instances de graphiques.

## La liste de contrôle

1. Mesurer en production.
2. Images et taille du code au premier chargement.
3. Routes et composants lourds à la demande.
4. `computed` au lieu de fonctions dans le template.
5. Props stables, état au plus près.
6. `shallowRef` pour les grandes données.
7. Virtualiser les très longues listes.
8. `v-memo`, en dernier.

## Pièges fréquents

- **Mesurer en mode développement** : les chiffres ne veulent rien dire.
- **`:key="Math.random()"`** : tout est détruit et recréé à chaque rendu.
- **`shallowRef` puis `push`** : l'écran ne bouge pas.
- **Trier dans le template** : `v-for="p in produits.toSorted(…)"` recommence à chaque rendu. Utilise un `computed`.
- **Tout optimiser partout** : tu perds en lisibilité, sans gain visible.

## Résumé

- Deux lenteurs : chargement et utilisation. Mesure la bonne.
- Un composant se redessine si une donnée lue ou une prop change.
- Donne à l'enfant la réponse (`:actif="…"`), pas de quoi la calculer.
- `computed` garde, `shallowRef` allège, `import()` retarde, la liste virtuelle limite.
- Nettoie tout ce que tu lances.

## Pour pratiquer

Fais [Trop de rendus](#/vue/exercice/14-rendus-inutiles) et [Une liste virtuelle](#/vue/exercice/14-liste-virtuelle). Puis le projet [Un tableau de 50 000 lignes](#/vue/tp/09-tableau-rapide).

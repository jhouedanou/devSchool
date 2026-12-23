# Teleport, transitions, directives et erreurs

## Objectifs

- Afficher une fenêtre modale avec `Teleport`.
- Animer une apparition et une liste avec `Transition` et `TransitionGroup`.
- Changer de composant à la volée et le garder en vie avec `KeepAlive`.
- Écrire une directive et un plugin.
- Empêcher une erreur de casser toute la page.

Tu n'utiliseras pas ces outils tous les jours. Mais il faut savoir qu'ils existent, et quand les sortir.

## Teleport : afficher ailleurs dans la page

Une modale écrite au fond d'un composant hérite de ses problèmes : `overflow: hidden`, `z-index`, transformations CSS. `Teleport` déplace le HTML vers un autre endroit, sans changer la logique : les props et les événements marchent comme avant.

```vue demo
<script setup>
import { ref } from 'vue'

const ouverte = ref(false)
</script>

<template>
  <div style="overflow:hidden; height:90px; border:1px dashed #999; padding:8px">
    Zone avec <code>overflow: hidden</code>.
    <button @click="ouverte = true">Ouvrir la modale</button>

    <Teleport to="body">
      <div v-if="ouverte" class="fond" @click.self="ouverte = false" @keydown.esc="ouverte = false">
        <div class="modale" role="dialog" aria-modal="true" aria-label="Exemple">
          <p>Je suis rendue dans &lt;body&gt;.</p>
          <button @click="ouverte = false">Fermer</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style>
.fond { position: fixed; inset: 0; background: rgb(0 0 0 / .5); display: grid; place-items: center }
.modale { background: #fff; padding: 14px; border-radius: 8px }
</style>
```

> [!TIP]
> Une bonne modale se ferme avec Échap, garde le focus à l'intérieur, et le rend au bouton d'origine. L'élément HTML `<dialog>` fait tout ça avec `dialog.showModal()`. Pense à lui en premier.

## Transition : apparaître et disparaître

`Transition` ajoute des classes CSS au bon moment. Tu écris seulement le CSS.

```vue demo
<script setup>
import { ref } from 'vue'

const visible = ref(true)
</script>

<template>
  <button @click="visible = !visible">Basculer</button>
  <Transition name="fondu">
    <p v-if="visible">Bonjour !</p>
  </Transition>
</template>

<style>
.fondu-enter-active, .fondu-leave-active { transition: opacity .4s, transform .4s }
.fondu-enter-from, .fondu-leave-to { opacity: 0; transform: translateX(24px) }
</style>
```

| Classe | Moment |
|--------|--------|
| `fondu-enter-from` | point de départ de l'entrée |
| `fondu-enter-active` | pendant toute l'entrée (durée, courbe) |
| `fondu-leave-active` | pendant toute la sortie |
| `fondu-leave-to` | point d'arrivée de la sortie |

### Une liste : TransitionGroup

Chaque élément a besoin d'une `:key` **unique et stable**. La classe `-move` anime les déplacements.

```vue demo
<script setup>
import { ref } from 'vue'

const liste = ref([1, 2, 3, 4])
let suivant = 5

const ajouter = () => liste.value.splice(1, 0, suivant++)
const melanger = () => { liste.value = liste.value.toSorted(() => Math.random() - 0.5) }
</script>

<template>
  <button @click="ajouter">Ajouter</button> <button @click="melanger">Mélanger</button>
  <TransitionGroup name="liste" tag="ul">
    <li v-for="n in liste" :key="n">Élément {{ n }} <button @click="liste = liste.filter((x) => x !== n)">✕</button></li>
  </TransitionGroup>
</template>

<style>
.liste-move, .liste-enter-active, .liste-leave-active { transition: all .4s }
.liste-enter-from, .liste-leave-to { opacity: 0; transform: translateX(30px) }
.liste-leave-active { position: absolute }
</style>
```

> [!IMPORTANT]
> Certaines personnes ont des vertiges avec les animations. Respecte leur réglage : `@media (prefers-reduced-motion: reduce) { * { transition: none !important } }`.

## Composants dynamiques et KeepAlive

`<component :is="…">` affiche le composant de ton choix. Par défaut, l'ancien est **détruit** : son état est perdu. `KeepAlive` le garde en mémoire.

```vue demo
<script>
import { onActivated, onDeactivated, ref } from 'vue'

const Compteur = {
  setup() {
    onActivated(() => console.log('Compteur : activé'))
    onDeactivated(() => console.log('Compteur : en pause'))
    return { n: ref(0) }
  },
  template: '<button @click="n++">Cliqué {{ n }} fois</button>',
}
const Note = { template: '<textarea placeholder="Écris, change d\'onglet, reviens"></textarea>' }
</script>

<script setup>
import { shallowRef } from 'vue'

const actuel = shallowRef(Compteur)
</script>

<template>
  <button @click="actuel = Compteur">Compteur</button>
  <button @click="actuel = Note">Note</button>
  <hr>
  <KeepAlive :max="5">
    <component :is="actuel" />
  </KeepAlive>
</template>
```

> [!DEFI]
> Enlève `KeepAlive` et refais l'essai. Que devient le compteur ?

## Une directive sur mesure

Une directive agit **directement sur un élément** HTML. Bon usage : focus, détection de clic à l'extérieur, observation du défilement. Pour tout le reste, un composant ou un composable convient mieux.

Dans `<script setup>`, une variable `vQuelqueChose` devient la directive `v-quelque-chose`.

```vue demo
<script setup>
import { ref } from 'vue'

const vFocus = { mounted: (el) => el.focus() }

const vClicDehors = {
  mounted(el, { value: action }) {
    el._dehors = (event) => { if (!el.contains(event.target)) action() }
    document.addEventListener('click', el._dehors)
  },
  unmounted(el) {
    document.removeEventListener('click', el._dehors) // toujours nettoyer
  },
}

const ouvert = ref(false)
</script>

<template>
  <button v-if="!ouvert" @click.stop="ouvert = true">Ouvrir le menu</button>
  <div v-else v-clic-dehors="() => (ouvert = false)" style="border:1px solid #999; padding:10px">
    <input v-focus placeholder="J'ai déjà le focus">
    <p>Clique en dehors pour fermer.</p>
  </div>
</template>
```

## Un plugin

Un plugin ajoute quelque chose à **toute** l'application : composant global, `provide`, directive, configuration. C'est un objet avec une fonction `install`.

```js
// src/plugins/format.js
export default {
  install(app, options = {}) {
    const monnaie = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: options.devise ?? 'XOF' })
    app.provide('format', { prix: (n) => monnaie.format(n) })
  },
}

// main.js
app.use(format, { devise: 'XOF' })
```

Vue Router et Pinia sont des plugins. Rien de magique.

## Quand un composant plante

Sans protection, une erreur dans un widget peut laisser une page à moitié vide. `onErrorCaptured` attrape les erreurs des **descendants**. Tu peux en faire une zone protégée.

```vue demo
<script setup>
import { onErrorCaptured, ref } from 'vue'

const ZoneProtegee = {
  setup() {
    const erreur = ref(null)
    onErrorCaptured((e) => {
      erreur.value = e
      return false // l'erreur s'arrête ici, elle ne remonte plus
    })
    return { erreur }
  },
  template: `
    <div v-if="erreur" style="background:#fdeceb; padding:10px">
      Ce bloc a un problème : {{ erreur.message }}
      <button @click="erreur = null">Réessayer</button>
    </div>
    <slot v-else />`,
}

const Fragile = {
  setup: () => ({ casser: () => { throw new Error('widget cassé') } }),
  template: '<button @click="casser">Casser ce widget</button>',
}
</script>

<template>
  <ZoneProtegee><Fragile /></ZoneProtegee>
  <p>Le reste de la page continue de vivre.</p>
</template>
```

Pour **toutes** les erreurs de l'application, utilise aussi ce point central. C'est là que tu préviens un outil de suivi comme Sentry.

```js
app.config.errorHandler = (erreur, instance, info) => {
  envoyerRapport(erreur, info)
}
```

> [!WARNING]
> `onErrorCaptured` voit les erreurs du rendu, des hooks, des watchers et des gestionnaires d'événements. Elle ne voit pas une erreur dans un `setTimeout`, ni une promesse perdue. Garde tes `try / catch` autour des appels réseau.

## Pièges fréquents

- **`Transition` autour de deux éléments** : il en faut **un seul** à la fois. Utilise `v-if / v-else` avec `mode="out-in"`.
- **`TransitionGroup` avec `:key="index"`** : les animations partent sur le mauvais élément.
- **Une directive sans `unmounted`** : l'écouteur reste, et la mémoire fuit.
- **`ref(Composant)`** au lieu de `shallowRef(Composant)` : Vue avertit, car rendre un composant réactif ne sert à rien et coûte cher.
- **Une erreur capturée et oubliée** : affiche un message et envoie un rapport.

## Résumé

- `Teleport` rend ailleurs, sans changer la logique.
- `Transition` ajoute des classes, tu écris le CSS. `TransitionGroup` anime une liste.
- `<component :is>` change de composant, `KeepAlive` garde son état.
- Directive = accès direct à un élément. Toujours nettoyer.
- `onErrorCaptured` protège une zone, `app.config.errorHandler` centralise.

## Pour pratiquer

Fais [Une modale accessible](#/vue/exercice/13-modale), puis [Une zone protégée](#/vue/exercice/13-zone-protegee).

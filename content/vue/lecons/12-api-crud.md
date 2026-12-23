# Une application connectée à une API

## Objectifs

- Ranger les appels API dans un service, hors des composants.
- Afficher les quatre états : chargement, erreur, vide, résultat.
- Relancer une requête quand un filtre change, et annuler la précédente.
- Créer, modifier et supprimer, avec une mise à jour optimiste.
- Partager les données avec un composable ou un store.

> [!NOTE]
> Il te faut les bases de `fetch`. Si besoin, relis [Appeler une API](#/javascript/lecon/17-api-fetch) et [les cas réels](#/javascript/lecon/18-api-avancee). Les exemples utilisent l'API simulée de devSchool : ils marchent sans internet.

## Trois couches

```text
src/
  services/api.js            fetch, en-têtes, erreurs : ne connaît pas Vue
  composables/useProduits.js état réactif : données, chargement, erreur, actions
  views/ProduitsView.vue     affichage : pas de fetch ici
```

Chaque couche a **un** travail. Tu peux tester le service sans composant, et changer l'écran sans toucher aux requêtes.

### Le service

```js
// src/services/api.js
export class ErreurApi extends Error {
  constructor(statut, donnees) {
    super(donnees?.message ?? `Erreur ${statut}`)
    this.statut = statut
    this.erreurs = donnees?.erreurs ?? {}
  }
}

export async function api(url, { method = 'GET', corps, signal } = {}) {
  const reponse = await fetch(url, {
    method,
    signal,
    headers: corps ? { 'Content-Type': 'application/json' } : {},
    body: corps ? JSON.stringify(corps) : undefined,
  })
  const donnees = reponse.status === 204 ? null : await reponse.json().catch(() => null)
  if (!reponse.ok) throw new ErreurApi(reponse.status, donnees)
  return donnees
}
```

## Les quatre états

```vue demo
<script setup>
import { ref } from 'vue'

const produits = ref([])
const chargement = ref(false)
const erreur = ref(null)

async function charger(url) {
  chargement.value = true
  erreur.value = null
  try {
    const reponse = await fetch(url)
    if (!reponse.ok) throw new Error(`Erreur ${reponse.status}`)
    produits.value = (await reponse.json()).donnees
  } catch (e) {
    erreur.value = e.message
  } finally {
    chargement.value = false
  }
}

charger('/api/produits?page=1&limite=4')
</script>

<template>
  <button @click="charger('/api/produits?page=2&limite=4')">Page 2</button>
  <button @click="charger('/api/produits?q=zzz&page=1')">Vide</button>
  <button @click="charger('/api/erreur/500')">Panne</button>

  <p v-if="chargement">Chargement…</p>
  <p v-else-if="erreur" style="color:#b3261e">Impossible de charger ({{ erreur }})</p>
  <p v-else-if="produits.length === 0">Aucun produit</p>
  <ul v-else>
    <li v-for="p in produits" :key="p.id">{{ p.nom }} : {{ p.prix }} F</li>
  </ul>
</template>
```

L'ordre compte : chargement, puis erreur, puis vide, puis résultat.

> [!TIP]
> Pour une page qui se **recharge** (page 2, filtre), garde les anciennes lignes visibles et baisse leur opacité. L'écran ne clignote plus.

## Une recherche qui ne se trompe pas

Une recherche pendant la frappe a deux problèmes : trop de requêtes, et des réponses dans le désordre. Vue 3.5 donne un outil simple : `onWatcherCleanup`. La fonction donnée est appelée **avant** le prochain déclenchement du watcher, et au démontage du composant.

```vue demo
<script setup>
import { onWatcherCleanup, ref, watch } from 'vue'

const recherche = ref('')
const produits = ref([])
const requetes = ref(0)

watch(recherche, (q) => {
  const controleur = new AbortController()

  const minuteur = setTimeout(async () => {      // debounce : 300 ms sans frappe
    requetes.value++
    try {
      const r = await fetch(`/api/produits?${new URLSearchParams({ q })}`, { signal: controleur.signal })
      produits.value = await r.json()
    } catch (e) {
      if (e.name !== 'AbortError') throw e
    }
  }, 300)

  onWatcherCleanup(() => {   // la recherche a changé : on oublie la précédente
    clearTimeout(minuteur)
    controleur.abort()
  })
}, { immediate: true })
</script>

<template>
  <input v-model="recherche" placeholder="Tape : jus, riz, sac…">
  <p>{{ produits.length }} résultat(s), {{ requetes }} requête(s) envoyée(s)</p>
  <ul><li v-for="p in produits.slice(0, 5)" :key="p.id">{{ p.nom }}</li></ul>
</template>
```

> [!IMPORTANT]
> Appelle `onWatcherCleanup` de façon **synchrone**, jamais après un `await`. Avec un `watch`, tu peux aussi utiliser le 3e paramètre : `watch(source, (valeur, avant, onCleanup) => { … })`.

## Créer, modifier, supprimer

Voici un petit CRUD complet. Lis surtout les trois actions.

```vue demo
<script setup>
import { onMounted, ref } from 'vue'

const taches = ref([])
const nouvelle = ref('')
const message = ref('')

async function api(url, method = 'GET', corps) {
  const r = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: corps && JSON.stringify(corps),
  })
  if (!r.ok) throw new Error(`Erreur ${r.status}`)
  return r.status === 204 ? null : r.json()
}

onMounted(async () => { taches.value = await api('/api/taches') })

// CRÉER : on attend le serveur, car c'est lui qui donne l'id
async function ajouter() {
  if (!nouvelle.value.trim()) return
  const creee = await api('/api/taches', 'POST', { titre: nouvelle.value, faite: false })
  taches.value.push(creee)
  nouvelle.value = ''
}

// MODIFIER : optimiste. On change l'écran, puis on annule si le serveur refuse
async function basculer(tache) {
  tache.faite = !tache.faite
  try {
    await api(`/api/taches/${tache.id}`, 'PATCH', { faite: tache.faite })
  } catch {
    tache.faite = !tache.faite
    message.value = 'Modification impossible'
  }
}

// SUPPRIMER : optimiste aussi, avec une copie de l'ancienne liste
async function supprimer(id) {
  const avant = taches.value
  taches.value = taches.value.filter((t) => t.id !== id)
  try {
    await api(`/api/taches/${id}`, 'DELETE')
  } catch {
    taches.value = avant
    message.value = 'Suppression impossible'
  }
}
</script>

<template>
  <form @submit.prevent="ajouter">
    <input v-model="nouvelle" placeholder="Nouvelle tâche"> <button>Ajouter</button>
  </form>
  <ul>
    <li v-for="t in taches" :key="t.id">
      <label><input type="checkbox" :checked="t.faite" @change="basculer(t)"> {{ t.titre }}</label>
      <button @click="supprimer(t.id)">✕</button>
    </li>
  </ul>
  <p v-if="message">{{ message }}</p>
</template>
```

| Action | Attendre le serveur ? | Pourquoi |
|--------|----------------------|----------|
| Créer | oui | l'`id` vient du serveur, et il peut refuser les données |
| Cocher, aimer, renommer | non, optimiste | l'échec est rare et facile à annuler |
| Supprimer | optimiste, ou demander confirmation | dépend de la gravité |
| Payer | **toujours** oui | ne jamais annoncer un succès avant la preuve |

## Le composable : la même logique, partout

```js
// src/composables/useProduits.js
import { ref, toValue, watchEffect } from 'vue'
import { api } from '@/services/api'

export function useProduits(filtres) {
  const produits = ref([])
  const pages = ref(1)
  const chargement = ref(false)
  const erreur = ref(null)

  watchEffect(async (onCleanup) => {
    const controleur = new AbortController()
    onCleanup(() => controleur.abort())

    const params = new URLSearchParams(toValue(filtres)) // lu AVANT le await : suivi par Vue
    chargement.value = true
    erreur.value = null
    try {
      const r = await api(`/api/produits?${params}`, { signal: controleur.signal })
      produits.value = r.donnees
      pages.value = r.pages
    } catch (e) {
      if (controleur.signal.aborted) return
      erreur.value = e.message
    }
    if (!controleur.signal.aborted) chargement.value = false
  })

  return { produits, pages, chargement, erreur }
}
```

```vue
<script setup>
const q = ref('')
const page = ref(1)
watch(q, () => { page.value = 1 }) // nouvelle recherche : retour à la page 1

const { produits, pages, chargement, erreur } = useProduits(() => ({ q: q.value, page: page.value, limite: 10 }))
</script>
```

Change `q` ou `page` : la requête repart toute seule. Le composant ne contient plus aucun `fetch`.

### Composable ou store ?

- Données d'**une seule** page : composable.
- Données lues par **plusieurs** pages (utilisateur connecté, panier) : store Pinia.
- Beaucoup de pages, cache, rechargement automatique : une bibliothèque comme **TanStack Query** (`@tanstack/vue-query`).

## Les erreurs de formulaire venues du serveur

Un statut `422` contient souvent une erreur par champ. Range-les dans un objet et affiche-les au bon endroit.

```vue demo
<script setup>
import { reactive, ref } from 'vue'

const form = reactive({ nom: '', prix: '' })
const erreurs = ref({})
const envoi = ref(false)
const cree = ref(null)

async function envoyer() {
  envoi.value = true
  erreurs.value = {}
  const r = await fetch('/api/produits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nom: form.nom, prix: Number(form.prix) }),
  })
  const donnees = await r.json()
  if (r.status === 422) erreurs.value = donnees.erreurs
  else cree.value = donnees
  envoi.value = false
}
</script>

<template>
  <form @submit.prevent="envoyer">
    <p><input v-model="form.nom" placeholder="Nom"> <small style="color:#b3261e">{{ erreurs.nom }}</small></p>
    <p><input v-model="form.prix" type="number" placeholder="Prix"> <small style="color:#b3261e">{{ erreurs.prix }}</small></p>
    <button :disabled="envoi">{{ envoi ? 'Envoi…' : 'Créer' }}</button>
  </form>
  <p v-if="cree">Créé avec le numéro {{ cree.id }}</p>
</template>
```

Le bouton désactivé pendant l'envoi évite un problème très courant : le double clic qui crée deux produits.

## En développement : le proxy de Vite

Ton site tourne sur `localhost:5173`, ton API sur `localhost:8000`. Pour éviter CORS, demande à Vite de faire passer les requêtes :

```js
// vite.config.js
export default defineConfig({
  server: { proxy: { '/api': 'http://localhost:8000' } },
})
```

## Pièges fréquents

- **`fetch` dans chaque composant** : le jour où l'adresse change, tu modifies 40 fichiers.
- **Lire une ref après un `await` dans `watchEffect`** : Vue ne la suit pas. Lis tout au début.
- **`chargement` jamais remis à `false`** après une erreur : utilise `finally`, ou vérifie chaque sortie.
- **Remettre `chargement` à `false` pour une requête annulée** : la suivante est encore en cours.
- **`:key="index"`** dans une liste modifiable : l'état des lignes se mélange après une suppression. Utilise l'`id`.

## Résumé

- Service (requêtes) → composable ou store (état) → composant (affichage).
- Quatre états à prévoir : chargement, erreur, vide, résultat.
- `onWatcherCleanup` annule la recherche précédente et son minuteur.
- Optimiste : changer, envoyer, annuler si échec.
- `422` : une erreur par champ. Bouton désactivé pendant l'envoi.

## Pour pratiquer

Fais [Une recherche sans course](#/vue/exercice/12-recherche-annulable), puis [Un CRUD de tâches](#/vue/exercice/12-crud-taches). Ensuite, le projet [Gestion de produits](#/vue/tp/08-gestion-produits).

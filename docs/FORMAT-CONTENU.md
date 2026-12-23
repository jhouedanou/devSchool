# Format du contenu devSchool

Ce document explique comment écrire le contenu du site : leçons, quiz, exercices dans le navigateur et TP.
Le site est **statique** (pas de build). Il lit les fichiers ci-dessous avec `import()` et `fetch()`.

## 1. Arborescence

```
content/
  catalogue.js                  ← ordre des parcours : ['javascript', 'vue', 'nuxt', 'react', 'laravel']
  <parcours>/
    index.js                    ← description du parcours (leçons + TP)
    lecons/<id-lecon>.md        ← texte de la leçon (Markdown)
    quiz/<id-lecon>.js          ← quiz de la leçon (même id que la leçon)
    exercices/<id-exercice>.js  ← exercices de code exécutés dans le navigateur
tp/
  <parcours>/
    README.md                   ← installation du projet de TP
    enonces/<id-tp>.md          ← énoncé de chaque TP (affiché sur le site)
    …                           ← projet réel (Vite, Nuxt, Laravel) + tests + solutions
```

Vérifications :

```bash
node scripts/verifier-contenu.mjs vue        # structure (rapide, sans navigateur)
node scripts/verifier-exercices.mjs vue      # exécute chaque exercice dans Chromium
node scripts/verifier-exercices.mjs vue --exercice=02-compteur
node scripts/verifier-demos.mjs vue          # exécute les exemples interactifs
node scripts/verifier-demos.mjs vue --lecon=10-pinia --montrer   # et affiche leur sortie
node scripts/verifier-projets.mjs            # projets JavaScript (atelier)
```

## 2. `content/<parcours>/index.js`

```js
export default {
  id: 'vue',
  titre: 'Vue.js',
  version: 'Vue 3.5',
  couleur: '#42b883',            // couleur du parcours
  description: 'Une phrase courte.',
  objectifs: ['Créer des composants…', '…'],   // « À la fin, tu sauras… »
  lecons: [
    {
      module: 'Les bases',        // facultatif : regroupe les leçons, avec une barre par module
      id: '01-demarrer',          // = nom des fichiers lecons/01-demarrer.md et quiz/01-demarrer.js
      titre: 'Démarrer avec Vue',
      duree: 20,                  // minutes
      resume: 'Une phrase.',
      exercices: ['01-bonjour'],  // ids dans exercices/ (peut être vide)
      tps: ['01-compteur'],       // TP conseillés après la leçon (facultatif)
    },
  ],
  tps: [
    { id: '01-compteur', titre: 'Compteur borné', duree: 30, niveau: 1, resume: 'Une phrase.' },
  ],
};
```

`niveau` : 1 = facile, 2 = moyen, 3 = avancé.

Deux champs facultatifs : `projet: true` sur un TP affiche « Projet » au lieu de « TP ». `atelier: 'tp/javascript/atelier.html'` sur un parcours indique que ses projets se font sans installation, dans l'atelier.

## 3. Leçons (`lecons/<id>.md`)

- Commence par `# Titre de la leçon`.
- **Français facile** : phrases courtes, explications brèves et précises. Tutoiement.
- Structure conseillée :
  1. `## Objectifs` (3 à 5 puces)
  2. Sections `##` / `###` avec explication courte + exemple de code
  3. `## Pièges fréquents`
  4. `## Résumé` (puces)
- Blocs de code avec langage : `js`, `ts`, `vue`, `jsx`, `tsx`, `html`, `css`, `php`, `blade`, `bash`, `json`.
- Encadrés (style GitHub) :

```md
> [!TIP]
> Astuce utile.

> [!NOTE]
> Information.

> [!WARNING]
> Piège à éviter.

> [!IMPORTANT]
> Point essentiel.
```

- Liens internes : `[l'exercice](#/vue/exercice/01-bonjour)`, `[le TP](#/vue/tp/01-compteur)`, `[la leçon](#/vue/lecon/02-reactivite)`.
- Tableaux Markdown acceptés.
- `> [!DEFI]` : encadré « À toi de jouer », pour demander à l'élève de modifier l'exemple juste au-dessus.

### Exemples interactifs

Ajoute `demo` après le langage. Le bloc devient un éditeur avec son résultat.

| Bloc | Exécution |
|------|-----------|
| ```` ```js demo ```` | Web Worker. `console.log`, `console.table`, `console.time` et `await` direct marchent. Pas de DOM, pas de `import` |
| ```` ```html demo ```` | iframe isolée : une page avec `<style>` et `<script>` |
| ```` ```vue demo ```` | un fichier `.vue`, avec Vue Router et Pinia disponibles |

- Ajoute `erreur` (```` ```js demo erreur ````) si l'exemple doit planter : le vérificateur le sait.
- `fetch('/api/…')` répond avec l'API simulée (`app/runner/api-simulee.js`), sans internet.
- Une boucle infinie est arrêtée, avec un message clair.
- Le bouton « Pas à pas » (exemples `js`) est automatique. Il enregistre au plus 400 étapes : garde des exemples courts.
- Vue : pour écrire plusieurs composants dans un exemple, déclare-les dans le script avec un `template` en texte. Un `<script setup>` vide est ignoré par le compilateur : mets-y au moins un commentaire.

## 4. Quiz (`quiz/<id-lecon>.js`)

Au moins 4 questions (idéalement 6 à 10). Trois types :

```js
export default [
  {
    type: 'unique',                       // une seule bonne réponse
    question: 'Quelle fonction crée une valeur réactive ?',
    code: 'const n = ???(0)',             // facultatif : extrait affiché sous la question
    langage: 'js',                        // facultatif : coloration du code
    choix: ['reactive()', 'ref()', 'watch()'],
    reponse: 1,                           // index (à partir de 0)
    explication: 'ref() enveloppe une valeur…',
  },
  {
    type: 'multiple',                     // plusieurs bonnes réponses
    question: 'Lesquelles sont des directives ?',
    choix: ['v-if', 'v-loop', 'v-for', 'v-model'],
    reponses: [0, 2, 3],
    explication: '…',
  },
  {
    type: 'texte',                        // réponse à taper (code à trous)
    question: 'Complète la route.',
    code: "Route::____('/articles', [ArticleController::class, 'index']);",
    langage: 'php',
    acceptees: ['get'],                   // comparaison sans majuscules ni espaces en trop
    explication: '…',
  },
];
```

Règles : `explication` obligatoire. Les choix sont mélangés à l'affichage, donc **pas** de « toutes les réponses ci-dessus ».
Le quiz est réussi à 70 %. L'examen final du parcours tire 20 questions au hasard dans tous les quiz.

## 5. Exercices dans le navigateur (`exercices/<id>.js`)

L'élève écrit du code dans un éditeur ; les tests tournent dans une iframe isolée (`app/runner/`).

```js
export default {
  id: '02-compteur',                     // = nom du fichier
  titre: 'Un compteur réactif',
  type: 'vue',                           // 'js' | 'vue' | 'nuxt' | 'react'
  consigne: `Markdown : ce qu'il faut faire, en étapes courtes.`,
  depart: `…code de départ…`,            // doit compiler et faire échouer au moins un test
  solution: `…solution…`,                // doit passer tous les tests
  indices: ['Premier indice', 'Deuxième indice'],
  apercuFetch: { '/api/users': [{ id: 1, nom: 'Ada' }] }, // facultatif : réponses de fetch dans l'aperçu
  tests: [
    {
      nom: 'Affiche 0 au départ',
      aide: 'Facultatif : conseil affiché si le test échoue.',
      run: async (t) => {
        const w = await t.mount();
        t.expect(w.find('.valeur').text()).toBe('0');
      },
    },
  ],
};
```

### Code de l'élève selon le type

| type    | L'élève écrit | Bibliothèques |
|---------|---------------|---------------|
| `js`    | un module JS : `export function …` | aucune |
| `vue`   | un fichier `.vue` complet (`<script setup>`, `<template>`, `<style scoped>`) ; `import { ref } from 'vue'` | Vue 3.5, `vue-router` et `pinia`. Pinia est neuve à chaque montage. Pour le routeur : `<script> export const router = createRouter({ history: createMemoryHistory(), routes }) </script>` |
| `nuxt`  | un fichier `.vue` façon Nuxt : **auto-imports** (`ref`, `computed`, `useState`, `useFetch`, `useAsyncData`, `$fetch`, `useRoute`, `navigateTo`, `useHead`, `useSeoMeta`, `createError`…) sans import, aussi dans le template (`$route`, `navigateTo`), `<NuxtLink>` disponible, `lang="ts"` accepté, `await useFetch()` en haut du script accepté ; `query` accepte des refs, `pick` et `transform` marchent | Vue 3.5 + simulation de Nuxt (pas de serveur, pas de plugins) |
| `react` | un module JSX : `import { useState } from 'react'` + `export default function App() {}` | **React 18.3** (pas de `use`, `useActionState`, `useOptimistic` : garde ces sujets pour les TP locaux en React 19) |

Un exercice `js` peut avoir un champ `page` (du HTML). Il a alors un aperçu : la page est affichée, puis la fonction exportée par défaut est appelée avec l'élément racine.

### Règles importantes pour les tests

- `run` est **sérialisé** avec `toString()` puis rejoué dans l'iframe : il ne doit utiliser **aucune variable extérieure**. Tout passe par `t`.
- Écris toujours `run: async (t) => { … }`.
- Dans `depart` et `solution` (chaînes entre backticks), échappe `` \` `` et `\${`.
- Chaque test tourne sur un module **neuf** (code de l'élève ré-exécuté, composant remonté).
- Délai max : 4 s par test.

### API `t` disponible dans les tests

| API | Rôle |
|-----|------|
| `t.module` | exports du code de l'élève (`t.module.somme(1, 2)`, `t.module.default`) |
| `await t.mount(props?, { slots? })` | monte le composant par défaut (Vue/Nuxt/React). Retourne une enveloppe `w` |
| `t.expect(x)` | `toBe`, `toEqual`, `toContain`, `toMatch`, `toHaveLength`, `toBeTruthy`, `toBeFalsy`, `toBeNull`, `toBeUndefined`, `toBeDefined`, `toBeGreaterThan(OrEqual)`, `toBeLessThan(OrEqual)`, `toBeCloseTo`, `toBeInstanceOf`, `toBeTypeOf`, `toThrow`, `toHaveBeenCalled`, `toHaveBeenCalledTimes`, `toHaveBeenCalledWith`, et `.not` |
| `t.fn(impl?)` | fonction espion (comme `vi.fn()`), `f.mock.calls` |
| `await t.tick()` | attend la mise à jour du DOM |
| `await t.pause(ms)` | attend `ms` millisecondes (le rendu est mis à jour) |
| `await t.wait(() => { … })` | réessaie la fonction jusqu'à ce qu'elle ne lève plus d'erreur (1,5 s max) |
| `t.mockFetch(gestionnaire)` | remplace `fetch`. Objet `{ '/api/users': [...] }` (correspondance par sous-chaîne) ou fonction `(url, init) => données`. Retourne la liste des appels `[{ url, method, body, json }]` |
| `t.reponse(corps, statut)` | crée une `Response` (pour simuler une erreur 404/500) |
| `t.api({ latence })` | installe l'API simulée (`/api/produits`…). Retourne la liste des appels |
| `t.page(html?)` | crée un bloc HTML dans la page de test. Sans argument : le champ `page` de l'exercice |
| `t.logs` | textes affichés avec `console.log` pendant le test |
| `t.nuxt` | (type `nuxt`) `t.nuxt.route` (à remplir AVANT `mount` : `t.nuxt.route.params.id = '3'`), `t.nuxt.navigations` (chemins passés à `navigateTo`), `t.nuxt.etats` (refs de `useState`), `t.nuxt.head.title` |
| `t.document`, `t.window` | DOM de l'iframe |

Enveloppe `w` (retour de `mount`) et éléments (`w.find(...)`) :

| Méthode | Rôle |
|---------|------|
| `w.find(sel)` | premier élément (ne lève pas d'erreur s'il manque : `exists()` → `false`) |
| `w.get(sel)` | comme `find` mais lève une erreur claire s'il manque |
| `w.findAll(sel)` | tableau d'éléments |
| `w.findByText('Ajouter', 'button')` | élément le plus profond qui contient ce texte |
| `.exists()`, `.text()` (espaces normalisés), `.html()`, `.attributes(nom?)`, `.classes(nom?)`, `.value`, `.checked`, `.disabled`, `.isVisible()` | lecture |
| `await .click()`, `await .setValue(v)`, `await .trigger('keyup', { key: 'Enter' })`, `await .submit()` | actions (le rendu est mis à jour après) |
| `await w.setProps({ … })`, `await w.unmount()` | composant monté |

Pour tester un événement émis (Vue) ou un callback (React) : passe un espion en prop.

```js
run: async (t) => {
  const onAjout = t.fn();
  const w = await t.mount({ onAjout });          // Vue : écoute l'événement « ajout »
  await w.find('input').setValue('Lait');
  await w.find('form').submit();
  t.expect(onAjout).toHaveBeenCalledWith('Lait');
},
```

Pour un test asynchrone (fetch) :

```js
run: async (t) => {
  t.mockFetch({ '/api/users': [{ id: 1, nom: 'Ada' }] });
  const w = await t.mount();
  await t.wait(() => t.expect(w.findAll('li')).toHaveLength(1));
},
```

## 6. Travaux pratiques (`tp/<parcours>/`)

Chaque parcours a **un seul projet** de TP, avec de vrais outils :

| Parcours | Projet | Tests |
|----------|--------|-------|
| `tp/javascript` | HTML + modules, sans installation | l'atelier, dans le navigateur |
| `tp/vue` | Vite + Vue 3 | Vitest + Vue Test Utils |
| `tp/react` | Vite + React 19 | Vitest + Testing Library |
| `tp/nuxt` | Nuxt 4 | Vitest + @nuxt/test-utils |
| `tp/laravel` | Laravel (squelette complet, sans `vendor/`) | PHPUnit (`php artisan test`) |

Chaque TP a :

- un énoncé `tp/<parcours>/enonces/<id>.md` (commence par `# Titre`, puis : Objectif, Ce que tu vas pratiquer, Fichiers à modifier, Étapes, Lancer les tests, Pour aller plus loin) ;
- des tests automatiques ;
- une solution dans `tp/<parcours>/solutions/<id>/` ;
- une commande pour vérifier que **toutes les solutions passent** les tests.

Dans les énoncés, les chemins sont relatifs au dossier du projet (`tp/vue/`).

### Projets JavaScript (`tp/javascript/`)

- `exercices/<id>/` et `solutions/<id>/` : un `index.html` complet. Sa première balise est `<script src="../../outils/page.js">`, précédée de `api-simulee.js` si le projet appelle une API.
- `tests/<id>.js` : `export default [{ nom, aide, run: async (t) => { … } }]`. Chaque test ouvre une page neuve.
- `t` : `expect`, `importer('fichier.js')`, `un(sel)`, `tous(sel)`, `texte(sel)`, `textes(sel)`, `visible(sel)`, `clic(sel)`, `saisir(sel, valeur)`, `envoyer(form)`, `touche(sel, 'Escape')`, `attendre(fn)`, `pause(ms)`, `recharger()`, `appels()`, `panne(oui)`, `fenetre`.

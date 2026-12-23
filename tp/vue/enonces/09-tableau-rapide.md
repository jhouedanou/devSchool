# Un tableau de 50 000 lignes

## Objectif

Un client veut voir **toutes** ses ventes dans un tableau : 50 000 lignes, avec recherche, tri et total. Ton tableau doit rester fluide, même sur un téléphone moyen.

## Ce que tu vas pratiquer

- [`shallowRef`, `computed` et la liste virtuelle](#/vue/lecon/14-optimisations) ;
- découper un calcul en étapes, pour refaire seulement ce qui change ;
- un [composable](#/vue/lecon/08-composables) testable sans composant ;
- un tableau accessible, avec `aria-sort`.

## Fichiers à modifier

- `exercices/09-tableau-rapide/useTableau.js`
- `exercices/09-tableau-rapide/TableauRapide.vue`

## L'idée : une chaîne de computed

```text
lignes ──► index (textes normalisés)
   │          │
   └──────────┴──► filtrees ──► resultats (triés) ──► visibles (30 lignes)
        recherche ───┘   │         tri ──┘             défilement ──┘
                         └──► total
```

Chaque flèche est une dépendance. Tu changes le tri ? Vue garde `index`, `filtrees` et `total`, et recalcule seulement `resultats`. C'est gratuit : il suffit de **découper**.

## Étapes

1. **`useTableau.js`** (TODO 1 à 7). Suis la chaîne ci-dessus, un `computed` par étape.
2. **Mesure.** Entoure le tri avec `console.time`. Essaie `localeCompare`, puis `Intl.Collator`. Note la différence.
3. **La liste virtuelle** (TODO 8, 9 et 12).
4. **Le tri par colonne** (TODO 10 et 11).
5. **Le retour en haut.** Après une recherche, remets le défilement à 0. Sinon, l'utilisateur voit un tableau vide.

> [!WARNING]
> `lignes.value.sort(…)` modifie les données d'origine, et `shallowRef` ne le voit pas. Utilise `toSorted`.

## Lancer les tests

Depuis le dossier `tp/vue` :

```bash
npm test -- 09-tableau-rapide
```

Dans la galerie (`npm run dev`), le tableau reçoit 50 000 lignes. Ouvre l'onglet **Performance** de `F12`, enregistre un défilement, et regarde les tâches longues.

## Critères de réussite

- La recherche ignore les accents et les majuscules.
- Six recherches sur 50 000 lignes prennent moins de 1,5 seconde au total.
- La page contient moins de 40 lignes à la fois.
- Un clic sur un titre trie, un deuxième clic inverse.
- Modifier une ligne ne recrée pas les autres.

## Pour aller plus loin

- Ajoute un debounce de 150 ms sur la recherche. Est-ce encore utile ?
- Permets de modifier un montant dans le tableau avec `modifier()`.
- Exporte les résultats en CSV.
- Déplace le tri dans un Web Worker et essaie avec 500 000 lignes.

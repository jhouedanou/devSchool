# Le juste prix

## Objectif

L'ordinateur cache un prix entre 1 et 100. Le joueur a 7 essais. À chaque essai, le jeu répond « plus », « moins » ou « gagné ».

L'écran est déjà fait. Toi, tu écris les **règles** : c'est le cerveau du jeu.

## Ce que tu vas pratiquer

- les [variables](#/javascript/lecon/02-variables) et les [conditions](#/javascript/lecon/03-conditions) ;
- une [boucle](#/javascript/lecon/04-boucles) `for…of` ;
- les [fonctions](#/javascript/lecon/05-fonctions) avec `return`.

## Fichier à modifier

`exercices/01-juste-prix/jeu.js`

## Étapes

1. **`tirerPrix(min, max, hasard)`**. `hasard()` donne un nombre comme `0.42`. Multiplie-le par le nombre de possibilités, arrondis vers le bas avec `Math.floor`, puis ajoute `min`.
2. **`comparer(secret, essai)`**. Traite d'abord le cas `'invalide'` et sors tout de suite avec `return`. Les autres cas deviennent simples.
3. **`creerMessage(resultat, reste)`**. Regarde bien : « plus » et « moins » donnent presque la même phrase. Une seule ligne avec un modèle suffit pour les deux.
4. **`etatPartie(essais, secret)`**. Si un des essais est bon, la partie est gagnée. Sinon, compte les essais.

> [!TIP]
> Fais une fonction à la fois. Sauvegarde, reviens sur l'atelier, regarde le test passer au vert.

## Pour aller plus loin

- Ajoute un niveau « difficile » : de 1 à 1000, avec 10 essais.
- Garde le meilleur score. Tu auras besoin de `localStorage` (leçon 13).
- Quelle est la meilleure stratégie du joueur ? Pourquoi 7 essais suffisent-ils toujours ? Indice : à chaque essai, coupe l'intervalle en deux.

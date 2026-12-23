# Jeu de memory

## Objectif

Douze cartes cachées, six paires. Le joueur retourne deux cartes. Pareilles ? Elles restent. Différentes ? Elles se cachent après un court délai.

## Ce que tu vas pratiquer

- une [classe](#/javascript/lecon/15-classes-modules) avec des getters ;
- deux modules : les règles d'un côté, l'écran de l'autre ;
- `setTimeout` et `clearTimeout`, vus avec les [closures](#/javascript/lecon/14-portee-closures) ;
- l'injection : le mélange est un paramètre, donc les tests peuvent l'enlever.

## Fichiers à modifier

- `exercices/04-jeu-memory/jeu.js`
- `exercices/04-jeu-memory/main.js`

## Étapes

### Les règles (`jeu.js`)

1. **Constructeur** : double les symboles, mélange, puis crée les cartes. L'`id` est la position après le mélange.
2. **`visibles`** et **`gagne`** : un `filter` et un `every`.
3. **`retourner(id)`** : le cœur du jeu. Commence par les cas à ignorer. Puis demande-toi : combien de cartes sont visibles maintenant ?
4. **`cacherVisibles()`**.

### L'écran (`main.js`)

5. **`afficher()`** dessine tout à partir de `jeu`. L'écran ne garde aucune information à lui.
6. **Le clic** : appelle `jeu.retourner(…)`, affiche, et regarde le résultat. `'ratée'` ? Lance un minuteur.
7. **« Nouvelle partie »** : que se passe-t-il si on clique pendant le délai ? L'ancien minuteur cache des cartes de la nouvelle partie. Annule-le.

> [!NOTE]
> Aucun test ne vérifie l'étape 7. C'est un bug discret : essaie de le provoquer à la main.

## Pour aller plus loin

- Ajoute un chronomètre.
- Garde le meilleur score dans `localStorage`.
- Ajoute un choix de difficulté : 4, 6 ou 10 paires.
- Ajoute une animation CSS de retournement.

# Liste de courses

## Objectif

Ta première application complète. L'utilisateur ajoute des articles, les coche, les filtre et les supprime. Il ferme la page, revient le lendemain : sa liste est toujours là.

Cette fois, tu écris la logique **et** l'écran.

## Ce que tu vas pratiquer

- [lire et modifier la page](#/javascript/lecon/11-dom) ;
- [événements, formulaire et délégation](#/javascript/lecon/12-evenements) ;
- [localStorage, JSON et try / catch](#/javascript/lecon/13-json-stockage-erreurs) ;
- séparer la logique (`liste.js`) et l'écran (`main.js`).

## Fichiers à modifier

- `exercices/03-liste-de-courses/liste.js`
- `exercices/03-liste-de-courses/main.js`

## Le plan

Retiens ce cercle. C'est le cœur de toutes les applications modernes, Vue compris.

```text
l'utilisateur agit → les données changent → on sauvegarde → on redessine
        ↑                                                        │
        └────────────────────────────────────────────────────────┘
```

Dans `main.js`, **une seule** fonction change les données : `changer()`. Elle sauvegarde et redessine. Impossible d'oublier une étape.

## Étapes

1. Écris `liste.js` (TODO 1 à 5). Les quatre premiers tests passent.
2. Écris `afficher()` (TODO 7 et 8). Pour voir quelque chose, mets un faux article dans `articles` au départ, puis enlève-le.
3. Écris `changer()` (TODO 9), puis l'envoi du formulaire (TODO 10).
4. Cocher et supprimer avec un seul écouteur sur `#liste` (TODO 11). La case à cocher déclenche `change`.
5. Les filtres et le bouton « Enlever » (TODO 12).
6. Relis la sauvegarde au démarrage (TODO 6).

> [!TIP]
> Recharge la page de l'aperçu, regarde `F12` → **Application** → **Local Storage**. Tes données y sont, en JSON.

## Pour aller plus loin

- Ajoute une quantité à chaque article.
- Permets de modifier un nom avec un double-clic.
- Ajoute « Annuler la suppression » pendant 5 secondes.
- Refais ce projet en Vue après le [TP Liste de tâches](#/vue/tp/02-todo-list), et compare la taille du code.

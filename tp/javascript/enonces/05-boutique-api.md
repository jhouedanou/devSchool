# Boutique connectée à une API

## Objectif

Une page de gestion de produits, comme dans un vrai travail : recherche, tri, pages, ajout, suppression, et des messages clairs quand le serveur a un problème.

L'API est simulée, donc tout marche **sans internet**. Son code est dans `app/runner/api-simulee.js`, avec la liste des adresses en haut du fichier.

## Ce que tu vas pratiquer

- un [client d'API](#/javascript/lecon/17-api-fetch) avec sa propre classe d'erreur ;
- l'[annulation, la mise à jour optimiste et la pagination](#/javascript/lecon/18-api-avancee) ;
- le [debounce](#/javascript/lecon/19-optimisation) ;
- un seul objet `etat`, une seule fonction `afficher()`.

## Fichiers à modifier

- `exercices/05-boutique-api/api.js`
- `exercices/05-boutique-api/main.js`

## Étapes

1. **`api.js`** (TODO 1 à 4). Quand `requete()` marche, les trois autres fonctions tiennent en deux lignes.
2. **`afficher()`** (TODO 5 à 7). Écris-la entièrement avant le chargement. Teste-la en changeant `etat` à la main.
3. **`charger()`** (TODO 8). Écris d'abord la version simple. Ajoute ensuite l'annulation.
4. **Recherche, tri, pages** (TODO 9 et 10). Change `etat`, puis appelle `charger()`. Rien d'autre.
5. **Suppression optimiste** (TODO 11) : garder, changer, envoyer, annuler si échec.
6. **Ajout** (TODO 12). Le serveur vérifie les données et renvoie une erreur par champ.

Les quatre états de l'écran :

| État | `#etat` | `#reessayer` |
|------|---------|--------------|
| chargement | `Chargement…` | caché |
| erreur | `Impossible de charger les produits` | visible |
| vide | `Aucun produit` | caché |
| résultat | (vide) | caché |

> [!TIP]
> Dans l'aperçu, ouvre `F12` → **Console** et tape `__panne = true` (choisis l'iframe du projet, ou utilise « Ouvrir seul »). Le serveur tombe en panne : idéal pour voir tes messages d'erreur.

## Pour aller plus loin

- Permets de modifier un prix (`PATCH`) directement dans la liste.
- Garde la recherche et la page dans l'adresse (`history.replaceState`), pour pouvoir partager le lien.
- Ajoute un cache de 10 secondes par page.
- Passe à l'API **réelle** du serveur local : enlève la ligne `api-simulee.js` de `index.html`. `npm run dev` répond aussi sur `/api/…`. Tu verras alors tes requêtes dans l'onglet Réseau.

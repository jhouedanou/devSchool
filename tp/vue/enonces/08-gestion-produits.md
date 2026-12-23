# Gestion de produits avec une API

## Objectif

Tu construis une vraie page de gestion, comme en entreprise : une liste paginée, une recherche, un tri, un prix modifiable, un ajout avec validation et une suppression. Le tout résiste aux pannes.

L'API est **simulée sur ta machine**. Pas besoin d'internet : `npm run dev` répond sur `/api/…`.

## Ce que tu vas pratiquer

- trois couches : [service, store, composant](#/vue/lecon/12-api-crud) ;
- un store [Pinia](#/vue/lecon/10-pinia) avec des actions asynchrones ;
- l'annulation, le debounce et la mise à jour optimiste ;
- les erreurs `422` affichées sous chaque champ.

## Fichiers à modifier

Dans `exercices/08-gestion-produits/` :

- `services/api.js` : les requêtes ;
- `stores/produits.js` : l'état et les actions ;
- `GestionProduits.vue` : la page ;
- `FormulaireProduit.vue` : l'ajout.

## Étapes

### 1. Le service (TODO 1 à 5)

Écris `requete()`, puis les quatre fonctions. Elles tiennent en une ligne chacune.

### 2. Le store (TODO 6 à 10)

- `charger()` est la plus importante. Une requête annulée ne doit toucher ni à `erreur`, ni à `chargement`.
- `creer()` ne met **pas** de `try / catch` : l'erreur doit arriver jusqu'au formulaire.
- `changerPrix()` et `supprimer()` sont optimistes. Garde l'ancien tableau, crée un nouveau tableau, puis envoie.

> [!TIP]
> Ne modifie pas un produit sur place (`p.prix = prix`). Si tu crées de nouveaux objets, revenir en arrière tient en une ligne : `produits.value = avant`.

### 3. La page (TODO 11 à 18)

| Élément | Sélecteur |
|---------|-----------|
| Recherche, tri | `recherche`, `tri` |
| États | `chargement`, `erreur`, `vide` |
| Bouton « Réessayer » | `reessayer` |
| Ligne, nom, prix, suppression | `produit`, `nom`, `prix`, `supprimer` |
| Pagination | `precedent`, `page`, `suivant` |

Chaque sélecteur est un attribut `data-test="…"`.

### 4. Le formulaire (TODO 19)

Le serveur valide. Toi, tu affiches ses messages au bon endroit.

## Lancer les tests

Depuis le dossier `tp/vue` :

```bash
npm test -- 08-gestion-produits
```

Les tests sont en trois groupes : service, store, composant. Avance dans cet ordre.

## Critères de réussite

- La recherche envoie une seule requête quand on tape vite.
- Une vieille réponse ne remplace jamais une nouvelle.
- Une panne affiche un message, et « Réessayer » marche.
- Prix et suppression sont instantanés, et reviennent si le serveur refuse.
- Un prix négatif est refusé sans appeler le serveur.
- Les erreurs `422` apparaissent sous chaque champ.

## Pour aller plus loin

- Garde la recherche et la page dans l'URL avec Vue Router (`route.query`).
- Demande une confirmation avant de supprimer, avec ta [modale](#/vue/exercice/13-modale).
- Ajoute une connexion : la page est visible seulement avec un jeton.
- Remplace l'API simulée par une vraie API Laravel : c'est le sujet du [parcours Laravel](#/laravel).

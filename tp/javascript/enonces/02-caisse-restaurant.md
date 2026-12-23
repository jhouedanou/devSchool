# Caisse de restaurant

## Objectif

Tu écris le moteur d'une caisse : ajouter un plat, enlever un plat, calculer la remise, la TVA et le total, puis imprimer un ticket bien aligné.

L'écran est fourni. Tous les calculs sont à toi.

## Ce que tu vas pratiquer

- [`map`, `filter`, `reduce`, `some`](#/javascript/lecon/07-methodes-tableaux) ;
- les [objets](#/javascript/lecon/08-objets) et le comptage par clé ;
- les [copies sans modifier l'original](#/javascript/lecon/10-copies) ;
- `padStart` et `join` pour [mettre en forme un texte](#/javascript/lecon/09-textes-nombres-dates).

## Fichier à modifier

`exercices/02-caisse-restaurant/caisse.js`

## Étapes

1. **`ajouter`** et **`retirerUn`**. Ce sont les recettes « ajouter » et « modifier » de la leçon 10. Pour `retirerUn`, diminue d'abord avec `map`, puis nettoie avec `filter`.
2. **`sousTotal`** avec `reduce`. N'oublie pas la valeur de départ `0`.
3. **`calculerRemise`**. Attention aux limites : 10 000 F exactement donne droit à 5 %.
4. **`calculerTotaux`** réutilise les fonctions d'avant. Aucune formule écrite deux fois.
5. **`compterParCategorie`** : l'astuce `(compte[cle] ?? 0) + quantite`.
6. **`creerTicket`**. Écris d'abord une petite fonction `ligne(gauche, montant)`. Tout le reste devient facile.

> [!WARNING]
> Les tests **gèlent** les données. Si tu écris `commande.push(…)`, tu auras « Cannot add property ». C'est voulu : retourne un nouveau tableau.

## Pour aller plus loin

- Ajoute un pourboire facultatif.
- Trie le ticket par catégorie : plats, accompagnements, boissons.
- Ajoute un bouton « Annuler » qui revient à la commande d'avant. Comme tu ne modifies jamais l'ancienne commande, il suffit de la garder dans un tableau.

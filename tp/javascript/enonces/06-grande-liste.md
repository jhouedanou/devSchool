# 20 000 lignes sans ralentir

## Objectif

Afficher et filtrer 20 000 clients. Avec 20 000 lignes dans la page, un téléphone souffre. Tu vas construire une **liste virtuelle** : la page contient une vingtaine de lignes, et l'utilisateur croit qu'elles sont toutes là.

## Ce que tu vas pratiquer

- [mesurer, puis optimiser](#/javascript/lecon/19-optimisation) ;
- préparer un index de recherche une seule fois ;
- calculer quelles lignes sont visibles ;
- `requestAnimationFrame` et le debounce.

## Fichiers à modifier

- `exercices/06-grande-liste/outils.js`
- `exercices/06-grande-liste/main.js`

## Comprendre la liste virtuelle

```text
#cadre (400 px, défile)        #espace (800 000 px de haut)
┌──────────────────────┐       lignes 1 à 9 995     → pas dans la page
│ ligne 10 001         │       lignes 9 996 à 10 015 → dans la page
│ ligne 10 002         │       lignes suivantes      → pas dans la page
│ …                    │
└──────────────────────┘
```

- `#espace` est vide mais **aussi haut** que toute la liste. La barre de défilement est donc juste.
- Chaque ligne créée est placée à sa vraie position avec `translateY(index × 40px)`.
- Au défilement, on calcule les nouvelles lignes visibles et on remplace les anciennes.

## Étapes

1. **Mesure d'abord.** Avant de coder, essaie la version naïve : dans `main.js`, remplace `slice(0, 100)` par rien du tout et entoure l'appel avec `console.time`. Note le résultat.
2. **`fenetreVisible`** (TODO 2). Fais le calcul sur papier avec un défilement de 400 et des lignes de 40 : la première ligne visible est la numéro 10.
3. **`creerRecherche`** (TODO 1). Normaliser un texte coûte cher. Fais-le une fois par client, au démarrage. La fonction retournée garde l'index dans sa closure.
4. **`debounce`** (TODO 3).
5. **L'écran** (TODO 4 à 8). Mets la hauteur de `#espace`, puis branche le défilement et la recherche.
6. **Mesure encore.** Compare avec ton premier chiffre.

> [!WARNING]
> Avec `slice(debut, fin).map(…)`, l'index du `map` repart à 0. La vraie position est `debut + i`.

## Pour aller plus loin

- Ajoute un tri par nom ou par ville, sans trier à chaque frappe.
- Garde les éléments `.ligne` et change seulement leur texte (recyclage). Mesure le gain.
- Déplace la recherche dans un Web Worker et essaie avec 500 000 clients.

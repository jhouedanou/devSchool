# map, filter, reduce et compagnie

## Objectifs

- Transformer une liste avec `map`.
- Garder certains éléments avec `filter`.
- Chercher avec `find`, `some`, `every`.
- Trier avec `toSorted`.
- Résumer une liste en une valeur avec `reduce`.
- Enchaîner ces méthodes.

Ces méthodes sont **partout** dans Vue, dans les API et dans les tableaux de bord. Prends ton temps ici.

## L'idée

Tu donnes une petite fonction. La méthode l'applique à **chaque** élément.

| Je veux… | Méthode | Résultat |
|----------|---------|----------|
| transformer chaque élément | `map` | un tableau de même taille |
| garder certains éléments | `filter` | un tableau plus petit ou égal |
| trouver le premier qui convient | `find` | un élément ou `undefined` |
| savoir s'il y en a au moins un | `some` | `true` / `false` |
| savoir si tous conviennent | `every` | `true` / `false` |
| trier | `toSorted` | un nouveau tableau |
| obtenir une seule valeur | `reduce` | ce que tu veux |
| juste faire une action | `forEach` | rien |

## map : transformer

```js demo
const prix = [1000, 2500, 800]

const prixTtc = prix.map((p) => p * 1.18)
console.log(prixTtc)

const etiquettes = prix.map((p) => `${p} F`)
console.log(etiquettes)
console.log('Original intact :', prix)
```

`map` prend une valeur et en rend une autre. Trois éléments entrent, trois éléments sortent.

Voici ce que `map` fait pour toi, écrit avec une boucle :

```js
const resultat = []
for (const p of prix) {
  resultat.push(p * 1.18)
}
```

## filter : garder

La fonction répond à la question « je le garde ? » par vrai ou faux.

```js demo
const notes = [12, 7, 15, 9, 18]

const reussies = notes.filter((n) => n >= 10)
console.log(reussies)

const mots = ['chat', '', 'chien', '']
console.log(mots.filter((m) => m !== ''))
```

## Avec une liste d'objets

Dans la vraie vie, tu manipules des listes d'objets. Un objet regroupe des informations : `produit.nom` lit son nom. Tout est expliqué à la leçon suivante.

```js demo
const produits = [
  { nom: 'Riz', prix: 4500, stock: 12 },
  { nom: 'Café', prix: 2500, stock: 0 },
  { nom: 'Huile', prix: 1500, stock: 7 },
]

const noms = produits.map((p) => p.nom)
console.log(noms)

const disponibles = produits.filter((p) => p.stock > 0)
console.log(disponibles)

const cafe = produits.find((p) => p.nom === 'Café')
console.log(cafe)

console.log('Une rupture ?', produits.some((p) => p.stock === 0))
console.log('Tout < 5000 ?', produits.every((p) => p.prix < 5000))
```

> [!DEFI]
> Affiche seulement les noms des produits à moins de 3000 F. Il faut un `filter`, puis un `map`.

## Trier

`toSorted` compare les éléments **deux par deux**. Ta fonction reçoit `a` et `b`, et retourne un nombre :

- négatif : `a` passe avant ;
- positif : `b` passe avant ;
- zéro : pareil.

```js demo
const nombres = [10, 9, 100, 1]

console.log(nombres.toSorted())                 // ❌ trie comme des textes
console.log(nombres.toSorted((a, b) => a - b))  // croissant
console.log(nombres.toSorted((a, b) => b - a))  // décroissant

const eleves = [{ nom: 'Zoé', note: 12 }, { nom: 'Élise', note: 17 }, { nom: 'Awa', note: 15 }]

console.log(eleves.toSorted((a, b) => b.note - a.note).map((e) => e.nom))
console.log(eleves.toSorted((a, b) => a.nom.localeCompare(b.nom, 'fr')).map((e) => e.nom))
```

`localeCompare` range bien les accents : Élise se place entre Awa et Zoé.

> [!TIP]
> Retiens : `a - b` = du plus petit au plus grand. `b - a` = l'inverse.

## reduce : résumer

`reduce` parcourt la liste en gardant un **résultat en cours**, comme une calculatrice.

```js demo
const montants = [1000, 2500, 800]

const total = montants.reduce((somme, m) => {
  console.log(`somme = ${somme}, je rajoute ${m}`)
  return somme + m
}, 0) // 0 : valeur de départ

console.log('Total :', total)
```

Si tu ne fais qu'un seul « Pas à pas » dans cette leçon, fais celui-ci : `somme` et `m` changent à chaque tour.

- 1er paramètre : le résultat jusqu'ici.
- 2e paramètre : l'élément en cours.
- À la fin : la valeur de départ. **Ne l'oublie jamais.**

### Regrouper

```js demo
const ventes = [
  { ville: 'Abidjan', montant: 100 },
  { ville: 'Bouaké', montant: 50 },
  { ville: 'Abidjan', montant: 70 },
]

const parVille = ventes.reduce((total, v) => {
  total[v.ville] = (total[v.ville] ?? 0) + v.montant
  return total
}, {})

console.log(parVille)
console.log(Object.groupBy(ventes, (v) => v.ville)) // regroupe sans additionner
```

> [!NOTE]
> Si un `reduce` devient difficile à lire, écris une boucle `for…of`. Un code clair vaut mieux qu'un code court.

## Enchaîner

Chaque méthode rend un tableau : tu peux continuer avec un point.

```js demo
const commandes = [
  { client: 'Awa', montant: 12000, payee: true },
  { client: 'Yao', montant: 5000, payee: false },
  { client: 'Fatou', montant: 30000, payee: true },
  { client: 'Koffi', montant: 8000, payee: true },
]

const resultat = commandes
  .filter((c) => c.payee)
  .toSorted((a, b) => b.montant - a.montant)
  .slice(0, 2)
  .map((c) => `${c.client} : ${c.montant} F`)

console.log(resultat)
```

Lis de haut en bas : les commandes payées, de la plus grande à la plus petite, les deux premières, en texte.

## Pièges fréquents

- **Oublier `return` avec des accolades** : `map((p) => { p * 2 })` donne des `undefined`.
- **Utiliser `map` pour faire une action** : si tu n'utilises pas le résultat, prends `forEach` ou `for…of`.
- **`reduce` sans valeur de départ** : erreur si le tableau est vide.
- **Confondre `find` et `filter`** : `find` donne **un** élément, `filter` donne **un tableau**.
- **`sort` modifie le tableau d'origine** : préfère `toSorted`.

## Résumé

- `map` transforme, `filter` garde, `find` cherche.
- `some` = au moins un, `every` = tous.
- `toSorted((a, b) => a - b)` trie des nombres sans toucher l'original.
- `reduce((resultat, element) => …, depart)` résume en une valeur.
- Ces méthodes s'enchaînent.

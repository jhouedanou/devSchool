# Les tableaux

## Objectifs

- Créer un tableau et lire un élément.
- Ajouter, enlever et remplacer des éléments.
- Chercher si une valeur est présente.
- Savoir quelles méthodes modifient le tableau d'origine.

## Une liste ordonnée

Un tableau range plusieurs valeurs, dans l'ordre. Chaque valeur a un **index**, son numéro. Le premier index est **0**.

```js demo
const villes = ['Abidjan', 'Bouaké', 'Korhogo']

console.log(villes)
console.log(villes[0])      // le premier
console.log(villes[2])      // le troisième
console.log(villes.length)  // combien d'éléments
console.log(villes[10])     // undefined : rien à cet endroit
```

| Index | 0 | 1 | 2 |
|-------|---|---|---|
| Valeur | Abidjan | Bouaké | Korhogo |

Avec trois éléments, le dernier index est 2. Pour lire le dernier sans compter, utilise `at(-1)` :

```js demo
const notes = [12, 15, 9, 18]

console.log(notes[notes.length - 1]) // ancienne façon
console.log(notes.at(-1))            // façon moderne
console.log(notes.at(-2))            // l'avant-dernier
```

## Ajouter et enlever

| Où ? | Ajouter | Enlever |
|------|---------|---------|
| À la fin | `push(x)` | `pop()` |
| Au début | `unshift(x)` | `shift()` |

```js demo
const file = ['Awa', 'Yao']

file.push('Fatou')
console.log('push    ', file)

file.unshift('Koffi')
console.log('unshift ', file)

const dernier = file.pop()
console.log('pop     ', file, '→', dernier)

const premier = file.shift()
console.log('shift   ', file, '→', premier)
```

`pop` et `shift` **retournent** l'élément enlevé.

> [!NOTE]
> Le tableau est déclaré avec `const`, et pourtant on le modifie. `const` interdit de **remplacer** la variable (`file = […]`). Il n'interdit pas de changer ce qu'il y a dedans.

## Remplacer et couper

```js demo
const menu = ['garba', 'alloco', 'kedjenou', 'foutou']

menu[1] = 'attiéké'            // remplace l'élément 1
console.log(menu)

console.log(menu.slice(1, 3))  // copie de l'index 1 à 3 (3 non compris)
console.log(menu)              // slice n'a rien changé

menu.splice(1, 2)              // enlève 2 éléments à partir de l'index 1
console.log(menu)              // splice a modifié le tableau
```

> [!WARNING]
> `slice` **copie**, `splice` **modifie**. Les noms se ressemblent beaucoup.

## Chercher

```js demo
const panier = ['riz', 'huile', 'café']

console.log(panier.includes('huile'))  // true
console.log(panier.includes('sucre'))  // false
console.log(panier.indexOf('café'))    // 2
console.log(panier.indexOf('sucre'))   // -1 : absent
```

## Assembler

```js demo
const matin = ['pain', 'café']
const soir = ['riz', 'poisson']

const journee = [...matin, ...soir]  // ... étale les éléments
console.log(journee)

console.log(journee.join(', '))      // tableau → texte
console.log('a-b-c'.split('-'))      // texte → tableau
```

> [!DEFI]
> Crée un tableau de trois tâches. Ajoutes-en une au début, enlève la dernière, puis affiche le tout sur une ligne avec ` → ` entre chaque tâche.

## Modifier ou copier ?

Certaines méthodes changent le tableau. D'autres en donnent un nouveau. Il faut le savoir.

| Modifie l'original | Donne une copie |
|--------------------|-----------------|
| `push`, `pop`, `shift`, `unshift` | `slice`, `concat`, `[...liste]` |
| `splice` | `toSpliced` |
| `sort` | `toSorted` |
| `reverse` | `toReversed` |

```js demo
const nombres = [3, 1, 2]

const triee = nombres.toSorted()
console.log('copie triée :', triee)
console.log('original    :', nombres)

nombres.sort()
console.log('après sort  :', nombres)
```

## Pièges fréquents

- **Lire `liste[liste.length]`** : c'est toujours `undefined`. Le dernier est à `length - 1`.
- **Copier avec `=`** : `const b = a` ne copie pas. Les deux noms désignent le même tableau (leçon 10).
- **Comparer deux tableaux avec `===`** : `[1] === [1]` vaut `false`. Ce sont deux boîtes différentes.
- **Trier des nombres avec `sort()` seul** : `[10, 9, 1].sort()` donne `[1, 10, 9]`, car il compare des textes. Leçon suivante.

## Résumé

- Le premier index est `0`. `liste.length` donne le nombre d'éléments.
- `push` / `pop` à la fin, `unshift` / `shift` au début.
- `includes` cherche une valeur, `indexOf` donne sa position ou `-1`.
- `slice` copie, `splice` modifie.
- `[...a, ...b]` assemble, `join` et `split` passent du tableau au texte.

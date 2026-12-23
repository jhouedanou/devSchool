# Opérateurs et conditions

## Objectifs

- Comparer deux valeurs avec `===`, `!==`, `<`, `>`.
- Choisir quoi faire avec `if`, `else if`, `else`.
- Combiner des conditions avec `&&`, `||` et `!`.
- Savoir ce qui est « vrai » ou « faux » pour JavaScript.
- Donner une valeur par défaut avec `??`.

## Comparer

Une comparaison donne toujours `true` (vrai) ou `false` (faux).

```js demo
const age = 20

console.log(age > 18)    // plus grand que
console.log(age >= 20)   // plus grand ou égal
console.log(age === 20)  // égal
console.log(age !== 20)  // différent
```

### Trois signes égal, pas deux

`===` compare la valeur **et** le type. `==` convertit avant de comparer, et ça donne des surprises.

```js demo
console.log('5' === 5)  // false : un texte n'est pas un nombre
console.log('5' == 5)   // true  : converti en silence
console.log(0 == '')    // true  : piège !
console.log(0 === '')   // false
```

> [!IMPORTANT]
> Utilise toujours `===` et `!==`.

## if, else if, else

```js demo
const note = 14

if (note >= 16) {
  console.log('Très bien')
} else if (note >= 10) {
  console.log('Réussi')
} else {
  console.log('À retravailler')
}
```

JavaScript lit les conditions de haut en bas. Il exécute **le premier** bloc vrai, puis saute les autres.

> [!DEFI]
> Change `note` pour voir les trois messages. Ajoute ensuite un cas « Assez bien » à partir de 12. Où faut-il le placer ?

## Combiner des conditions

| Opérateur | Se lit | Vrai si |
|-----------|--------|---------|
| `a && b` | a **et** b | les deux sont vrais |
| `a \|\| b` | a **ou** b | au moins un est vrai |
| `!a` | **non** a | a est faux |

```js demo
const age = 25
const aUnBillet = true
const estInterdit = false

console.log(age >= 18 && aUnBillet)
console.log(age < 12 || age > 65)

if (age >= 18 && aUnBillet && !estInterdit) {
  console.log('Entre !')
}
```

Pour un intervalle, il faut écrire **deux** comparaisons : `age >= 12 && age <= 18`. L'écriture `12 <= age <= 18` ne marche pas.

## Vrai, faux, et presque

Dans un `if`, JavaScript convertit la valeur en vrai ou faux. Seules ces valeurs sont **fausses** (on dit *falsy*) :

`false`, `0`, `-0`, `0n`, `''` (texte vide), `null`, `undefined`, `NaN`.

Tout le reste est **vrai** (*truthy*), même un tableau vide.

```js demo
console.log(Boolean(''))       // false
console.log(Boolean('non'))    // true : un texte non vide
console.log(Boolean(0))        // false
console.log(Boolean('0'))      // true : encore un texte non vide
console.log(Boolean([]))       // true : attention !

const nom = ''
if (nom) {
  console.log('Bonjour ' + nom)
} else {
  console.log('Tu as oublié ton nom')
}
```

## Le ternaire

Une version courte de `if … else` quand tu veux **une valeur**.

```js demo
const stock = 0
const message = stock > 0 ? 'En stock' : 'Épuisé'
console.log(message)
```

Lis-le ainsi : « stock > 0 **?** alors `En stock` **:** sinon `Épuisé` ». Garde-le pour les cas simples.

## Valeur par défaut avec ??

`a ?? b` donne `b` seulement si `a` vaut `null` ou `undefined`.

```js demo
const pseudo = null
console.log(pseudo ?? 'Anonyme')

const remise = 0
console.log(remise ?? 10)  // 0 : le zéro est gardé
console.log(remise || 10)  // 10 : || remplace toutes les valeurs « fausses »
```

> [!WARNING]
> Pour une valeur par défaut, choisis `??`. Avec `||`, un vrai `0` ou un texte vide serait remplacé.

## Accès prudent avec ?.

`?.` s'arrête et donne `undefined` si la valeur de gauche n'existe pas. Sans lui, c'est une erreur.

```js demo
const client = { nom: 'Awa' } // un objet : leçon 8

console.log(client.adresse?.ville)              // undefined, pas d'erreur
console.log(client.adresse?.ville ?? 'inconnue')
```

## switch

Utile pour comparer **une** valeur à beaucoup de cas.

```js demo
const jour = 'samedi'

switch (jour) {
  case 'samedi':
  case 'dimanche':
    console.log('Week-end')
    break
  case 'vendredi':
    console.log('Presque !')
    break
  default:
    console.log('Au travail')
}
```

> [!DEFI]
> Mets `jour` à `'vendredi'`, puis enlève le `break` qui suit. Que se passe-t-il ? Sans `break`, JavaScript continue dans le cas suivant.

## Pièges fréquents

- **`if (x = 5)`** : un seul `=` range une valeur. Écris `===`.
- **`if (jour === 'samedi' || 'dimanche')`** : toujours vrai, car `'dimanche'` est un texte non vide. Écris `jour === 'samedi' || jour === 'dimanche'`.
- **Tester un tableau vide avec `if (liste)`** : toujours vrai. Teste `liste.length > 0`.
- **Mettre le cas général en premier** : `note >= 10` avant `note >= 16` cache le deuxième cas.

## Résumé

- `===` et `!==` pour comparer, toujours.
- `if / else if / else` : le premier bloc vrai gagne.
- `&&` = et, `||` = ou, `!` = non.
- Sont faux : `false`, `0`, `''`, `null`, `undefined`, `NaN`.
- `condition ? a : b` choisit une valeur. `a ?? b` donne une valeur par défaut. `a?.b` évite une erreur.

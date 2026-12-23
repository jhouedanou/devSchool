# Variables et types

## Objectifs

- Ranger une valeur dans une variable avec `const` ou `let`.
- Reconnaître les types de base : texte, nombre, booléen, `undefined`, `null`.
- Construire un texte avec un modèle `` `…${valeur}…` ``.
- Convertir un texte en nombre.

## Une variable est une boîte avec un nom

Tu mets une valeur dans la boîte. Ensuite, tu utilises son nom.

```js demo
const prenom = 'Awa'
const age = 28

console.log(prenom)
console.log(age)
console.log(prenom, 'a', age, 'ans')
```

Le signe `=` ne veut pas dire « est égal à ». Il veut dire « **reçoit** » : `age` reçoit `28`.

## const ou let ?

- `const` : la variable ne sera **pas** remplacée.
- `let` : la variable **peut** être remplacée.

```js demo
let score = 0
console.log('Au début :', score)

score = score + 10
console.log('Après une réponse :', score)

score += 5 // raccourci pour score = score + 5
console.log('Après un bonus :', score)

score++ // ajoute 1
console.log('À la fin :', score)
```

Avec `const`, une nouvelle valeur est refusée :

```js demo erreur
const pays = "Côte d'Ivoire"
pays = 'Bénin'
```

> [!TIP]
> Utilise `const` par défaut. Passe à `let` seulement quand la valeur doit changer. Ton code devient plus facile à lire : on sait tout de suite ce qui bouge.

> [!NOTE]
> Tu verras parfois `var` dans du vieux code. Il a des règles surprenantes. Ne l'utilise plus.

## Bien nommer

Un bon nom évite un commentaire.

| Règle | Exemple |
|-------|---------|
| Lettres, chiffres, `_` et `$`. Pas d'espace, pas de tiret | `prixTotal` |
| Ne commence pas par un chiffre | `note1`, pas `1note` |
| Style « camelCase » | `nombreDeClients` |
| Un nom qui dit ce que c'est | `prixTtc`, pas `x` |

## Les types de base

`typeof` donne le type d'une valeur.

```js demo
console.log(typeof 'Bonjour')   // string : un texte
console.log(typeof 42)          // number : un nombre
console.log(typeof 3.14)        // number aussi : un seul type pour tous
console.log(typeof true)        // boolean : vrai ou faux
console.log(typeof undefined)   // undefined : pas encore de valeur
console.log(typeof null)        // object : une vieille erreur du langage
```

### undefined et null

- `undefined` : JavaScript dit « il n'y a pas encore de valeur ».
- `null` : **toi**, tu dis « il n'y a rien, exprès ».

```js demo
let telephone
console.log(telephone) // undefined : jamais rempli

telephone = '07 00 00 00 00'
telephone = null       // on l'efface volontairement
console.log(telephone)
```

## Les textes

Trois écritures existent :

```js demo
const a = 'guillemets simples'
const b = "guillemets doubles"
const ville = 'Abidjan'
const c = `J'habite à ${ville}` // modèle : on insère une valeur

console.log(a)
console.log(b)
console.log(c)
console.log(`2 + 3 = ${2 + 3}`)
```

Le caractère `` ` `` s'appelle un **accent grave** (ou backtick). Sur un clavier français : `AltGr + 7`. Dans `${ }`, tu peux mettre une variable ou un calcul.

> [!DEFI]
> Crée deux variables `produit` et `prix`. Affiche une phrase comme `Le café coûte 2500 F` avec un modèle.

## Les nombres

```js demo
console.log(10 + 3)   // addition
console.log(10 - 3)   // soustraction
console.log(10 * 3)   // multiplication
console.log(10 / 4)   // division : 2.5
console.log(10 % 3)   // reste de la division : 1
console.log(2 ** 10)  // puissance : 1024
console.log(5 / 0)    // Infinity
console.log('abc' * 2) // NaN : « Not a Number », calcul impossible
```

Le reste `%` est très utile : un nombre est **pair** si `n % 2` vaut `0`.

## Attention au + avec un texte

`+` additionne deux nombres. Mais si un des deux est un texte, il **colle** les deux.

```js demo
console.log(5 + 5)       // 10
console.log('5' + 5)     // '55'
console.log('5' - 2)     // 3 : le - n'existe que pour les nombres

const saisie = '12'      // un champ de formulaire donne toujours un texte
console.log(saisie + 1)          // '121'
console.log(Number(saisie) + 1)  // 13
```

### Convertir

```js demo
console.log(Number('42'))        // 42
console.log(Number('42 F'))      // NaN : refuse tout ce qui n'est pas un nombre
console.log(parseInt('42 F'))    // 42 : lit le nombre au début
console.log(Number(''))          // 0 : surprenant !
console.log(String(42) + '!')    // '42!'
console.log(Number.isNaN(Number('abc'))) // true : c'est bien NaN
```

## Pièges fréquents

- **Oublier que la saisie est un texte** : convertis avec `Number()` avant de calculer.
- **Changer une `const`** : utilise `let` si la valeur doit changer.
- **Mettre `${}` dans des guillemets simples** : `'${ville}'` affiche `${ville}`. Il faut des accents graves.
- **Chercher NaN avec `===`** : `NaN === NaN` vaut `false`. Utilise `Number.isNaN(x)`.

## Résumé

- `const` par défaut, `let` si la valeur change, jamais `var`.
- Types de base : `string`, `number`, `boolean`, `undefined`, `null`.
- `` `Bonjour ${prenom}` `` insère une valeur dans un texte.
- `+` colle les textes. Convertis avec `Number()` avant un calcul.
- `%` donne le reste d'une division.

# Les fonctions

## Objectifs

- Écrire une fonction, avec des paramètres et un `return`.
- Lire et écrire une fonction fléchée `=>`.
- Donner une valeur par défaut à un paramètre.
- Passer une fonction à une autre fonction.

## Une fonction est une recette

Tu l'écris **une fois**. Tu l'utilises **autant que tu veux**, avec des ingrédients différents.

```js demo
function saluer(prenom) {
  console.log(`Bonjour ${prenom} !`)
}

saluer('Awa')
saluer('Yao')
```

- `saluer` est le **nom** de la fonction.
- `prenom` est un **paramètre** : une boîte vide, remplie à chaque appel.
- `'Awa'` est un **argument** : la valeur envoyée.
- `saluer('Awa')` est un **appel**. Sans parenthèses, rien ne se passe.

## return : rendre un résultat

`return` envoie une valeur à celui qui a appelé la fonction. Puis la fonction s'arrête.

```js demo
function prixTtc(prixHt) {
  return prixHt * 1.18
}

const total = prixTtc(1000)
console.log(total)
console.log(prixTtc(500) + prixTtc(200))
```

Avec « Pas à pas », tu vois l'exécution **entrer** dans la fonction, puis en **sortir** avec le résultat.

### Afficher n'est pas retourner

C'est la confusion la plus courante. `console.log` **montre** une valeur au développeur. `return` **donne** la valeur au programme.

```js demo
function doubleAffiche(n) {
  console.log(n * 2)
}

function doubleRetourne(n) {
  return n * 2
}

const a = doubleAffiche(5)   // affiche 10…
console.log('a =', a)        // …mais a vaut undefined

const b = doubleRetourne(5)
console.log('b =', b)
```

> [!TIP]
> Une bonne fonction calcule et **retourne**. C'est l'appelant qui décide d'afficher. Elle devient facile à réutiliser et à tester.

## Sortir tôt

Traite d'abord les cas impossibles. Le reste du code est plus simple.

```js demo
function diviser(a, b) {
  if (b === 0) return 'Division par zéro impossible'
  return a / b
}

console.log(diviser(10, 2))
console.log(diviser(10, 0))
```

## Valeur par défaut et paramètres libres

```js demo
function creerCompte(nom, role = 'lecteur') {
  return `${nom} (${role})`
}
console.log(creerCompte('Awa'))
console.log(creerCompte('Yao', 'admin'))

// ...nombres rassemble tous les arguments dans un tableau
function additionner(...nombres) {
  let somme = 0
  for (const n of nombres) somme += n
  return somme
}
console.log(additionner(1, 2, 3, 4))
```

## Les fonctions fléchées

Une écriture plus courte, très utilisée. Ces trois fonctions font la même chose :

```js demo
function carre1(n) {
  return n * n
}

const carre2 = (n) => {
  return n * n
}

const carre3 = (n) => n * n // une seule expression : return automatique

console.log(carre1(4), carre2(4), carre3(4))
```

Dès que tu mets des accolades `{ }`, il faut écrire `return` toi-même.

> [!WARNING]
> Pour retourner un objet sans `return`, entoure-le de parenthèses : `(nom) => ({ nom })`. Sinon, JavaScript prend les accolades pour le corps de la fonction.

## Une fonction est une valeur

Tu peux ranger une fonction dans une variable, ou la **donner à une autre fonction**. On l'appelle alors un *callback* (« rappelle-moi »).

```js demo
function repeter(fois, action) {
  for (let i = 1; i <= fois; i++) {
    action(i)
  }
}

repeter(3, (n) => console.log(`Tour ${n}`))
repeter(2, (n) => console.log('★'.repeat(n)))
```

Remarque : on passe `action` **sans parenthèses**. Avec des parenthèses, on l'appellerait tout de suite.

Tu vas voir des callbacks partout : clics, minuteurs, tableaux, API.

> [!DEFI]
> Écris une fonction `appliquer(n, operation)` qui retourne `operation(n)`. Appelle-la avec `(x) => x * 10`, puis avec `(x) => x + 1`.

## La portée : où vit une variable

Une variable créée dans une fonction n'existe **que** dans cette fonction.

```js demo
const ville = 'Abidjan' // visible partout

function decrire() {
  const quartier = 'Cocody' // visible seulement ici
  return `${quartier}, ${ville}`
}

console.log(decrire())
console.log(typeof quartier) // 'undefined' : inconnu dehors
```

## Pièges fréquents

- **Oublier `return`** : la fonction donne `undefined`.
- **Écrire `return` puis aller à la ligne** : JavaScript ajoute un `;` et retourne `undefined`. Garde la valeur sur la même ligne.
- **`onclick = saluer()`** : appelle la fonction tout de suite. Écris `saluer` ou `() => saluer('Awa')`.
- **Une fonction qui fait trois choses** : découpe-la en trois.

## Résumé

- `function nom(a, b) { return … }` ou `const nom = (a, b) => …`.
- `return` donne un résultat et arrête la fonction.
- `(role = 'lecteur')` donne une valeur par défaut.
- Un callback est une fonction donnée à une autre fonction.
- Une variable locale ne sort pas de sa fonction.

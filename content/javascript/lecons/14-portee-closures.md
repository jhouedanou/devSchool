# Portée, closures et this

## Objectifs

- Savoir où une variable est visible.
- Comprendre et utiliser une closure.
- Éviter les pièges de `this`.
- Annuler un minuteur.

## La portée : des boîtes dans des boîtes

Chaque paire d'accolades crée une boîte. De l'intérieur, on voit l'extérieur. L'inverse est faux.

```js demo
const pays = "Côte d'Ivoire"

function voyage() {
  const ville = 'Bouaké'

  if (true) {
    const hotel = 'Le Baobab'
    console.log(pays, ville, hotel) // voit tout
  }

  console.log(typeof hotel) // undefined : hors de sa boîte
}

voyage()
```

JavaScript cherche une variable dans la boîte actuelle, puis dans celle qui l'entoure, et ainsi de suite.

### Le même nom dans deux boîtes

```js demo
const message = 'dehors'

function test() {
  const message = 'dedans' // une autre variable, qui cache la première
  console.log(message)
}

test()
console.log(message)
```

### Utiliser avant de déclarer

```js demo erreur
saluer() // une « function » est connue dès le début du fichier

function saluer() {
  console.log('Bonjour')
}

console.log(age) // const et let ne le sont pas : erreur
const age = 28
```

## La closure : une fonction avec un sac à dos

Une fonction **garde l'accès** aux variables de l'endroit où elle est née, même quand cet endroit a fini son travail. C'est une **closure** (fermeture).

```js demo
function creerCompteur() {
  let compte = 0 // privé : invisible du dehors

  return function () {
    compte++
    return compte
  }
}

const compteurA = creerCompteur()
const compteurB = creerCompteur()

console.log(compteurA()) // 1
console.log(compteurA()) // 2
console.log(compteurB()) // 1 : son propre sac à dos
console.log(typeof compte) // undefined : personne ne peut tricher
```

Essaie « Pas à pas » : `compte` réapparaît à chaque appel, alors que `creerCompteur` est terminée depuis longtemps.

Image : la fonction part avec un sac à dos. Dedans, il y a `compte`. Chaque appel de `creerCompteur` prépare un nouveau sac.

### À quoi ça sert ?

**1. Préparer une fonction avec un réglage**

```js demo
const creerRemise = (taux) => (prix) => prix * (1 - taux / 100)

const soldes = creerRemise(20)
const vip = creerRemise(50)

console.log(soldes(10000), vip(10000))
```

**2. Se souvenir d'un résultat**

```js demo
function uneSeuleFois(fn) {
  let deja = false
  let resultat
  return (...args) => {
    if (!deja) {
      deja = true
      resultat = fn(...args)
    }
    return resultat
  }
}

const demarrer = uneSeuleFois(() => {
  console.log('Démarrage…')
  return 'prêt'
})

console.log(demarrer())
console.log(demarrer()) // pas de deuxième démarrage
```

Les composables de Vue (`useCompteur()`) reposent exactement sur ce principe.

> [!DEFI]
> Modifie `creerCompteur` pour qu'il accepte une valeur de départ et un pas : `creerCompteur(10, 5)` donne 15, puis 20.

## Les minuteurs

```js demo
console.log('début')

setTimeout(() => console.log('après 500 ms'), 500)

let n = 0
const id = setInterval(() => {
  n++
  console.log('tic', n)
  if (n === 3) clearInterval(id) // toujours prévoir l'arrêt
}, 300)

console.log('fin du code, les minuteurs arrivent après')
```

`setTimeout` attend **au moins** le délai. Il rend un numéro, utile pour annuler avec `clearTimeout(numero)`.

## this : qui m'a appelé ?

Dans une fonction normale, `this` dépend de **la façon de l'appeler** : c'est l'objet à gauche du point.

```js demo
const joueur = {
  nom: 'Awa',
  sePresenter() {
    return `Je suis ${this?.nom}`
  },
}

console.log(joueur.sePresenter()) // this = joueur

const detachee = joueur.sePresenter
console.log(detachee())           // plus de point : this est perdu
```

Une fonction **fléchée** n'a pas son propre `this`. Elle garde celui de l'endroit où elle est écrite. C'est ce qu'on veut dans un callback :

```js demo
const minuteur = {
  secondes: 0,
  demarrer() {
    setTimeout(() => {
      this.secondes++ // fléchée : this = minuteur
      console.log('Avec une fléchée :', this.secondes)
    }, 100)
  },
}
minuteur.demarrer()
```

| Situation | `this` |
|-----------|--------|
| `objet.methode()` | `objet` |
| `fonction()` | `undefined` (en mode module) |
| fonction fléchée | celui de l'extérieur |
| `fonction.call(x)` | `x` |

> [!TIP]
> Avec Vue et la Composition API, tu n'écris presque jamais `this`. Mais tu le croiseras dans les classes et dans l'ancien code.

## Pièges fréquents

- **Méthode écrite en fléchée** : `{ nom: 'A', dire: () => this.nom }` ne marche pas. Écris `dire() { … }`.
- **Donner une méthode en callback** : `setTimeout(joueur.sePresenter, 100)` perd `this`. Écris `setTimeout(() => joueur.sePresenter(), 100)`.
- **Oublier `clearInterval`** : le minuteur tourne pour toujours et garde des données en mémoire.
- **Trop de variables globales** : n'importe qui peut les changer.

## Résumé

- De l'intérieur, on voit l'extérieur. Jamais l'inverse.
- Une closure garde les variables de sa naissance : idéal pour un état privé.
- `setTimeout` / `clearTimeout`, `setInterval` / `clearInterval`.
- `this` = l'objet avant le point. Une fléchée garde le `this` de l'extérieur.

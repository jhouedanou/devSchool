# Classes et modules

## Objectifs

- Écrire une classe avec un constructeur, des méthodes et des champs privés.
- Réutiliser une classe avec `extends`.
- Découper un programme en fichiers avec `import` et `export`.
- Séparer la logique de l'affichage.

## Une classe est un moule

Tu décris le moule une fois. Tu fabriques ensuite autant d'objets que tu veux avec `new`. Chaque objet fabriqué est une **instance**.

```js demo
class Produit {
  constructor(nom, prix) {
    this.nom = nom
    this.prix = prix
  }

  prixTtc() {
    return this.prix * 1.18
  }
}

const riz = new Produit('Riz', 5000)
const cafe = new Produit('Café', 2500)

console.log(riz)
console.log(riz.prixTtc(), cafe.prixTtc())
console.log(riz instanceof Produit)
```

- `constructor` est appelé par `new`. Il prépare l'objet.
- `this` est l'objet en cours de fabrication ou d'utilisation.

## Champs privés, getters et static

`#` rend un champ **privé** : seul le code de la classe peut y toucher.

```js demo
class Compte {
  #solde = 0 // privé

  constructor(titulaire) {
    this.titulaire = titulaire
  }

  deposer(montant) {
    if (montant <= 0) throw new Error('Montant incorrect')
    this.#solde += montant
  }

  get solde() { // getter : se lit comme une propriété
    return this.#solde
  }

  static comparer(a, b) { // appartient à la classe, pas à l'objet
    return b.solde - a.solde
  }
}

const awa = new Compte('Awa')
awa.deposer(5000)
console.log(awa.solde)          // pas de parenthèses
console.log(awa)                // #solde est invisible

const yao = new Compte('Yao')
yao.deposer(9000)
console.log([awa, yao].sort(Compte.comparer).map((c) => c.titulaire))
```

> [!DEFI]
> Ajoute une méthode `retirer(montant)`. Elle lève une erreur si le solde est trop bas.

## Hériter

`extends` part d'une classe existante. `super` appelle le parent.

```js demo
class Animal {
  constructor(nom) { this.nom = nom }
  parler() { return `${this.nom} fait un bruit` }
}

class Chien extends Animal {
  parler() { return `${super.parler()} : ouaf !` }
}

console.log(new Animal('Éléphant').parler())
console.log(new Chien('Rex').parler())
```

Un usage très utile : créer **ta** famille d'erreurs.

```js demo
class ErreurApi extends Error {
  constructor(statut, message) {
    super(message)
    this.name = 'ErreurApi'
    this.statut = statut
  }
}

try {
  throw new ErreurApi(404, 'Produit introuvable')
} catch (e) {
  if (e instanceof ErreurApi && e.statut === 404) console.log('Rien ici :', e.message)
  else throw e
}
```

### Classe ou fonction ?

| Prends une classe | Prends une fonction ou un objet |
|-------------------|---------------------------------|
| Beaucoup d'objets du même genre, avec un état et des actions | Une transformation : des données entrent, un résultat sort |
| Un jeu, un compte, un client d'API | Un calcul, une validation, un composable Vue |

Évite les longues chaînes d'héritage. Deux niveaux suffisent presque toujours.

## Les modules : un fichier par sujet

Un module est un fichier. Rien n'en sort, sauf ce que tu **exportes**.

```js
// prix.js
export const TVA = 0.18

export function ttc(prix) {
  return prix * (1 + TVA)
}
```

```js
// main.js
import { ttc, TVA } from './prix.js'

console.log(ttc(1000), TVA)
```

### Les formes utiles

```js
export default class Panier { }          // un export principal par fichier
import Panier from './Panier.js'         // sans accolades, nom libre

import { ttc as avecTaxe } from './prix.js' // renommer
import * as prix from './prix.js'           // tout, dans un objet : prix.ttc()
export { ttc } from './prix.js'             // réexporter

const { ttc } = await import('./prix.js')   // charger plus tard, à la demande
```

> [!TIP]
> Préfère les exports **nommés**. Ton éditeur les complète mieux, et tout le monde utilise le même nom.

### Dans une page

```html
<script type="module" src="main.js"></script>
```

- Le chemin commence par `./` et finit par `.js`.
- Il faut un **serveur local**. En ouvrant le fichier avec un double-clic (`file://`), le navigateur refuse les modules.

## Séparer la logique et l'écran

C'est la règle qui change tout quand un projet grandit.

```text
memory/
  jeu.js       les règles : aucune ligne qui parle de la page
  ecran.js     affiche le jeu, écoute les clics
  main.js      relie les deux
```

`jeu.js` se teste sans navigateur. Tu peux changer l'écran, ou passer à Vue, sans toucher aux règles. Tu vas faire exactement ça dans le projet [Jeu de memory](#/javascript/tp/04-jeu-memory).

## Pièges fréquents

- **Oublier `new`** : « Class constructor cannot be invoked without 'new' ».
- **Oublier `this.`** : dans une classe, `prix` cherche une variable. Il faut `this.prix`.
- **Oublier `super()`** dans le constructeur d'une classe qui hérite.
- **`import { x }` sans extension** : dans le navigateur, écris `./prix.js`. Avec Vite, l'extension est facultative.
- **Import circulaire** : A importe B qui importe A. Mets la partie commune dans un troisième fichier.

## Résumé

- `class`, `constructor`, `new`, `this`.
- `#champ` est privé, `get` se lit comme une propriété, `static` appartient à la classe.
- `extends` hérite, `super` appelle le parent.
- `export` ouvre un module, `import` l'utilise.
- Garde les règles d'un côté et l'écran de l'autre.

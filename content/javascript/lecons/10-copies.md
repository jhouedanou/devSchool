# Déstructuration, spread et copies

## Objectifs

- Extraire plusieurs valeurs en une ligne.
- Comprendre pourquoi `=` ne copie pas un objet.
- Copier et modifier un tableau ou un objet sans toucher l'original.
- Copier en profondeur avec `structuredClone`.

Cette leçon évite des heures de recherche de bugs. Elle prépare aussi Vue et React.

## Déstructurer : extraire des valeurs

### Un objet

```js demo
const client = { nom: 'Awa', ville: 'Abidjan', age: 28 }

const { nom, ville } = client
console.log(nom, ville)

const { nom: prenom, pays = 'Inconnu' } = client // renommer, valeur par défaut
console.log(prenom, pays)

const { age, ...reste } = client // le reste dans un nouvel objet
console.log(age, reste)
```

### Un tableau

Ici, c'est la **position** qui compte.

```js demo
const podium = ['Awa', 'Yao', 'Fatou', 'Koffi']

const [or, argent, ...autres] = podium
console.log(or, argent, autres)

let a = 1
let b = 2
;[a, b] = [b, a] // échange deux variables
console.log(a, b)
```

### Dans les paramètres

Très utilisé : la fonction dit clairement ce dont elle a besoin.

```js demo
function carteProduit({ nom, prix, stock = 0 }) {
  return `${nom} : ${prix} F (${stock} en stock)`
}

console.log(carteProduit({ nom: 'Riz', prix: 4500, stock: 3 }))
console.log(carteProduit({ prix: 2500, nom: 'Café' })) // l'ordre ne compte pas
```

## Le piège : = ne copie pas

Un nombre ou un texte est **copié**. Un objet ou un tableau est **partagé** : la variable contient une *référence*, comme une adresse.

```js demo
let x = 10
let y = x
y = 99
console.log('x =', x) // 10 : deux boîtes séparées

const panier = ['riz']
const copie = panier  // même tableau, deux noms !
copie.push('café')
console.log('panier =', panier) // le panier a changé aussi
```

Imagine deux personnes avec la clé de la **même** maison. Si l'une repeint le mur, l'autre le voit.

## Spread : la vraie copie

`...` étale le contenu dans une **nouvelle** boîte.

```js demo
const panier = ['riz', 'huile']
const copie = [...panier]
copie.push('café')
console.log(panier, copie)

const user = { nom: 'Awa', ville: 'Bouaké' }
const deplace = { ...user, ville: 'Abidjan' } // copie, puis remplace ville
console.log(user, deplace)
```

> [!IMPORTANT]
> L'ordre compte : la dernière valeur gagne. `{ ...user, ville: 'X' }` change la ville. `{ ville: 'X', ...user }` garde celle de `user`.

## Les 4 recettes à connaître

Voici comment modifier une liste d'objets **sans toucher** l'original.

```js demo
const taches = [
  { id: 1, titre: 'Lire', faite: false },
  { id: 2, titre: 'Coder', faite: false },
]

// 1. Ajouter
const ajout = [...taches, { id: 3, titre: 'Dormir', faite: false }]

// 2. Supprimer
const suppression = taches.filter((t) => t.id !== 1)

// 3. Modifier un élément
const modification = taches.map((t) => (t.id === 2 ? { ...t, faite: true } : t))

// 4. Trier
const tri = taches.toSorted((a, b) => a.titre.localeCompare(b.titre))

console.log('ajout       ', ajout.length)
console.log('suppression ', suppression)
console.log('modification', modification)
console.log('tri         ', tri.map((t) => t.titre))
console.log('original    ', taches)
```

On dit que ce code est **immuable** : les anciennes données restent disponibles. Utile pour un bouton « Annuler », pour comparer avant / après, et pour éviter les effets surprises.

> [!DEFI]
> Écris une ligne qui renomme la tâche 1 en « Relire », sans changer `taches`.

## La copie est superficielle

Spread copie **un seul niveau**. Les objets à l'intérieur restent partagés.

```js demo
const commande = { id: 1, client: { nom: 'Awa' } }

const copie = { ...commande }
copie.client.nom = 'Yao'
console.log(commande.client.nom) // Yao ! client est partagé

const vraieCopie = structuredClone(commande) // copie tout, à tous les niveaux
vraieCopie.client.nom = 'Fatou'
console.log(commande.client.nom, vraieCopie.client.nom)
```

Pour changer un niveau plus bas avec spread, copie **chaque niveau** traversé :

```js demo
const commande = { id: 1, client: { nom: 'Awa', ville: 'Bouaké' } }

const nouvelle = {
  ...commande,
  client: { ...commande.client, ville: 'Abidjan' },
}
console.log(commande)
console.log(nouvelle)
```

> [!NOTE]
> `structuredClone` ne copie ni les fonctions, ni les éléments de la page. Il lève une erreur s'il en trouve.

## Et Vue dans tout ça ?

Vue accepte les deux styles : `taches.value.push(…)` marche, car Vue surveille les modifications. Mais ces recettes restent utiles pour les données qui viennent d'un parent (les *props*), qu'on ne doit **jamais** modifier.

## Pièges fréquents

- **`const copie = liste`** : ce n'est pas une copie.
- **Spread sur `null`** : `{ ...null }` donne `{}`, mais `[...null]` lève une erreur.
- **Déstructurer `undefined`** : `const { nom } = undefined` lève une erreur. Donne une valeur par défaut : `function f({ nom } = {})`.
- **Oublier de rendre `t`** dans le `map` de modification : les autres éléments deviennent `undefined`.

## Résumé

- `const { nom } = objet` et `const [premier] = tableau`.
- Objets et tableaux sont partagés par référence.
- `[...liste]` et `{ ...objet }` copient un niveau.
- Ajouter : spread. Supprimer : `filter`. Modifier : `map`. Trier : `toSorted`.
- `structuredClone` copie en profondeur.

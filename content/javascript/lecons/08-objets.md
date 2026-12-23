# Les objets

## Objectifs

- Créer un objet, lire et changer ses propriétés.
- Parcourir un objet avec `Object.entries`.
- Naviguer dans des données imbriquées.
- Savoir quand utiliser `Map` et `Set`.

## Une fiche avec des étiquettes

Un tableau range des valeurs par **numéro**. Un objet les range par **nom**.

```js demo
const client = {
  nom: 'Awa Koné',
  age: 28,
  abonnee: true,
}

console.log(client.nom)
console.log(client.age)
console.log(client)
```

Chaque ligne est une **propriété** : une **clé** (`nom`) et une **valeur** (`'Awa Koné'`).

## Lire, ajouter, changer, supprimer

```js demo
const produit = { nom: 'Riz', prix: 4500 }

produit.prix = 4800        // change
produit.stock = 12         // ajoute
delete produit.stock       // supprime
console.log(produit)

console.log(produit.couleur)        // undefined : n'existe pas
console.log('prix' in produit)      // true : la clé existe
```

### Point ou crochets ?

- `objet.cle` quand tu connais le nom.
- `objet[variable]` quand le nom est **dans une variable**, ou contient un espace ou un tiret.

```js demo
const traductions = { bonjour: 'hello', merci: 'thank you', 'au revoir': 'goodbye' }

const mot = 'merci'
console.log(traductions[mot])          // cherche la clé « merci »
console.log(traductions.mot)           // undefined : cherche la clé « mot »
console.log(traductions['au revoir'])
```

## Écritures courtes

```js demo
const nom = 'Yao'
const age = 35

const personne = { nom, age }         // = { nom: nom, age: age }
console.log(personne)

const champ = 'email'
const formulaire = { [champ]: 'yao@exemple.ci' }  // clé calculée
console.log(formulaire)
```

## Des objets avec des actions

Une propriété peut contenir une fonction. On l'appelle une **méthode**.

```js demo
const compteur = {
  valeur: 0,
  ajouter() {
    this.valeur++ // this = l'objet lui-même
  },
}

compteur.ajouter()
compteur.ajouter()
console.log(compteur.valeur)
```

`this` a ses pièges. Ils sont expliqués à la leçon 14.

## Parcourir un objet

```js demo
const stock = { riz: 12, huile: 5, café: 0 }

console.log(Object.keys(stock))    // les clés
console.log(Object.values(stock))  // les valeurs
console.log(Object.entries(stock)) // les paires

for (const [produit, quantite] of Object.entries(stock)) {
  console.log(`${produit} : ${quantite}`)
}
```

`Object.entries` donne un tableau : tu peux donc utiliser `filter`, `map`, `toSorted`. `Object.fromEntries` fait le chemin inverse.

```js demo
const stock = { riz: 12, huile: 5, café: 0 }

const enStock = Object.fromEntries(
  Object.entries(stock).filter(([nom, quantite]) => quantite > 0),
)
console.log(enStock)
```

## Des données imbriquées

Une API renvoie souvent ce genre de structure. Avance un pas à la fois.

```js demo
const commande = {
  id: 42,
  client: { nom: 'Awa', adresse: { ville: 'Abidjan' } },
  lignes: [
    { produit: 'Riz', quantite: 2 },
    { produit: 'Café', quantite: 1 },
  ],
}

console.log(commande.client.adresse.ville)
console.log(commande.lignes[0].produit)
console.log(commande.lignes.map((l) => l.produit))
console.log(commande.livraison?.date ?? 'Pas encore livrée')
```

> [!DEFI]
> Ajoute une troisième ligne à la commande. Puis affiche le nombre total d'articles avec `reduce`.

## Map : un dictionnaire plus souple

Une `Map` associe aussi des clés à des valeurs. Ses avantages : n'importe quel type de clé, l'ordre d'ajout gardé, `size`, et une recherche rapide même avec beaucoup d'éléments.

```js demo
const visites = new Map()

visites.set('/accueil', 120)
visites.set('/contact', 15)
visites.set('/accueil', visites.get('/accueil') + 1)

console.log(visites.get('/accueil'))
console.log(visites.has('/blog'))
console.log(visites.size)
console.log(visites)
```

## Set : une liste sans doublon

```js demo
const etiquettes = ['vue', 'js', 'vue', 'css', 'js']

const uniques = new Set(etiquettes)
console.log(uniques)
console.log(uniques.has('css'))
console.log([...uniques]) // redevient un tableau
```

| Besoin | Choix |
|--------|-------|
| Une fiche avec des champs connus | objet |
| Une liste ordonnée | tableau |
| Beaucoup d'ajouts et de recherches par clé | `Map` |
| Valeurs uniques, « est-ce que ça contient ? » | `Set` |

## Pièges fréquents

- **`objet.variable` au lieu de `objet[variable]`** : le point cherche le mot écrit, pas le contenu de la variable.
- **Lire trop loin** : `client.adresse.ville` lève une erreur si `adresse` manque. Utilise `?.`.
- **Comparer deux objets avec `===`** : `{ a: 1 } === { a: 1 }` vaut `false`.
- **`for…of` directement sur un objet** : erreur « is not iterable ». Passe par `Object.entries`.
- **`map['cle'] = 1` sur une `Map`** : utilise `map.set('cle', 1)`.

## Résumé

- `{ cle: valeur }` regroupe des informations liées.
- `objet.cle` si le nom est connu, `objet[variable]` sinon.
- `Object.keys`, `Object.values`, `Object.entries` pour parcourir.
- `Map` pour un dictionnaire, `Set` pour des valeurs uniques.

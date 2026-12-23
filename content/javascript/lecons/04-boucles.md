# Les boucles

## Objectifs

- Répéter une action un nombre de fois connu avec `for`.
- Répéter tant qu'une condition est vraie avec `while`.
- Parcourir une liste ou un texte avec `for…of`.
- Arrêter ou sauter un tour avec `break` et `continue`.

## Pourquoi une boucle ?

Sans boucle, tu recopies. Avec une boucle, tu écris l'action **une seule fois**.

```js demo
// Sans boucle
console.log('Ligne 1')
console.log('Ligne 2')
console.log('Ligne 3')

// Avec une boucle
for (let i = 1; i <= 3; i++) {
  console.log(`Tour ${i}`)
}
```

## La boucle for

Elle a trois parties, séparées par `;` :

```js
for (let i = 1; i <= 5; i++) { … }
//   ─────────  ──────  ───
//   départ     tant    après
//              que     chaque tour
```

1. **Départ** : `let i = 1`, une seule fois.
2. **Condition** : `i <= 5`, vérifiée **avant** chaque tour.
3. **Après le tour** : `i++`, on ajoute 1.

```js demo
// Compter à l'envers
for (let i = 5; i > 0; i--) {
  console.log(i)
}
console.log('Décollage !')

// De 2 en 2
for (let i = 0; i <= 10; i += 2) {
  console.log('Pair :', i)
}
```

> [!DEFI]
> Affiche la table de multiplication de 7 : `7 x 1 = 7`, `7 x 2 = 14`… jusqu'à 10.

## Accumuler un résultat

Très courant : une variable créée **avant** la boucle, modifiée **dedans**, lue **après**.

```js demo
let somme = 0

for (let i = 1; i <= 100; i++) {
  somme += i
}

console.log('Somme de 1 à 100 :', somme)
```

Lance « Pas à pas » et regarde `somme` grandir à chaque tour.

> [!DEFI]
> Mets `let somme = 0` à l'intérieur de la boucle. Pourquoi y a-t-il une erreur ? La variable n'existe plus après l'accolade `}`.

## for…of : parcourir une liste

Tu veux chaque élément, sans t'occuper des numéros ? Utilise `for…of`. C'est la forme la plus lisible.

```js demo
const fruits = ['mangue', 'ananas', 'papaye'] // un tableau : leçon 6

for (const fruit of fruits) {
  console.log(fruit)
}

for (const lettre of 'Vue') {
  console.log(lettre)
}
```

Avec le numéro de chaque élément :

```js demo
const fruits = ['mangue', 'ananas', 'papaye']

for (const [index, fruit] of fruits.entries()) {
  console.log(`${index + 1}. ${fruit}`)
}
```

## while : tant que

Utilise `while` quand tu ne sais **pas** combien de tours il faut.

```js demo
let epargne = 0
let mois = 0

while (epargne < 100000) {
  epargne += 15000
  mois++
}

console.log(`Objectif atteint en ${mois} mois, avec ${epargne} F`)
```

### La boucle infinie

Si la condition ne devient jamais fausse, la boucle ne s'arrête jamais. Lance cet exemple : le site l'arrête pour toi après 3 secondes. Dans une vraie page, l'onglet se bloque.

```js demo erreur
let n = 1

while (n > 0) {
  n++ // n grandit : il reste toujours plus grand que 0
}
```

## break et continue

- `break` : **sort** de la boucle.
- `continue` : **saute** au tour suivant.

```js demo
const notes = [12, 8, -1, 15, 9, 17]

for (const note of notes) {
  if (note < 0) {
    console.log('Note absente, on saute')
    continue
  }
  if (note >= 15) {
    console.log('Première note de 15 ou plus :', note)
    break
  }
  console.log('Note lue :', note)
}
```

## Une boucle dans une boucle

La boucle intérieure fait **tous** ses tours à chaque tour de la boucle extérieure.

```js demo
for (let ligne = 1; ligne <= 4; ligne++) {
  let texte = ''
  for (let colonne = 1; colonne <= ligne; colonne++) {
    texte += '★'
  }
  console.log(texte)
}
```

> [!NOTE]
> Deux boucles de 1 000 tours l'une dans l'autre font 1 000 000 de tours. Tu verras comment éviter ça à la leçon sur l'optimisation.

## Quelle boucle choisir ?

| Situation | Boucle |
|-----------|--------|
| Parcourir une liste | `for…of` |
| Nombre de tours connu | `for` |
| Nombre de tours inconnu | `while` |
| Transformer une liste | `map`, `filter` (leçon 7) |

## Pièges fréquents

- **Se tromper d'un tour** : `i < 5` fait 5 tours à partir de 0. `i <= 5` en fait 6.
- **Oublier de faire avancer un `while`** : boucle infinie.
- **Confondre `for…of` et `for…in`** : `for…in` donne les **clés** en texte (`'0'`, `'1'`). Pour un tableau, prends `for…of`.
- **`for (const i = 0; …; i++)`** : `i` change, il faut `let`. Avec `for…of`, `const` convient.

## Résumé

- `for (départ; condition; après)` : nombre de tours connu.
- `for (const x of liste)` : chaque élément d'une liste.
- `while (condition)` : tant que c'est vrai.
- `break` sort, `continue` saute.
- Un accumulateur se crée avant la boucle.

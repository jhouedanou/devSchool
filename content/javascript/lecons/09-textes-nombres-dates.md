# Textes, nombres et dates

## Objectifs

- Nettoyer et découper un texte.
- Arrondir un nombre et connaître les limites des décimales.
- Afficher un prix et une date en français avec `Intl`.
- Lire une expression régulière simple.

## Les textes

Un texte ne change jamais : chaque méthode donne un **nouveau** texte.

```js demo
const saisie = '  Awa KONÉ  '

console.log(`[${saisie.trim()}]`)          // enlève les espaces autour
console.log(saisie.trim().toLowerCase())
console.log(saisie.trim().toUpperCase())
console.log(saisie.trim().length)
console.log(`[${saisie}]`)                 // l'original n'a pas bougé
```

### Chercher, couper, remplacer

```js demo
const email = 'awa.kone@exemple.ci'

console.log(email.includes('@'))
console.log(email.startsWith('awa'))
console.log(email.endsWith('.ci'))
console.log(email.indexOf('@'))
console.log(email.slice(0, 3))            // les 3 premières lettres
console.log(email.split('@'))             // coupe en deux
console.log(email.replace('.', '-'))      // le premier point seulement
console.log(email.replaceAll('.', '-'))   // tous les points
console.log('7'.padStart(3, '0'))         // '007'
```

### Mettre une majuscule

```js demo
const capitaliser = (mot) => mot.charAt(0).toUpperCase() + mot.slice(1).toLowerCase()

console.log(capitaliser('aBIDJAN'))
console.log('awa marie koné'.split(' ').map(capitaliser).join(' '))
```

## Les nombres

```js demo
console.log(Math.round(4.5))   // 5  : au plus proche
console.log(Math.floor(4.9))   // 4  : vers le bas
console.log(Math.ceil(4.1))    // 5  : vers le haut
console.log(Math.max(3, 9, 2))
console.log(Math.min(...[3, 9, 2]))  // ... étale le tableau
console.log((3.14159).toFixed(2))    // '3.14' : attention, c'est un texte
```

### Le hasard

`Math.random()` donne un nombre entre 0 (compris) et 1 (non compris).

```js demo
const entierEntre = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

console.log('Dé :', entierEntre(1, 6))
console.log('Dé :', entierEntre(1, 6))
```

### 0,1 + 0,2 ne fait pas 0,3

```js demo
console.log(0.1 + 0.2)
console.log(0.1 + 0.2 === 0.3)
console.log(Math.abs(0.1 + 0.2 - 0.3) < 0.000001) // bonne comparaison
```

L'ordinateur compte en base 2 : certaines décimales tombent un peu à côté. Pour de l'argent en euros, compte en **centimes**, avec des nombres entiers. Le franc CFA n'a pas ce souci : il n'a pas de centimes en pratique.

## Afficher comme un humain avec Intl

N'écris pas ta propre fonction pour les espaces des milliers. Le navigateur sait le faire.

```js demo
const montant = 1250000

console.log(montant.toLocaleString('fr-FR'))

const fcfa = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' })
console.log(fcfa.format(montant))

const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
console.log(euro.format(19.9))

const pourcent = new Intl.NumberFormat('fr-FR', { style: 'percent' })
console.log(pourcent.format(0.18))
```

> [!NOTE]
> `Intl` utilise des **espaces spéciaux**, qui empêchent un retour à la ligne au milieu du nombre. Ils ressemblent à un espace normal, mais `===` les voit différents.

## Les dates

```js demo
const maintenant = new Date()
console.log(maintenant.toLocaleDateString('fr-FR'))
console.log(maintenant.toLocaleTimeString('fr-FR'))

const fete = new Date(2026, 7, 7) // attention : les mois commencent à 0
console.log(fete.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
```

> [!WARNING]
> Dans `new Date(2026, 7, 7)`, le mois `7` est **août** : janvier vaut `0`. Avec un texte, c'est normal : `new Date('2026-08-07')`.

### Calculer une durée

Une date est un nombre de millisecondes. Deux dates se soustraient.

```js demo
const debut = new Date('2026-01-01')
const fin = new Date('2026-03-01')

const JOUR = 24 * 60 * 60 * 1000
console.log((fin - debut) / JOUR, 'jours')

const dansUneSemaine = new Date(debut)
dansUneSemaine.setDate(debut.getDate() + 7)
console.log(dansUneSemaine.toISOString().slice(0, 10))
```

## Les expressions régulières, en douceur

Une expression régulière décrit une **forme** de texte. Elle s'écrit entre deux `/`.

| Symbole | Sens |
|---------|------|
| `\d` | un chiffre |
| `\s` | un espace |
| `+` | une fois ou plus |
| `{8}` | exactement 8 fois |
| `^` et `$` | début et fin du texte |
| `[^@]` | tout sauf `@` |

```js demo
const telephone = /^\d{10}$/          // exactement 10 chiffres
console.log(telephone.test('0700000000'))
console.log(telephone.test('07 00'))

const emailSimple = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
console.log(emailSimple.test('awa@exemple.ci'))
console.log(emailSimple.test('awa@exemple'))

console.log('07 00-00 00.00'.replace(/\D/g, '')) // \D = tout sauf un chiffre, g = partout
```

> [!DEFI]
> Transforme `'  jean-luc  '` en `'Jean-Luc'`. Il faut `trim`, `split('-')`, `map` et `join`.

## Pièges fréquents

- **`toFixed` rend un texte** : `(1.5).toFixed(1) + 1` donne `'1.51'`.
- **Oublier de garder le résultat** : `nom.trim()` seul ne change rien. Écris `nom = nom.trim()`.
- **Le mois 0 est janvier** dans `new Date(annee, mois, jour)`.
- **`new Date('2026-08-07')` est lu en temps universel (UTC)** : dans un pays en retard sur UTC, l'affichage local peut donner la veille.

## Résumé

- `trim`, `split`, `join`, `includes`, `slice`, `replaceAll` : les outils de base.
- `Math.round`, `floor`, `ceil` arrondissent. `toFixed` rend un texte.
- `Intl.NumberFormat` affiche un prix, `toLocaleDateString` une date.
- Soustraire deux dates donne des millisecondes.
- `/motif/.test(texte)` vérifie une forme.

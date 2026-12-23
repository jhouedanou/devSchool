# Promesses et async / await

## Objectifs

- Comprendre pourquoi JavaScript n'attend pas.
- Utiliser une promesse avec `then` et `catch`.
- Écrire la même chose avec `async / await`.
- Lancer plusieurs attentes en même temps.
- Prévoir l'ordre d'exécution.

## Un seul serveur dans le restaurant

JavaScript fait **une seule chose à la fois**. Imagine un serveur seul en salle. Il prend ta commande, la donne à la cuisine, puis va voir une autre table. Il ne reste pas planté devant la cuisine. Quand le plat est prêt, on l'appelle.

La cuisine, c'est le réseau, un minuteur, un fichier. Ce mode s'appelle **asynchrone**.

```js demo
console.log('1. Je prends la commande')

setTimeout(() => {
  console.log('3. Le plat est prêt')
}, 1000)

console.log('2. Je sers une autre table')
```

## La promesse : un ticket

Une **promesse** est un ticket pour une valeur **future**. Elle a trois états :

| État | Sens |
|------|------|
| *pending* (en attente) | la cuisine travaille |
| *fulfilled* (tenue) | le plat est là : on a une valeur |
| *rejected* (rejetée) | plus d'ingrédients : on a une erreur |

```js demo
function cuisiner(plat, ms) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (plat === 'garba') resolve(`${plat} servi`)     // tenue
      else reject(new Error(`${plat} n'est pas au menu`)) // rejetée
    }, ms)
  })
}

cuisiner('garba', 500)
  .then((resultat) => console.log('✓', resultat))
  .catch((erreur) => console.log('✗', erreur.message))

cuisiner('pizza', 800)
  .then((resultat) => console.log('✓', resultat))
  .catch((erreur) => console.log('✗', erreur.message))
```

Tu crées rarement une promesse toi-même. `fetch` et beaucoup d'autres outils t'en donnent.

## async / await : lire de haut en bas

`await` veut dire « attends que le ticket soit prêt, puis donne-moi la valeur ». Il s'utilise dans une fonction `async`.

```js demo
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms))

async function preparerCafe() {
  console.log('Je chauffe l\'eau…')
  await attendre(600)
  console.log('Je verse…')
  await attendre(400)
  return 'Café prêt'
}

const resultat = await preparerCafe()
console.log(resultat)
```

Pendant l'attente, la page **reste vivante** : seule cette fonction est en pause.

> [!IMPORTANT]
> Une fonction `async` retourne **toujours** une promesse. Sans `await` devant l'appel, tu reçois le ticket, pas le plat.

```js demo
const lirePrix = async () => 2500

console.log(lirePrix())        // Promise
console.log(await lirePrix())  // 2500
```

### Les erreurs

`await` transforme un rejet en erreur normale : `try / catch` marche.

```js demo
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms))

async function chargerClient(id) {
  await attendre(300)
  if (id < 0) throw new Error('Client inconnu')
  return { id, nom: 'Awa' }
}

try {
  console.log(await chargerClient(1))
  console.log(await chargerClient(-1))
} catch (erreur) {
  console.log('Problème :', erreur.message)
} finally {
  console.log('Fin du chargement')
}
```

## L'un après l'autre, ou en même temps ?

Trois plats de 500 ms, commandés un par un : 1,5 seconde. Commandés ensemble : 0,5 seconde.

```js demo
const tache = (nom, ms) => new Promise((ok) => setTimeout(() => ok(nom), ms))

console.time('un par un')
await tache('A', 500)
await tache('B', 500)
await tache('C', 500)
console.timeEnd('un par un')

console.time('ensemble')
const resultats = await Promise.all([tache('A', 500), tache('B', 500), tache('C', 500)])
console.timeEnd('ensemble')
console.log(resultats)
```

> [!TIP]
> Les tâches ne dépendent pas l'une de l'autre ? Utilise `Promise.all`. C'est souvent le gain de vitesse le plus facile d'une application.

| Méthode | Résultat |
|---------|----------|
| `Promise.all` | tous les résultats. **Échoue** dès qu'une promesse échoue |
| `Promise.allSettled` | le bilan de chacune, réussite ou échec |
| `Promise.race` | la première terminée, bonne ou mauvaise |
| `Promise.any` | la première **réussie** |

```js demo
const ok = (v) => Promise.resolve(v)
const ko = (m) => Promise.reject(new Error(m))

const bilan = await Promise.allSettled([ok('riz'), ko('panne'), ok('café')])
for (const b of bilan) {
  console.log(b.status, b.value ?? b.reason.message)
}
```

## await dans une boucle

```js demo
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms))

for (const etape of ['Panier', 'Paiement', 'Livraison']) {
  await attendre(400)       // une étape après l'autre
  console.log(etape)
}

// forEach n'attend pas : « fin » s'affiche avant les étapes
;['x', 'y'].forEach(async (e) => {
  await attendre(200)
  console.log(e)
})
console.log('fin')
```

## L'ordre exact : la boucle d'événements

Essaie de deviner l'ordre **avant** d'exécuter.

```js demo
console.log('A')
setTimeout(() => console.log('B'), 0)
Promise.resolve().then(() => console.log('C'))
console.log('D')
```

Réponse : A, D, C, B. La règle :

1. tout le code normal d'abord ;
2. puis **toutes** les suites de promesses (micro-tâches) ;
3. puis **un** minuteur ou un événement (macro-tâche), et on recommence en 2.

> [!DEFI]
> Ajoute `queueMicrotask(() => console.log('E'))` juste après A. Où va-t-il apparaître ?

## Pièges fréquents

- **Oublier `await`** : tu manipules une `Promise`, et `resultat.nom` vaut `undefined`.
- **`forEach` avec `async`** : il n'attend rien. Utilise `for…of`, ou `await Promise.all(liste.map(async …))`.
- **Tout attendre un par un** alors que les tâches sont indépendantes.
- **Aucun `catch`** : « Uncaught (in promise) » dans la console, et l'utilisateur ne sait rien.
- **`return` dans un `try` sans `await`** : `return charger()` sort avant l'erreur. Écris `return await charger()` pour que `catch` la voie.

## Résumé

- JavaScript lance une tâche longue, continue, et revient quand elle est finie.
- Une promesse est en attente, tenue ou rejetée.
- `async / await` se lit de haut en bas. `try / catch` attrape les erreurs.
- `Promise.all` lance en même temps.
- Ordre : code normal, promesses, minuteurs.

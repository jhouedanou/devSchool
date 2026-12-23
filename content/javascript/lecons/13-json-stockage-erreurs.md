# JSON, sauvegarde et erreurs

## Objectifs

- Transformer un objet en texte JSON, et l'inverse.
- Garder des données dans le navigateur avec `localStorage`.
- Attraper une erreur avec `try / catch`.
- Lever tes propres erreurs avec `throw`.

## JSON : des données en texte

Un fichier, un serveur, le stockage du navigateur : tous échangent du **texte**. JSON est le format commun.

```js demo
const client = { nom: 'Awa', age: 28, villes: ['Abidjan', 'Man'] }

const texte = JSON.stringify(client) // objet → texte
console.log(texte)
console.log(typeof texte)

const copie = JSON.parse(texte)      // texte → objet
console.log(copie.villes[1])

console.log(JSON.stringify(client, null, 2)) // joli, avec 2 espaces
```

JSON est plus strict que JavaScript :

- clés et textes entre guillemets **doubles** ;
- pas de virgule à la fin, pas de commentaire ;
- pas de fonction, pas de `undefined`.

```js demo
console.log(JSON.stringify({ a: 1, b: undefined, c: () => 1 })) // b et c disparaissent
console.log(JSON.stringify({ jour: new Date('2026-08-07') }))   // la date devient un texte
```

## localStorage : se souvenir après un rechargement

Une petite boîte dans le navigateur. Elle garde des paires clé / valeur, **uniquement en texte**.

```js demo
localStorage.setItem('theme', 'sombre')
console.log(localStorage.getItem('theme'))
console.log(localStorage.getItem('inconnu')) // null

// Un objet doit passer par JSON
const panier = [{ nom: 'Riz', quantite: 2 }]
localStorage.setItem('panier', JSON.stringify(panier))

const relu = JSON.parse(localStorage.getItem('panier'))
console.log(relu[0].nom)

localStorage.removeItem('panier')
```

> [!WARNING]
> N'y mets **jamais** de mot de passe ni de donnée sensible. N'importe quel script de la page peut lire cette boîte. Elle est aussi limitée à environ 5 Mo.

| Stockage | Durée | Usage |
|----------|-------|-------|
| variable | jusqu'au rechargement | état de la page |
| `sessionStorage` | jusqu'à la fermeture de l'onglet | étape d'un formulaire |
| `localStorage` | jusqu'à ce qu'on l'efface | thème, brouillon, panier |
| serveur | toujours, sur tous les appareils | vraies données |

## Attraper une erreur

Sans protection, une erreur arrête le programme. Avec `try / catch`, tu décides quoi faire.

```js demo
const texte = '{ mauvais json }'

try {
  const donnees = JSON.parse(texte)
  console.log('Jamais affiché', donnees)
} catch (erreur) {
  console.log('Problème :', erreur.name)
  console.log('Détail :', erreur.message)
} finally {
  console.log('Toujours exécuté')
}

console.log('Le programme continue')
```

- `try` : le code qui peut échouer.
- `catch` : quoi faire en cas d'échec.
- `finally` : dans tous les cas. Facultatif.

## Lever une erreur

`throw` signale un problème à celui qui appelle ta fonction.

```js demo
function retirer(solde, montant) {
  if (montant <= 0) throw new Error('Le montant doit être positif')
  if (montant > solde) throw new Error(`Solde insuffisant : ${solde} F`)
  return solde - montant
}

try {
  console.log(retirer(5000, 2000))
  console.log(retirer(5000, 9000))
} catch (erreur) {
  console.log('Refusé →', erreur.message)
}
```

> [!TIP]
> Lève toujours `new Error('…')`, pas un simple texte. L'objet `Error` contient la ligne et le chemin de l'erreur.

### Ne cache pas les erreurs

```js
try {
  sauvegarder()
} catch {} // ❌ silence total : le bug devient introuvable
```

Un bon `catch` fait au moins une chose : prévenir l'utilisateur, utiliser une valeur de secours, ou relancer l'erreur avec `throw erreur`.

## Une lecture solide

Le contenu de `localStorage` peut être absent, abîmé, ou bloqué en navigation privée. Voici une fonction à garder.

```js demo
function lire(cle, defaut) {
  try {
    return JSON.parse(localStorage.getItem(cle)) ?? defaut
  } catch {
    return defaut // JSON abîmé ou stockage bloqué
  }
}

console.log(lire('taches', []))              // absent → []
localStorage.setItem('taches', '{{{ abîmé')
console.log(lire('taches', []))              // abîmé → []
localStorage.setItem('taches', '["lire"]')
console.log(lire('taches', []))
```

> [!DEFI]
> Écris la fonction `ecrire(cle, valeur)`. Elle retourne `true` si tout va bien, `false` si le stockage refuse.

## Pièges fréquents

- **Ranger un objet sans `JSON.stringify`** : tu obtiens le texte `[object Object]`.
- **Un booléen devient un texte** : `localStorage.getItem('actif')` donne `'false'`, qui est « vrai ». Passe par JSON.
- **Une date relue est un texte** : refais `new Date(texte)`.
- **Un `try` géant** : entoure seulement la ligne qui peut échouer.

## Résumé

- `JSON.stringify` : objet → texte. `JSON.parse` : texte → objet.
- `localStorage.setItem / getItem / removeItem`, toujours en texte.
- `try { } catch (erreur) { } finally { }`.
- `throw new Error('message clair')` signale un problème.
- Prévois toujours une valeur de secours à la lecture.

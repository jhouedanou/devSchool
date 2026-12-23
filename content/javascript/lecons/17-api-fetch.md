# Appeler une API avec fetch

## Objectifs

- Comprendre une requête et une réponse HTTP.
- Lire des données avec `fetch`.
- Créer, modifier et supprimer (CRUD).
- Gérer **toutes** les erreurs : réseau, statut, données.
- Afficher chargement, erreur et résultat.

## C'est quoi, une API ?

Une API est un **guichet**. Tu fais une demande précise, à une adresse précise. Le serveur répond avec des données, presque toujours en JSON.

> [!NOTE]
> Les exemples de cette page utilisent une **API simulée**, incluse dans devSchool. Elle marche sans internet. Quand le site tourne avec `npm run dev`, la même API répond aussi pour de vrai : ouvre <http://localhost:8080/api/produits> dans un onglet.

Une **requête** contient :

| Partie | Exemple | Rôle |
|--------|---------|------|
| méthode | `GET` | ce que tu veux faire |
| adresse | `/api/produits/3` | sur quoi |
| en-têtes | `Content-Type: application/json` | des informations en plus |
| corps | `{"nom":"Riz"}` | les données envoyées |

## Lire : GET

```js demo
const reponse = await fetch('/api/produits/3')
console.log(reponse)              // une enveloppe, pas encore les données

const produit = await reponse.json() // ouvre l'enveloppe
console.log(produit)
```

Il y a **deux** `await` : un pour l'arrivée de la réponse, un pour lire son contenu.

> [!DEFI]
> Charge `/api/utilisateurs`, puis affiche seulement les noms avec `map`.

## Le statut : est-ce que ça a marché ?

| Statut | Sens |
|--------|------|
| `200` | OK |
| `201` | créé |
| `204` | OK, rien à renvoyer |
| `400` / `422` | ta demande est incorrecte |
| `401` | tu n'es pas connecté |
| `403` | tu es connecté, mais c'est interdit |
| `404` | introuvable |
| `429` | trop de demandes |
| `500` / `503` | le serveur a un problème |

### Le piège numéro 1 de fetch

`fetch` **ne lève pas d'erreur** pour un 404 ou un 500. Il a bien reçu une réponse. C'est à toi de regarder `reponse.ok`.

```js demo
const reponse = await fetch('/api/produits/9999')

console.log('ok ?', reponse.ok, '— statut :', reponse.status)
console.log(await reponse.json())
```

La forme correcte :

```js demo
async function chargerProduit(id) {
  const reponse = await fetch(`/api/produits/${id}`)
  if (!reponse.ok) {
    throw new Error(`Erreur ${reponse.status}`)
  }
  return reponse.json()
}

try {
  console.log(await chargerProduit(1))
  console.log(await chargerProduit(9999))
} catch (erreur) {
  console.log('Message pour l\'utilisateur :', erreur.message)
}
```

## Chercher et filtrer : les paramètres d'adresse

Tout ce qui suit `?` précise la demande. Utilise `URLSearchParams` : il gère les espaces et les accents.

```js demo
const params = new URLSearchParams({ q: 'jus de', tri: 'prix' })
console.log(params.toString())

const reponse = await fetch(`/api/produits?${params}`)
const produits = await reponse.json()
console.log(produits.map((p) => `${p.nom} : ${p.prix} F`))
```

## Créer : POST

Il faut trois choses en plus : la méthode, l'en-tête, et le corps en **texte** JSON.

```js demo
const reponse = await fetch('/api/produits', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nom: 'Miel', prix: 3500, categorie: 'épicerie' }),
})

console.log(reponse.status)        // 201 : créé
const nouveau = await reponse.json()
console.log(nouveau)               // le serveur a ajouté un id
```

Si les données sont mauvaises, le serveur explique pourquoi :

```js demo
const reponse = await fetch('/api/produits', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nom: '', prix: -5 }),
})

console.log(reponse.status)
const { erreurs } = await reponse.json()
console.log(erreurs) // à afficher à côté de chaque champ
```

## Modifier et supprimer

```js demo
const envoyer = (url, method, corps) => fetch(url, {
  method,
  headers: { 'Content-Type': 'application/json' },
  body: corps && JSON.stringify(corps),
})

// PATCH : change seulement ce qu'on envoie
const r1 = await envoyer('/api/produits/2', 'PATCH', { prix: 4900 })
console.log(r1.status, await r1.json())

// DELETE : supprime
const r2 = await envoyer('/api/produits/2', 'DELETE')
console.log(r2.status) // 204 : pas de corps, donc pas de .json() !

// La preuve
const r3 = await fetch('/api/produits/2')
console.log(r3.status)
```

| Action | Méthode | Adresse |
|--------|---------|---------|
| Lire la liste | `GET` | `/api/produits` |
| Lire un élément | `GET` | `/api/produits/3` |
| Créer | `POST` | `/api/produits` |
| Remplacer tout | `PUT` | `/api/produits/3` |
| Modifier une partie | `PATCH` | `/api/produits/3` |
| Supprimer | `DELETE` | `/api/produits/3` |

## Un client d'API : écris-le une fois

Répéter `headers`, `JSON.stringify` et `if (!ok)` partout est pénible. Rassemble tout dans une fonction.

```js demo
class ErreurApi extends Error {
  constructor(statut, donnees) {
    super(donnees?.message ?? `Erreur ${statut}`)
    this.statut = statut
    this.donnees = donnees
  }
}

async function api(url, { method = 'GET', corps, ...options } = {}) {
  const reponse = await fetch(url, {
    method,
    headers: corps ? { 'Content-Type': 'application/json' } : {},
    body: corps ? JSON.stringify(corps) : undefined,
    ...options,
  })
  const donnees = reponse.status === 204 ? null : await reponse.json().catch(() => null)
  if (!reponse.ok) throw new ErreurApi(reponse.status, donnees)
  return donnees
}

console.log(await api('/api/taches'))
console.log(await api('/api/taches', { method: 'POST', corps: { titre: 'Réviser', faite: false } }))

try {
  await api('/api/produits', { method: 'POST', corps: { nom: 'Sel' } })
} catch (e) {
  console.log(e.statut, e.message, e.donnees.erreurs)
}
```

## Les quatre états d'un écran

Un écran connecté à une API a toujours quatre visages : **chargement**, **erreur**, **vide**, **résultat**. Prévois-les tous.

```html demo
<button data-url="/api/produits?page=1&limite=3">Produits</button>
<button data-url="/api/produits?q=zzz&page=1">Recherche vide</button>
<button data-url="/api/erreur/500">Panne</button>
<div id="ecran"></div>

<script>
  const ecran = document.querySelector('#ecran')

  async function charger(url) {
    ecran.textContent = 'Chargement…'                          // 1
    try {
      const r = await fetch(url)
      if (!r.ok) throw new Error(`Erreur ${r.status}`)
      const { donnees } = await r.json()
      if (donnees.length === 0) {
        ecran.textContent = 'Aucun résultat'                   // 3
        return
      }
      const ul = document.createElement('ul')                  // 4
      ul.append(...donnees.map((p) => {
        const li = document.createElement('li')
        li.textContent = `${p.nom} : ${p.prix} F`
        return li
      }))
      ecran.replaceChildren(ul)
    } catch (e) {
      ecran.textContent = `Impossible de charger (${e.message})` // 2
    }
  }

  document.addEventListener('click', (e) => {
    if (e.target.dataset.url) charger(e.target.dataset.url)
  })
</script>
```

## Et CORS ?

Un jour, tu verras : « blocked by CORS policy ». Ton navigateur protège l'utilisateur : une page de `site-a.com` ne peut pas lire `api-b.com` sans l'accord de `api-b.com`. La solution est **sur le serveur** (en-tête `Access-Control-Allow-Origin`), ou un proxy pendant le développement. Pas dans ton `fetch`.

## Pièges fréquents

- **Ne pas tester `reponse.ok`** : un 404 passe pour un succès.
- **Oublier le deuxième `await`** : `reponse.json()` rend une promesse.
- **Envoyer un objet sans `JSON.stringify`** : le serveur reçoit `[object Object]`.
- **Appeler `.json()` sur un 204** : erreur, il n'y a rien à lire.
- **Lire deux fois la même réponse** : `.json()` ne marche qu'une fois. Garde le résultat.
- **Mettre une clé secrète dans le navigateur** : tout le monde peut la lire. Elle reste sur le serveur.

## Résumé

- `const r = await fetch(url)`, `if (!r.ok) throw …`, `await r.json()`.
- `POST`, `PATCH`, `DELETE` : méthode, en-tête, `JSON.stringify`.
- `URLSearchParams` construit les paramètres.
- Un client d'API centralise les erreurs.
- Quatre états : chargement, erreur, vide, résultat.

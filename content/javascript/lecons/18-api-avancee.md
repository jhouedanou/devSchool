# API : cas réels

## Objectifs

- Annuler une requête devenue inutile.
- Éviter qu'une vieille réponse remplace la nouvelle.
- Réessayer après une panne courte.
- Paginer, mettre en cache, et envoyer un jeton de connexion.
- Rendre une interface instantanée avec la mise à jour optimiste.

La leçon précédente montre le cas simple. Ici, on traite ce qui casse dans la vraie vie : réseau lent, utilisateur pressé, serveur fatigué.

## Annuler avec AbortController

L'utilisateur change de page, ou tape une nouvelle recherche : l'ancienne requête ne sert plus.

```js demo
const controleur = new AbortController()

setTimeout(() => controleur.abort(), 500) // on change d'avis après 500 ms

try {
  await fetch('/api/lent?ms=3000', { signal: controleur.signal })
  console.log('Reçu')
} catch (erreur) {
  if (erreur.name === 'AbortError') console.log('Annulé : ce n\'est pas une panne')
  else throw erreur
}
```

Pour une **limite de temps**, il existe un raccourci :

```js demo
try {
  await fetch('/api/lent?ms=3000', { signal: AbortSignal.timeout(800) })
} catch (erreur) {
  console.log(erreur.name) // TimeoutError
}
```

## La course entre deux réponses

Tu tapes « r », puis « riz ». Deux requêtes partent. Si la première répond **en dernier**, l'écran montre les résultats de « r ». C'est une *race condition*, un bug fréquent et difficile à voir.

```js demo
// Simule un serveur : la recherche courte est plus lente
const chercher = (mot, signal) => new Promise((ok, ko) => {
  const minuteur = setTimeout(() => ok(`résultats de « ${mot} »`), mot.length === 1 ? 900 : 200)
  signal?.addEventListener('abort', () => { clearTimeout(minuteur); ko(signal.reason) })
})

let ecran = ''
const sansProtection = async (mot) => { ecran = await chercher(mot) }
await Promise.all([sansProtection('r'), sansProtection('riz')])
console.log('Sans protection →', ecran, '❌')

let controleur
async function avecProtection(mot) {
  controleur?.abort()                       // annule la recherche d'avant
  controleur = new AbortController()
  try {
    ecran = await chercher(mot, controleur.signal)
  } catch (e) {
    if (e.name !== 'AbortError') throw e
  }
}
await Promise.all([avecProtection('r'), avecProtection('riz')])
console.log('Avec protection →', ecran, '✓')
```

> [!IMPORTANT]
> Toute recherche « pendant la frappe » a besoin de cette protection. Ajoute aussi un *debounce* (leçon suivante) pour envoyer moins de requêtes.

## Réessayer, mais avec patience

Une panne de quelques secondes ne doit pas casser ta page. Réessaie, en attendant **de plus en plus longtemps**.

```js demo
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms))

async function fetchPatient(url, { essais = 3, delai = 300 } = {}) {
  for (let essai = 1; ; essai++) {
    const reponse = await fetch(url).catch(() => null) // null = réseau coupé
    if (reponse?.ok) return reponse.json()

    const reessayable = !reponse || reponse.status >= 500 || reponse.status === 429
    if (!reessayable || essai === essais) {
      throw new Error(`Échec après ${essai} essai(s) : ${reponse?.status ?? 'réseau'}`)
    }

    const pause = delai * 2 ** (essai - 1) // 300, 600, 1200…
    console.log(`Essai ${essai} raté (${reponse?.status}), nouvelle tentative dans ${pause} ms`)
    await attendre(pause)
  }
}

console.log(await fetchPatient('/api/instable'))

try {
  await fetchPatient('/api/produits/9999')
} catch (e) {
  console.log(e.message) // un seul essai : 404 ne changera pas
}
```

Trois règles :

1. Réessaie seulement ce qui peut s'arranger : réseau, `429`, `5xx`. Jamais un `404` ou un `422`.
2. Attends de plus en plus longtemps : le serveur doit respirer.
3. Attention aux `POST` : si la réponse s'est perdue, la commande existe peut-être déjà.

## Paginer

Un serveur ne renvoie jamais 50 000 lignes d'un coup.

```js demo
async function page(numero) {
  const r = await fetch(`/api/produits?page=${numero}&limite=5`)
  return r.json()
}

const p = await page(1)
console.log(`Page ${p.page} / ${p.pages}, ${p.total} produits`)
console.log(p.donnees.map((x) => x.nom))

// Tout parcourir, page par page
let nombre = 0
for (let n = 1; n <= p.pages; n++) {
  const { donnees } = await page(n)
  nombre += donnees.length
}
console.log('Produits lus :', nombre)
```

## Un cache avec une durée de vie

Pourquoi redemander la liste des villes à chaque clic ?

```js demo
const cache = new Map()

async function avecCache(url, dureeMs = 5000) {
  const garde = cache.get(url)
  if (garde && Date.now() < garde.expire) {
    console.log('cache  ', url)
    return garde.promesse
  }
  console.log('réseau ', url)
  const promesse = fetch(url).then((r) => {
    if (!r.ok) throw new Error(`Erreur ${r.status}`)
    return r.json()
  })
  promesse.catch(() => cache.delete(url)) // ne garde pas un échec
  cache.set(url, { promesse, expire: Date.now() + dureeMs })
  return promesse
}

await Promise.all([avecCache('/api/utilisateurs'), avecCache('/api/utilisateurs')])
await avecCache('/api/utilisateurs')
```

L'astuce : on range la **promesse**, pas le résultat. Deux demandes en même temps partagent ainsi une seule requête.

Après une modification, vide le cache concerné : `cache.delete('/api/utilisateurs')`.

## Se connecter : le jeton

Après la connexion, le serveur donne un **jeton**. Tu le renvoies à chaque demande, dans l'en-tête `Authorization`.

```js demo
const connexion = await fetch('/api/connexion', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'awa@exemple.ci', motDePasse: 'secret' }),
})
const { jeton } = await connexion.json()

const refuse = await fetch('/api/profil')
console.log('Sans jeton :', refuse.status)

const accepte = await fetch('/api/profil', { headers: { Authorization: `Bearer ${jeton}` } })
console.log('Avec jeton :', accepte.status, (await accepte.json()).nom)
```

| Où garder le jeton ? | Avantage | Risque |
|----------------------|----------|--------|
| en mémoire (variable) | un script pirate le trouve difficilement | perdu au rechargement |
| `localStorage` | simple | lisible par tout script de la page (XSS) |
| cookie `HttpOnly` | illisible en JavaScript, le plus sûr | à mettre en place côté serveur |

Un `401` en cours de route ? Le jeton a expiré : renvoie vers la page de connexion.

## La mise à jour optimiste

Tu coches une tâche. Faut-il attendre 300 ms avant de voir la coche ? Non : change l'écran **tout de suite**, envoie la requête, et **reviens en arrière** si elle échoue.

```js demo
let taches = [{ id: 1, faite: false }, { id: 999, faite: false }] // 999 n'existe pas sur le serveur

async function basculer(id) {
  const avant = taches                                                   // 1. garder l'ancien état
  taches = taches.map((t) => (t.id === id ? { ...t, faite: !t.faite } : t)) // 2. changer tout de suite
  console.log('écran   ', JSON.stringify(taches))
  const r = await fetch(`/api/taches/${id}`, {                             // 3. envoyer
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ faite: true }),
  })
  if (!r.ok) {                                                             // 4. annuler si échec
    taches = avant
    console.log('annulé  ', JSON.stringify(taches))
  }
}

await basculer(1)
await basculer(999)
```

Tu vois pourquoi les copies de la leçon 10 sont précieuses : `avant` est resté intact.

> [!DEFI]
> Écris `supprimer(id)` sur le même modèle : la ligne disparaît tout de suite, et revient si le serveur refuse.

## Ce que font les bibliothèques

TanStack Query, SWR ou `useFetch` de Nuxt s'occupent de tout ça : cache, annulation, nouvelles tentatives. Tu les utiliseras sûrement. Maintenant, tu sais ce qu'elles font.

## Pièges fréquents

- **Afficher `AbortError` comme une panne** : l'utilisateur voit un message d'erreur pour rien.
- **Réutiliser un `AbortController`** : une fois annulé, il l'est pour toujours. Crée-en un nouveau.
- **Réessayer un `POST` sans précaution** : deux commandes au lieu d'une.
- **Un cache qui n'expire jamais** : l'utilisateur voit de vieilles données.
- **Garder un jeton dans l'adresse** : elle finit dans l'historique et les journaux du serveur.

## Résumé

- `AbortController` annule. `AbortSignal.timeout(ms)` limite le temps.
- Annule la recherche précédente avant d'en lancer une autre.
- Réessaie réseau, `429` et `5xx`, avec une pause qui double.
- Un cache range des promesses avec une date d'expiration.
- Jeton : `Authorization: Bearer …`.
- Optimiste : garder, changer, envoyer, annuler si échec.

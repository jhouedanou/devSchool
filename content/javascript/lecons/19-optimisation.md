# Optimiser son code

## Objectifs

- Mesurer avant de changer quoi que ce soit.
- Choisir la bonne structure de données.
- Limiter le nombre d'appels avec *debounce* et *throttle*.
- Éviter les calculs répétés.
- Ménager le DOM et la mémoire.

## Règle n° 1 : mesure d'abord

Ton intuition se trompe souvent. Un code « moche » peut être rapide, et le vrai problème est ailleurs. Suis cet ordre :

1. **Mesure** : où passe le temps ?
2. Change **une** chose.
3. **Mesure** encore. Pas de gain ? Reviens en arrière.

```js demo
const debut = performance.now()
let somme = 0
for (let i = 0; i < 5_000_000; i++) somme += i
console.log('Durée :', (performance.now() - debut).toFixed(1), 'ms')

console.time('avec console.time')
Array.from({ length: 200_000 }, (_, i) => i * 2)
console.timeEnd('avec console.time')
```

Dans le navigateur, ouvre `F12` :

- **Performance** : enregistre ce qui se passe et montre les tâches longues ;
- **Réseau** : ce qui est lourd ou lent à charger ;
- **Lighthouse** : un bilan avec des conseils.

> [!TIP]
> Un ordre de grandeur utile : à 60 images par seconde, tu as **16 ms** par image. Une tâche de plus de **50 ms** se sent : la page « accroche ».

## La bonne structure de données

C'est là que se trouvent les plus gros gains. Chercher dans un tableau oblige à regarder les éléments un par un. Une `Map` ou un `Set` trouve presque directement.

```js demo
const n = 10_000
const clients = Array.from({ length: n }, (_, i) => ({ id: i, nom: `Client ${i}` }))
const commandes = Array.from({ length: n }, (_, i) => ({ id: i, clientId: n - 1 - i }))

console.time('find dans une boucle')
const lent = commandes.map((c) => clients.find((x) => x.id === c.clientId).nom)
console.timeEnd('find dans une boucle')

console.time('Map')
const parId = new Map(clients.map((c) => [c.id, c]))   // un seul passage
const rapide = commandes.map((c) => parId.get(c.clientId).nom)
console.timeEnd('Map')

console.log('Même résultat ?', lent[42] === rapide[42])
```

Pourquoi une telle différence ? 10 000 commandes × environ 5 000 comparaisons = 50 millions d'opérations. Avec la `Map` : 20 000.

| Notation | Se lit | Pour 10 fois plus de données |
|----------|--------|------------------------------|
| O(1) | constant | même durée (`map.get`, `set.has`) |
| O(n) | linéaire | 10 fois plus long (`find`, `filter`, une boucle) |
| O(n log n) | | un peu plus de 10 fois (`sort`) |
| O(n²) | quadratique | **100 fois** plus long (boucle dans une boucle) |

> [!IMPORTANT]
> Un `find`, `includes` ou `filter` **à l'intérieur** d'une boucle ou d'un `map` ? C'est le premier endroit à regarder.

> [!DEFI]
> Mets `n` à 200 dans l'exemple. La différence existe-t-elle encore ? Sur de petites listes, garde le code le plus simple.

## Debounce : attendre la fin

« Attends que l'utilisateur ait **fini** de taper. » Chaque nouvel appel annule le précédent.

```html demo
<input id="recherche" placeholder="Tape vite un mot">
<p>Frappes : <b id="frappes">0</b> — Requêtes envoyées : <b id="requetes">0</b></p>

<script>
  function debounce(fn, delai) {
    let minuteur
    return (...args) => {
      clearTimeout(minuteur)
      minuteur = setTimeout(() => fn(...args), delai)
    }
  }

  let frappes = 0
  let requetes = 0

  const chercher = debounce((mot) => {
    document.querySelector('#requetes').textContent = ++requetes
    console.log('Recherche de :', mot)
  }, 400)

  document.querySelector('#recherche').addEventListener('input', (e) => {
    document.querySelector('#frappes').textContent = ++frappes
    chercher(e.target.value)
  })
</script>
```

## Throttle : au plus une fois toutes les X ms

« Appelle régulièrement, mais pas trop souvent. » Idéal pour le défilement ou la souris.

```html demo
<div id="zone" style="height:90px;background:#e8f0ff;border-radius:8px;padding:10px">
  Bouge la souris ou le doigt ici
</div>
<p>Événements : <b id="tous">0</b> — Traités : <b id="traites">0</b></p>

<script>
  function throttle(fn, delai) {
    let dernier = 0
    return (...args) => {
      const maintenant = Date.now()
      if (maintenant - dernier >= delai) {
        dernier = maintenant
        fn(...args)
      }
    }
  }

  let tous = 0, traites = 0
  const traiter = throttle(() => { document.querySelector('#traites').textContent = ++traites }, 200)
  document.querySelector('#zone').addEventListener('pointermove', () => {
    document.querySelector('#tous').textContent = ++tous
    traiter()
  })
</script>
```

| | Debounce | Throttle |
|---|----------|----------|
| Appelle | **après** une pause | **pendant**, à rythme fixe |
| Exemples | recherche, sauvegarde auto | défilement, souris, redimensionnement |

## Mémoïser : ne pas refaire un calcul

Même entrée, même résultat ? Garde-le.

```js demo
function memoiser(fn) {
  const cache = new Map()
  return (x) => {
    if (!cache.has(x)) cache.set(x, fn(x))
    return cache.get(x)
  }
}

const lent = (n) => {
  let s = 0
  for (let i = 0; i < 20_000_000; i++) s += i % n
  return s
}
const rapide = memoiser(lent)

console.time('1er appel'); rapide(7); console.timeEnd('1er appel')
console.time('2e appel'); rapide(7); console.timeEnd('2e appel')
```

`computed` de Vue fait ça pour toi, avec les bonnes dépendances. Attention : un cache sans limite finit par remplir la mémoire.

## Ménager le DOM

Toucher la page coûte bien plus cher qu'un calcul.

### Grouper les ajouts

```html demo
<button id="go">Comparer (3 000 lignes)</button>
<ul id="a" hidden></ul><ul id="b" hidden></ul>

<script>
  document.querySelector('#go').addEventListener('click', () => {
    const a = document.querySelector('#a'), b = document.querySelector('#b')
    a.innerHTML = b.innerHTML = ''

    console.time('innerHTML += dans une boucle')
    for (let i = 0; i < 3000; i++) a.innerHTML += `<li>${i}</li>` // tout est relu à chaque tour
    console.timeEnd('innerHTML += dans une boucle')

    console.time('un seul ajout')
    b.append(...Array.from({ length: 3000 }, (_, i) => {
      const li = document.createElement('li')
      li.textContent = i
      return li
    }))
    console.timeEnd('un seul ajout')
  })
</script>
```

### Ne pas mélanger lecture et écriture

Lire `offsetHeight` juste après un changement de style force le navigateur à recalculer **toute** la mise en page.

```js
// ❌ recalcul à chaque tour
for (const c of cartes) c.style.height = parent.offsetHeight + 'px'

// ✅ une lecture, puis les écritures
const hauteur = parent.offsetHeight
for (const c of cartes) c.style.height = hauteur + 'px'
```

### N'afficher que ce qui se voit

20 000 lignes dans la page ? Affiche seulement les 20 visibles. C'est la **liste virtuelle**, que tu vas construire dans le projet [20 000 lignes sans ralentir](#/javascript/tp/06-grande-liste).

## Ne pas bloquer la page

Un long calcul gèle tout : clics, animations, saisie. Deux solutions.

**Découper** : rendre la main régulièrement.

```js demo
const rendreLaMain = () => new Promise((ok) => setTimeout(ok, 0))

async function traiter(liste) {
  let debut = performance.now()
  let pauses = 0
  for (const x of liste) {
    Math.sqrt(x) // travail
    if (performance.now() - debut > 10) { // au plus 10 ms d'affilée
      await rendreLaMain()
      pauses++
      debut = performance.now()
    }
  }
  return pauses
}

console.log('Pauses :', await traiter(Array.from({ length: 2_000_000 }, (_, i) => i)))
```

**Déléguer** : un **Web Worker** calcule dans un autre fil. Les exemples JavaScript de ce site tournent dans un worker : c'est pour ça qu'une boucle infinie ne bloque pas la page.

```js
// page
const worker = new Worker('calcul.js', { type: 'module' })
worker.postMessage(donnees)
worker.onmessage = (e) => afficher(e.data)

// calcul.js
self.onmessage = (e) => self.postMessage(grosCalcul(e.data))
```

## Charger moins, charger plus tard

| Technique | Comment |
|-----------|---------|
| Code à la demande | `const { graphique } = await import('./graphique.js')` au clic |
| Images hors écran | `<img loading="lazy" width="400" height="300">` |
| Images plus légères | formats WebP ou AVIF, à la bonne taille |
| Moins de bibliothèques | `Intl` au lieu d'une librairie de dates |
| Agir quand un élément apparaît | `IntersectionObserver` |

Sur une connexion mobile lente, c'est souvent **le** gain qui compte.

## Les fuites de mémoire

La mémoire est libérée quand plus rien n'utilise une valeur. Une fuite, c'est une référence oubliée :

- un `setInterval` jamais arrêté ;
- un écouteur sur `window` jamais retiré ;
- un cache ou un tableau global qui grandit toujours.

Un seul geste pour tout nettoyer :

```js demo
const controleur = new AbortController()

const cible = new EventTarget()
cible.addEventListener('tic', () => console.log('entendu'), { signal: controleur.signal })

cible.dispatchEvent(new Event('tic'))
controleur.abort() // retire tous les écouteurs liés à ce signal
cible.dispatchEvent(new Event('tic'))
console.log('Un seul « entendu »')
```

## Pièges fréquents

- **Optimiser sans mesurer** : tu compliques le code pour rien.
- **Optimiser trop tôt** : d'abord juste, puis clair, puis rapide si besoin.
- **Créer le `debounce` dans l'écouteur** : un nouveau minuteur à chaque appel, donc aucun effet. Crée-le **une fois**, dehors.
- **Mesurer une seule fois** : lance plusieurs fois, les chiffres varient.

## Résumé

- Mesurer, changer une chose, mesurer encore.
- `Map` et `Set` au lieu d'un `find` dans une boucle.
- Debounce = après la pause. Throttle = à rythme fixe.
- Grouper les ajouts au DOM, n'afficher que le visible.
- Découper les longs calculs ou utiliser un worker.
- Charger à la demande, nettoyer minuteurs et écouteurs.

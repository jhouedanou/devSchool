# Lire et modifier la page

## Objectifs

- Trouver un élément avec `querySelector`.
- Changer un texte, une classe, un attribut.
- Créer des éléments à partir d'une liste.
- Afficher une donnée sans risque de sécurité.

## Le DOM : la page vue par JavaScript

Le navigateur transforme le HTML en un arbre d'objets : le **DOM**. JavaScript lit et change ces objets. La page se met à jour aussitôt.

```html demo
<h1 id="titre">Bonjour</h1>
<p class="texte">Un paragraphe.</p>

<script>
  const titre = document.querySelector('#titre')
  titre.textContent = 'Bonjour Abidjan !'
  titre.style.color = 'darkorange'
</script>
```

> [!DEFI]
> Change aussi le texte du paragraphe. Son sélecteur est `.texte`.

## Trouver un élément

`querySelector` utilise les mêmes sélecteurs que le CSS.

| Code | Trouve |
|------|--------|
| `document.querySelector('#menu')` | l'élément avec `id="menu"` |
| `document.querySelector('.carte')` | le **premier** élément de classe `carte` |
| `document.querySelectorAll('.carte')` | **tous** les éléments de classe `carte` |
| `carte.querySelector('button')` | le premier bouton **dans** cette carte |

Rien trouvé ? `querySelector` donne `null`. C'est la cause de l'erreur « Cannot read properties of null ».

```html demo
<ul>
  <li class="fruit">Mangue</li>
  <li class="fruit">Ananas</li>
  <li class="fruit">Papaye</li>
</ul>

<script>
  const fruits = document.querySelectorAll('.fruit')
  console.log('Nombre de fruits :', fruits.length)

  for (const [i, li] of fruits.entries()) {
    li.textContent = `${i + 1}. ${li.textContent}`
  }

  console.log(document.querySelector('.legume')) // null
</script>
```

## Changer un élément

```html demo
<style>
  .alerte { background: #ffe9c7; padding: 8px; border-radius: 6px; }
  .grand { font-size: 1.5rem; }
</style>
<p id="message">Stock faible</p>
<a id="lien">Voir</a>

<script>
  const message = document.querySelector('#message')

  message.classList.add('alerte')
  message.classList.toggle('grand')               // ajoute si absent, enlève si présent
  console.log(message.classList.contains('alerte'))

  const lien = document.querySelector('#lien')
  lien.setAttribute('href', 'https://vuejs.org')
  lien.dataset.id = '42'                          // crée data-id="42"
  console.log(lien.outerHTML)
</script>
```

> [!TIP]
> Change des **classes**, pas des styles un par un. Le CSS reste dans le CSS.

## Créer des éléments

Trois étapes : créer, remplir, accrocher.

```html demo
<ul id="liste"></ul>

<script>
  const produits = [
    { nom: 'Riz', prix: 4500 },
    { nom: 'Café', prix: 2500 },
  ]

  const liste = document.querySelector('#liste')

  for (const produit of produits) {
    const li = document.createElement('li')              // 1. créer
    li.textContent = `${produit.nom} — ${produit.prix} F` // 2. remplir
    liste.append(li)                                      // 3. accrocher
  }
</script>
```

Pour supprimer : `element.remove()`. Pour tout remplacer d'un coup : `liste.replaceChildren(...nouveaux)`.

## innerHTML : pratique mais dangereux

`innerHTML` transforme un texte en HTML. C'est court, mais si le texte vient d'un utilisateur, il peut contenir du **code**. C'est une attaque connue : le *XSS*.

```html demo
<div id="risque"></div>
<div id="sur"></div>

<script>
  const commentaire = '<img src="x" onerror="console.warn(\'Code pirate exécuté !\')"> Joli site'

  document.querySelector('#risque').innerHTML = commentaire  // ❌ le code s'exécute
  document.querySelector('#sur').textContent = commentaire   // ✅ affiché comme du texte
</script>
```

> [!IMPORTANT]
> Donnée d'un utilisateur ou d'une API : toujours `textContent`. Garde `innerHTML` pour du HTML que **tu** as écrit.

## La bonne méthode : données → affichage

Garde tes données dans une variable. Écris **une** fonction `afficher()` qui dessine la page à partir de ces données. Quand les données changent, rappelle-la.

```html demo
<p id="compte"></p>
<ul id="liste"></ul>
<button id="ajouter">Ajouter une tâche</button>

<script>
  let taches = ['Lire la leçon', 'Faire le quiz']

  function afficher() {
    document.querySelector('#compte').textContent = `${taches.length} tâche(s)`
    const lignes = taches.map((t) => {
      const li = document.createElement('li')
      li.textContent = t
      return li
    })
    document.querySelector('#liste').replaceChildren(...lignes)
  }

  document.querySelector('#ajouter').addEventListener('click', () => {
    taches = [...taches, `Tâche ${taches.length + 1}`]
    afficher()
  })

  afficher()
</script>
```

C'est exactement l'idée de Vue : tu changes les données, et Vue appelle « afficher » pour toi. Comprendre cette version t'aidera beaucoup.

## Pièges fréquents

- **Le script se lance avant la page** : mets-le à la fin du `<body>`, ou utilise `<script type="module">`.
- **`querySelectorAll` ne rend pas un vrai tableau** : pas de `map`. Écris `[...document.querySelectorAll('li')].map(…)`.
- **Oublier le `#` ou le `.`** : `querySelector('titre')` cherche une balise `<titre>`.
- **`innerHTML +=` dans une boucle** : lent, et ça détruit les écouteurs d'événements déjà posés.

## Résumé

- `querySelector` trouve un élément, `querySelectorAll` les trouve tous.
- `textContent` change le texte sans risque.
- `classList.add / remove / toggle` gère les classes.
- `createElement` + `textContent` + `append` crée un élément.
- Données → fonction `afficher()` → page.

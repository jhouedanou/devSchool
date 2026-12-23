# Événements et formulaires

## Objectifs

- Réagir à un clic, au clavier et à la saisie.
- Utiliser l'objet événement et `preventDefault()`.
- Lire et valider un formulaire.
- Écouter une liste entière avec un seul écouteur.

## Écouter un événement

Un **événement** est quelque chose qui se passe : clic, touche, saisie, envoi. Tu donnes une fonction, le navigateur l'appelle au bon moment.

```html demo
<button id="plus">+1</button>
<strong id="valeur">0</strong>

<script>
  let compte = 0

  document.querySelector('#plus').addEventListener('click', () => {
    compte++
    document.querySelector('#valeur').textContent = compte
  })
</script>
```

La forme est toujours la même : `element.addEventListener('nom', fonction)`.

> [!DEFI]
> Ajoute un bouton `-1`. Empêche le compteur de descendre sous 0.

## Les événements utiles

| Événement | Quand ? |
|-----------|---------|
| `click` | clic ou toucher |
| `input` | à chaque caractère tapé |
| `change` | quand la valeur est validée (liste, case à cocher) |
| `submit` | envoi d'un formulaire |
| `keydown` | une touche est enfoncée |
| `focus` / `blur` | l'élément devient actif / ne l'est plus |
| `scroll` | défilement |

## L'objet événement

Ta fonction reçoit des détails sur l'événement.

```html demo
<input id="champ" placeholder="Tape ici, puis Entrée">
<p id="echo"></p>

<script>
  const champ = document.querySelector('#champ')

  champ.addEventListener('input', (event) => {
    document.querySelector('#echo').textContent = `Tu as écrit : ${event.target.value}`
  })

  champ.addEventListener('keydown', (event) => {
    console.log('Touche :', event.key)
    if (event.key === 'Enter') console.log('Envoyé !')
    if (event.key === 'Escape') champ.value = ''
  })
</script>
```

- `event.target` : l'élément concerné.
- `event.key` : la touche.
- `event.preventDefault()` : annule l'action normale du navigateur.

## Les formulaires

Écoute `submit` sur le **formulaire**, pas `click` sur le bouton. Comme ça, la touche Entrée marche aussi.

```html demo
<form id="inscription">
  <p><label>Nom <input name="nom" required></label></p>
  <p><label>Ville
    <select name="ville"><option>Abidjan</option><option>Bouaké</option></select>
  </label></p>
  <p><label><input type="checkbox" name="infos"> Recevoir les nouvelles</label></p>
  <button>S'inscrire</button>
</form>

<script>
  const formulaire = document.querySelector('#inscription')

  formulaire.addEventListener('submit', (event) => {
    event.preventDefault() // sinon la page se recharge

    const donnees = Object.fromEntries(new FormData(formulaire))
    donnees.infos = formulaire.elements.infos.checked
    console.log(donnees)
    formulaire.reset()
  })
</script>
```

- `new FormData(formulaire)` lit tous les champs qui ont un attribut `name`.
- Les valeurs sont des **textes** : convertis les nombres.
- Une case à cocher se lit avec `.checked`.

### Valider

HTML vérifie déjà beaucoup : `required`, `type="email"`, `min`, `max`, `minlength`, `pattern`. Ajoute JavaScript pour tes règles à toi.

```html demo
<style>.erreur { color: #b3261e; font-size: .9rem }</style>
<form id="f" novalidate>
  <p><input name="email" placeholder="Email"> <span class="erreur" data-pour="email"></span></p>
  <p><input name="age" placeholder="Âge"> <span class="erreur" data-pour="age"></span></p>
  <button>Valider</button>
</form>

<script>
  // Une fonction pure : elle reçoit des données et rend les erreurs. Facile à tester.
  function valider({ email, age }) {
    const erreurs = {}
    if (!email.includes('@')) erreurs.email = 'Email incorrect'
    if (!(Number(age) >= 18)) erreurs.age = 'Il faut avoir 18 ans'
    return erreurs
  }

  const f = document.querySelector('#f')
  f.addEventListener('submit', (event) => {
    event.preventDefault()
    const erreurs = valider(Object.fromEntries(new FormData(f)))
    for (const zone of f.querySelectorAll('.erreur')) {
      zone.textContent = erreurs[zone.dataset.pour] ?? ''
    }
    if (Object.keys(erreurs).length === 0) console.log('Formulaire correct !')
  })
</script>
```

> [!IMPORTANT]
> La validation dans le navigateur aide l'utilisateur. Elle ne protège rien : on peut la contourner. Le serveur doit **toujours** vérifier aussi.

## La délégation : un seul écouteur pour toute une liste

Un événement **remonte** : un clic sur un bouton est aussi un clic sur la liste qui le contient. Tu peux donc écouter le parent. Avantage : ça marche aussi pour les éléments ajoutés plus tard.

```html demo
<ul id="liste">
  <li data-id="1">Riz <button data-action="supprimer">✕</button></li>
  <li data-id="2">Café <button data-action="supprimer">✕</button></li>
</ul>
<button id="ajouter">Ajouter</button>

<script>
  const liste = document.querySelector('#liste')
  let prochainId = 3

  liste.addEventListener('click', (event) => {
    const bouton = event.target.closest('[data-action="supprimer"]')
    if (!bouton) return // clic à côté
    const li = bouton.closest('li')
    console.log('Supprime', li.dataset.id)
    li.remove()
  })

  document.querySelector('#ajouter').addEventListener('click', () => {
    const li = document.createElement('li')
    li.dataset.id = prochainId++
    li.innerHTML = 'Nouveau <button data-action="supprimer">✕</button>'
    liste.append(li)
  })
</script>
```

`closest(selecteur)` remonte vers les parents jusqu'à trouver le bon élément.

## Arrêter d'écouter

```js
function auDefilement() { /* … */ }
window.addEventListener('scroll', auDefilement)
window.removeEventListener('scroll', auDefilement) // la même fonction

bouton.addEventListener('click', envoyer, { once: true }) // une seule fois
```

Une fonction anonyme ne peut pas être retirée : donne-lui un nom.

## Pièges fréquents

- **`addEventListener('click', envoyer())`** : les parenthèses appellent la fonction tout de suite.
- **Oublier `preventDefault()`** sur `submit` : la page se recharge et tout disparaît.
- **Champ sans attribut `name`** : `FormData` l'ignore.
- **Poser un écouteur dans `afficher()`** : à chaque affichage, tu en ajoutes un de plus. Utilise la délégation.
- **Un `<div>` cliquable** : utilise un `<button>`. Il marche au clavier et avec un lecteur d'écran.

## Résumé

- `element.addEventListener('click', (event) => …)`.
- `event.target`, `event.key`, `event.preventDefault()`.
- Formulaire : écoute `submit`, bloque le rechargement, lis `FormData`.
- Délégation : écoute le parent, puis `event.target.closest(…)`.
- Le serveur vérifie toujours, même si le navigateur a déjà vérifié.

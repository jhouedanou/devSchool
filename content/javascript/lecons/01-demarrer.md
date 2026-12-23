# Ton premier programme

## Objectifs

- Savoir à quoi sert JavaScript et où l'écrire.
- Afficher un message avec `console.log()`.
- Écrire un commentaire.
- Lire un message d'erreur sans paniquer.

## À quoi sert JavaScript ?

Une page web est faite de trois langages :

| Langage | Rôle | Image |
|---------|------|-------|
| HTML | le contenu : titres, textes, boutons | les murs de la maison |
| CSS | l'apparence : couleurs, tailles | la peinture |
| JavaScript | le comportement : ce qui bouge et réagit | l'électricité |

JavaScript marche aussi en dehors du navigateur, avec **Node.js** : serveurs, scripts, outils.

## Ta première instruction

Une **instruction** est un ordre donné à l'ordinateur. `console.log()` affiche une valeur dans la **console**, un espace réservé au développeur.

Voici un exemple interactif. Tu peux changer le code, puis cliquer sur « Exécuter ».

```js demo
console.log('Bonjour !')
console.log(2 + 3)
console.log('2 + 3')
```

Regarde bien les deux dernières lignes :

- `2 + 3` sans guillemets est un **calcul** : le résultat est `5` ;
- `'2 + 3'` avec guillemets est un **texte** : il s'affiche tel quel.

> [!DEFI]
> Affiche ton prénom. Puis affiche le nombre de minutes dans une journée, sans le calculer toi-même : `24 * 60`.

## L'ordre compte

Le code est lu **de haut en bas**, une ligne après l'autre.

```js demo
console.log('1. Je me lève')
console.log('2. Je bois un café')
console.log('3. Je code')
```

Pour **voir** cet ordre, clique sur « Pas à pas ». Le code s'exécute une ligne à la fois. La ligne surlignée est celle qui va s'exécuter.

> [!TIP]
> Garde ce bouton en tête. Dans les prochaines leçons, il montre aussi la valeur de chaque variable. C'est le meilleur outil quand tu ne comprends pas un résultat.

> [!DEFI]
> Échange deux lignes, puis relance. Le résultat suit l'ordre des lignes.

## Les commentaires

Un commentaire est ignoré par l'ordinateur. Il sert à expliquer le code.

```js demo
// Commentaire sur une ligne

/*
  Commentaire
  sur plusieurs lignes
*/

console.log('Visible')
// console.log('Caché : cette ligne est en commentaire')
```

Un bon commentaire dit **pourquoi**, pas quoi. Le code dit déjà ce qu'il fait.

## Lire une erreur

Tu vas voir beaucoup d'erreurs. C'est normal, même après des années. Une erreur te donne trois informations : le **type**, le **message** et la **ligne**.

Lance cet exemple. Il est cassé exprès.

```js demo erreur
console.log('Avant')
consol.log('Il manque un « e » à console')
console.log('Après')
```

`consol is not defined` veut dire : « je ne connais pas `consol` ». Remarque aussi que `Après` ne s'affiche pas : une erreur **arrête** le programme.

> [!DEFI]
> Corrige l'erreur et relance.

## Où écrire du JavaScript ?

### Dans la console du navigateur

Appuie sur `F12`, puis ouvre l'onglet **Console**. Tape `2 + 2` et appuie sur Entrée. Pratique pour un essai rapide.

### Dans une page HTML

```html
<!doctype html>
<html lang="fr">
  <body>
    <h1>Ma page</h1>
    <script type="module" src="main.js"></script>
  </body>
</html>
```

`type="module"` active le JavaScript moderne. Le script attend que la page soit lue avant de démarrer.

### Dans un fichier, avec Node.js

```bash
node bonjour.js
```

## Pièges fréquents

- **Les majuscules comptent** : `Console.log` ne marche pas, `console.log` marche.
- **Les guillemets vont par deux** : `'Bonjour"` est une erreur. Garde le même au début et à la fin.
- **Une apostrophe dans un texte** : `'J'apprends'` casse le code. Écris `"J'apprends"` avec des guillemets doubles.
- **Les points-virgules** : ils sont facultatifs dans presque tous les cas. Choisis un style et garde-le.

## Résumé

- JavaScript donne le comportement d'une page.
- `console.log(valeur)` affiche une valeur dans la console.
- Le code est lu de haut en bas.
- `//` commence un commentaire.
- Une erreur donne un type, un message et une ligne : lis-la en entier.

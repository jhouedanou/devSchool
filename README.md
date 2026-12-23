# devSchool

Un site pour apprendre **JavaScript et Vue de zéro à avancé**, puis Nuxt, React et Laravel. Il marche **sans internet**.

Chaque parcours contient :

- des **leçons** en français facile ; en JavaScript et en Vue, avec des **exemples interactifs** : tu changes le code, tu vois le résultat ;
- un **quiz** par leçon (il faut 70 % pour le valider) et un **examen final** ;
- des **exercices de code dans le navigateur**, corrigés par des tests automatiques ;
- des **projets** et des **travaux pratiques (TP)** sur ta machine, dans ton éditeur, guidés par des tests.

Une **barre de progression** reste en haut de toutes les pages : un segment par module, et la prochaine étape en un clic.

| Parcours | Contenu |
|----------|---------|
| JavaScript | 20 leçons, 24 exercices, 6 projets : des variables aux API et à l'optimisation |
| Vue | 15 leçons, 22 exercices, 7 TP, 2 projets : de la réactivité à la mise en ligne |
| Nuxt | 10 leçons, 8 exercices, 6 TP |
| React | 11 leçons, 13 exercices, 8 TP |
| Laravel | 10 leçons, 6 TP |

Pour t'aider à comprendre :

- **Pas à pas** : chaque exemple JavaScript peut s'exécuter ligne par ligne, avec la valeur des variables à chaque étape ;
- les erreurs courantes sont expliquées en français ;
- **Ctrl + K** (ou `/`) ouvre la recherche : leçons, quiz, exercices et projets.

Ta progression est enregistrée dans ton navigateur (`localStorage`). Tu peux l'exporter et l'importer depuis la page « Ma progression ».

## Lancer le site

Il faut Node.js (18 ou plus suffit pour le site). Pas de `npm install` : les bibliothèques sont dans le dépôt.

```bash
git clone https://github.com/jhouedanou/devSchool.git
cd devSchool
npm run dev
```

Ouvre ensuite <http://localhost:8080>.

> Le site est statique : n'importe quel serveur de fichiers marche (`python3 -m http.server 8080` par exemple).
> Il ne marche pas en ouvrant `index.html` directement (`file://`), car il charge des modules JavaScript.

### Sans internet

Après le `git clone`, tout ceci marche hors connexion :

- le site, les leçons, les exemples, les quiz et les exercices (Vue, React, Babel et l'éditeur sont dans `app/vendor/`) ;
- les six projets JavaScript, avec leurs tests ;
- une **API d'entraînement** : <http://localhost:8080/api/produits> répond à de vraies requêtes HTTP (lecture, création, modification, suppression). Les adresses sont listées en haut de `app/runner/api-simulee.js`.

Seuls les TP Vue, Nuxt, React et Laravel demandent une installation (`npm install` ou `composer install`), **une seule fois**. Fais-la quand tu as du réseau.

## Faire les projets JavaScript

Rien à installer. Lance le site, ouvre un projet, puis clique sur **Ouvrir l'atelier**. Tu codes dans `tp/javascript/exercices/`, et l'atelier montre ton projet et ses tests. Quand tout est vert, ta progression avance toute seule. Le détail est dans [`tp/javascript/README.md`](tp/javascript/README.md).

## Faire les TP

Les autres parcours ont leur projet dans `tp/` :

| Parcours | Dossier | Outils | Prérequis |
|----------|---------|--------|-----------|
| Vue | `tp/vue` | Vite 8, Vitest 5, Vue Test Utils, Pinia, Vue Router | Node.js 22.12+ |
| Nuxt | `tp/nuxt` | Nuxt 4.6, @nuxt/test-utils | Node.js 22.22+ |
| React | `tp/react` | Vite 8, Vitest 5, Testing Library, React 19 | Node.js 22.22+ |
| Laravel | `tp/laravel` | Laravel 13, PHPUnit 12 | PHP 8.3+, Composer |

Le plus simple : installe **Node.js 24 LTS**, il convient à tous les projets.

Le principe est le même partout :

1. ouvre l'énoncé du TP sur le site (ou dans `tp/<parcours>/enonces/`) ;
2. code dans le projet ;
3. lance les tests du TP : quand ils passent tous, le TP est fini ;
4. compare avec la solution dans `tp/<parcours>/solutions/` si tu bloques.

Le `README.md` de chaque dossier `tp/<parcours>/` donne les commandes exactes.

## Organisation du dépôt

```text
index.html             le site (une seule page)
app/                   le moteur du site (JavaScript sans build)
  demo.js              exemples interactifs des leçons
  runner/              exécution des exercices et des exemples, API simulée
  vendor/              bibliothèques embarquées (Vue, React, Babel, éditeur…)
content/
  catalogue.js         ordre des parcours
  <parcours>/          leçons (.md), quiz (.js), exercices (.js)
tp/<parcours>/         projets de travaux pratiques
scripts/               serveur local et vérifications du contenu
docs/FORMAT-CONTENU.md format des leçons, quiz, exercices et TP
```

## Vérifier le contenu

```bash
npm run verifier                # structure des leçons, quiz et exercices
npm run verifier:exercices      # exécute chaque exercice dans Chromium (Playwright)
npm run verifier:demos          # exécute chaque exemple interactif
npm run verifier:projets        # teste les projets JavaScript, départ et solution
```

Pour changer la version d'une bibliothèque embarquée : `scripts/bibliotheques.mjs`, puis `npm run bibliotheques`.

`verifier:exercices` vérifie que chaque solution passe tous ses tests et que chaque code de départ en rate au moins un.

## Publier le site

Le dépôt peut être servi tel quel par GitHub Pages (branche `main`, dossier racine). Le fichier `.nojekyll` empêche Jekyll de transformer les fichiers Markdown.

## Ajouter du contenu

Lis [`docs/FORMAT-CONTENU.md`](docs/FORMAT-CONTENU.md). Il décrit le format des leçons, des quiz, des exercices (et l'API de leurs tests) et des TP.

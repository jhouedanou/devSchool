# Projets JavaScript

Six projets, du plus simple au plus complet. **Rien à installer** : pas de `npm install`, pas d'internet.

## Démarrer

1. À la racine du dépôt, lance le site :

   ```bash
   npm run dev
   ```

2. Ouvre l'énoncé d'un projet sur <http://localhost:8080>, puis clique sur **Ouvrir l'atelier**.
3. Ouvre le même dossier dans ton éditeur, par exemple `tp/javascript/exercices/01-juste-prix/`.

## L'atelier

L'atelier montre ton projet à gauche et ses tests à droite.

- Tu modifies un fichier et tu le sauvegardes.
- Tu reviens sur l'atelier : l'aperçu et les tests se relancent tout seuls.
- La barre avance avec les tests réussis.
- Tout est vert ? Le projet est validé et ta progression se met à jour.

Le bouton **Solution** montre le résultat attendu, sans toucher à ton code.

## Les projets

| N° | Projet | À faire après | Tu écris |
|----|--------|---------------|----------|
| 1 | Le juste prix | leçon 5 | les règles du jeu |
| 2 | Caisse de restaurant | leçon 10 | tous les calculs |
| 3 | Liste de courses | leçon 13 | la logique **et** l'écran |
| 4 | Jeu de memory | leçon 15 | une classe et l'écran |
| 5 | Boutique connectée à une API | leçon 18 | le client d'API et l'écran |
| 6 | 20 000 lignes sans ralentir | leçon 19 | la recherche et la liste virtuelle |

## Organisation

```text
tp/javascript/
  atelier.html          la page de l'atelier
  exercices/<projet>/   ton code : c'est ici que tu travailles
  solutions/<projet>/   les mêmes fichiers, complets
  tests/<projet>.js     les tests : lis-les, ils montrent ce qui est vérifié
  enonces/<projet>.md   les énoncés
  outils/               le moteur de l'atelier, pas besoin d'y toucher
```

## Comment avancer

- Fais passer les tests **un par un**, dans l'ordre.
- Lis le message rouge en entier : il donne la valeur attendue et la valeur reçue.
- Ajoute des `console.log()`, puis ouvre la console avec `F12`.
- Bloqué depuis 20 minutes ? Relis la leçon. Ensuite seulement, regarde la solution, ferme-la, et réécris-la de tête.
- Pour recommencer un projet : `git checkout -- tp/javascript/exercices/01-juste-prix`

> [!NOTE]
> Le `localStorage` de tes projets est rangé à part. Tu peux tout effacer sans perdre ta progression devSchool.

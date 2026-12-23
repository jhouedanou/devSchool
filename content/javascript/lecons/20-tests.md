# Tester son code

## Objectifs

- Comprendre ce que vérifie un test automatique.
- Écrire un test en trois temps : préparer, agir, vérifier.
- Lancer des tests avec Node.js, sans rien installer.
- Tester du code asynchrone et remplacer une API.
- Savoir quoi tester.

## Pourquoi tester ?

Tu testes déjà : tu changes le code, tu cliques, tu regardes. Un test automatique fait la même chose, **à ta place, en une seconde, à chaque changement**.

Depuis le début du cours, des tests corrigent tes exercices. À toi de les écrire.

## Un test, c'est du code tout simple

```js demo
function remise(prix, pourcent) {
  return prix - (prix * pourcent) / 100
}

// Un mini-outil de test, écrit en 6 lignes
function test(nom, fn) {
  try { fn(); console.log('✓', nom) }
  catch (e) { console.log('✗', nom, '→', e.message) }
}
function egal(recu, attendu) {
  if (!Object.is(recu, attendu)) throw new Error(`attendu ${attendu}, reçu ${recu}`)
}

test('20 % de 1000', () => egal(remise(1000, 20), 800))
test('sans remise', () => egal(remise(1000, 0), 1000))
test('test volontairement faux', () => egal(remise(1000, 50), 900))
```

Un test qui échoue est utile : il dit **quoi**, **attendu** et **reçu**.

> [!DEFI]
> Casse la fonction `remise` (enlève `/ 100`) et relance. Combien de tests te préviennent ?

## Trois temps

1. **Préparer** les données.
2. **Agir** : appeler le code.
3. **Vérifier** le résultat.

```js
test('ajouter deux fois le même produit augmente la quantité', () => {
  const panier = [{ id: 1, quantite: 1 }]        // préparer
  const resultat = ajouter(panier, { id: 1 })    // agir
  assert.equal(resultat[0].quantite, 2)          // vérifier
})
```

Le nom du test est une **phrase** qui décrit le comportement. Quand il échoue, on comprend sans ouvrir le fichier.

## Avec Node.js, sans rien installer

Node.js a un outil de test intégré. Crée deux fichiers.

```js
// prix.js
export function ttc(prix) {
  if (prix < 0) throw new Error('Prix négatif')
  return Math.round(prix * 1.18)
}
```

```js
// prix.test.js
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { ttc } from './prix.js'

describe('ttc', () => {
  test('ajoute 18 %', () => {
    assert.equal(ttc(1000), 1180)
  })
  test('refuse un prix négatif', () => {
    assert.throws(() => ttc(-1), /négatif/)
  })
})
```

```bash
node --test            # lance tous les fichiers *.test.js
node --test --watch    # relance à chaque sauvegarde
```

Il faut `"type": "module"` dans `package.json` pour utiliser `import`.

| Vérification | Usage |
|--------------|-------|
| `assert.equal(a, b)` | nombres, textes, booléens |
| `assert.deepEqual(a, b)` | objets et tableaux |
| `assert.throws(fn, /motif/)` | la fonction lève une erreur |
| `await assert.rejects(promesse)` | la promesse échoue |

## Avec Vitest

Dans un projet Vite ou Vue, on utilise **Vitest**. Les idées sont les mêmes, l'écriture change un peu.

```js
import { describe, expect, it, vi } from 'vitest'

it('ajoute 18 %', () => {
  expect(ttc(1000)).toBe(1180)
  expect({ a: 1 }).toEqual({ a: 1 })      // contenu identique
  expect(() => ttc(-1)).toThrow('négatif')
})
```

`toBe` compare avec `===`. Pour un objet ou un tableau, prends `toEqual`.

## Tester une API sans réseau

Un test ne doit jamais dépendre d'internet. Donne une **fausse** fonction.

### La solution propre : passer la dépendance

```js demo
// fetch est un paramètre, avec le vrai fetch par défaut
async function nomDuClient(id, chercher = fetch) {
  const r = await chercher(`/api/utilisateurs/${id}`)
  if (!r.ok) return 'Inconnu'
  return (await r.json()).nom
}

const faux = async () => ({ ok: true, json: async () => ({ nom: 'Awa' }) })
const fauxEchec = async () => ({ ok: false })

console.log(await nomDuClient(1, faux))
console.log(await nomDuClient(1, fauxEchec))
```

Ce style s'appelle l'**injection de dépendance**. Tu l'as déjà utilisé avec `stockage`, à la leçon 13.

### Avec Vitest

```js
const faux = vi.fn(async () => new Response('{"nom":"Awa"}'))
vi.stubGlobal('fetch', faux)

expect(await nomDuClient(1)).toBe('Awa')
expect(faux).toHaveBeenCalledWith('/api/utilisateurs/1')
```

## Quoi tester ?

| Oui | Non |
|-----|-----|
| Les calculs et les règles métier | Le code d'une bibliothèque |
| Les limites : 0, vide, négatif, très grand | Une couleur ou une marge |
| Les cas d'erreur | Les détails internes d'une fonction |
| **Chaque bug corrigé** | Deux fois la même chose |

> [!IMPORTANT]
> Teste ce que fait le code, pas **comment** il le fait. Sinon, tu devras réécrire les tests à chaque nettoyage.

### Un bug ? D'abord un test

1. Écris un test qui montre le bug. Il échoue.
2. Corrige le code. Le test passe.
3. Garde le test : ce bug ne reviendra plus.

### Trois tailles de tests

- **Unitaire** : une fonction. Très rapide, en grand nombre.
- **Composant / intégration** : plusieurs morceaux ensemble.
- **De bout en bout** : un vrai navigateur (Playwright). Lent, à garder pour les parcours vitaux : connexion, paiement.

## Pièges fréquents

- **Oublier `await`** dans un test asynchrone : il passe toujours, même si le code est faux.
- **Un test qui ne vérifie rien** : fais-le échouer au moins une fois pour être sûr.
- **Des tests qui dépendent les uns des autres** : chacun doit préparer ses propres données.
- **Utiliser l'heure ou le hasard réels** : passe la date en paramètre.

## Résumé

- Préparer, agir, vérifier.
- `node --test` marche sans installation. Vitest dans un projet Vite.
- `toBe` pour les valeurs simples, `toEqual` pour les objets.
- Remplace le réseau par une fausse fonction.
- Teste les règles, les limites, les erreurs et chaque bug corrigé.

## Et maintenant ?

Tu as terminé les leçons JavaScript. Fais les projets, passe l'[examen final](#/javascript/examen), puis commence le [parcours Vue](#/vue).

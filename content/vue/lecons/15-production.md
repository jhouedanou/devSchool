# Connexion, sécurité et mise en ligne

## Objectifs

- Gérer la connexion : jeton, store, pages protégées, déconnexion automatique.
- Éviter les failles les plus courantes.
- Utiliser les variables d'environnement sans exposer de secret.
- Construire et publier l'application.
- Suivre une liste de contrôle avant la mise en ligne.

## La connexion, de bout en bout

```text
formulaire → POST /connexion → jeton → store → chaque requête l'envoie
                                         │
              page protégée ← garde ─────┘        401 → déconnexion
```

### Le store de session

```js
// src/stores/session.js
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/services/api'

export const useSessionStore = defineStore('session', () => {
  const jeton = ref(sessionStorage.getItem('jeton'))
  const utilisateur = ref(null)
  const connecte = computed(() => jeton.value !== null)

  async function connexion(email, motDePasse) {
    const r = await api('/api/connexion', { method: 'POST', corps: { email, motDePasse } })
    jeton.value = r.jeton
    utilisateur.value = r.utilisateur
    sessionStorage.setItem('jeton', r.jeton)
  }

  function deconnexion() {
    jeton.value = null
    utilisateur.value = null
    sessionStorage.removeItem('jeton')
  }

  return { jeton, utilisateur, connecte, connexion, deconnexion }
})
```

### Le jeton dans chaque requête, et le 401

```js
// src/services/api.js (extrait)
const session = useSessionStore()          // appelé DANS la fonction, pas en haut du fichier
if (session.jeton) entetes.Authorization = `Bearer ${session.jeton}`

const reponse = await fetch(url, { headers: entetes })
if (reponse.status === 401) {
  session.deconnexion()
  router.push({ name: 'connexion', query: { retour: router.currentRoute.value.fullPath } })
}
```

### La garde et le retour

```js
router.beforeEach((to) => {
  const session = useSessionStore()
  if (to.meta.connexion && !session.connecte) {
    return { name: 'connexion', query: { retour: to.fullPath } }
  }
})
```

Après la connexion, renvoie l'utilisateur où il voulait aller. **Vérifie** l'adresse : elle vient de l'URL, donc de n'importe qui.

```js
const retour = route.query.retour
const sur = typeof retour === 'string' && retour.startsWith('/') && !retour.startsWith('//')
router.push(sur ? retour : '/')
```

Voici l'ensemble, en réduit. Identifiants de l'API simulée : `awa@exemple.ci` et `secret`.

```vue demo
<script setup>
import { ref } from 'vue'

const email = ref('awa@exemple.ci')
const motDePasse = ref('')
const jeton = ref(null)
const profil = ref(null)
const erreur = ref('')

async function connexion() {
  erreur.value = ''
  const r = await fetch('/api/connexion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.value, motDePasse: motDePasse.value }),
  })
  const donnees = await r.json()
  motDePasse.value = '' // ne garde jamais un mot de passe en mémoire
  if (!r.ok) { erreur.value = donnees.message; return }
  jeton.value = donnees.jeton
}

async function chargerProfil() {
  const r = await fetch('/api/profil', { headers: { Authorization: `Bearer ${jeton.value}` } })
  if (r.status === 401) { jeton.value = null; erreur.value = 'Session expirée'; return }
  profil.value = await r.json()
}
</script>

<template>
  <form v-if="!jeton" @submit.prevent="connexion">
    <input v-model="email" type="email" autocomplete="username">
    <input v-model="motDePasse" type="password" autocomplete="current-password" placeholder="Mot de passe">
    <button>Se connecter</button>
  </form>
  <template v-else>
    <button @click="chargerProfil">Voir mon profil</button>
    <button @click="jeton = profil = null">Se déconnecter</button>
    <button @click="jeton = 'abîmé'">Abîmer le jeton</button>
    <p v-if="profil">{{ profil.nom }}, {{ profil.ville }}</p>
  </template>
  <p v-if="erreur" style="color:#b3261e">{{ erreur }}</p>
</template>
```

> [!IMPORTANT]
> Une garde de route est un **confort**, pas une sécurité. Tout le code du navigateur est lisible et modifiable. La vraie protection est sur le **serveur** : il vérifie le jeton et les droits à chaque requête.

## Les failles à connaître

### XSS : du code pirate dans ta page

Vue échappe tout ce qui passe par `{{ }}`. Le danger vient de `v-html`, et des adresses.

```vue
<p>{{ commentaire }}</p>          <!-- ✅ toujours du texte -->
<p v-html="commentaire"></p>       <!-- ❌ si le texte vient d'un utilisateur -->
<a :href="site">Mon site</a>       <!-- ⚠️ « javascript:… » est une adresse valable -->
```

- Besoin d'afficher du HTML venu d'ailleurs ? Nettoie-le avec **DOMPurify**.
- Vérifie qu'une adresse commence par `https://` ou `/`.

### Le reste, en une ligne chacun

| Risque | Réflexe |
|--------|---------|
| Vol du jeton par un script | cookie `HttpOnly`, `Secure`, `SameSite` posé par le serveur |
| CSRF (avec des cookies) | `SameSite` et un jeton CSRF |
| Clé secrète dans le code | elle reste sur le serveur, jamais dans le navigateur |
| Bibliothèque avec une faille | `npm audit`, mises à jour régulières |
| Page affichée dans un site pirate | en-tête `Content-Security-Policy: frame-ancestors 'self'` |
| Trop de détails dans les erreurs | message simple pour l'utilisateur, détails dans tes journaux |

## Les variables d'environnement

```bash
# .env                 valeurs communes
VITE_API_URL=http://localhost:8000

# .env.production      utilisées par npm run build
VITE_API_URL=https://api.monsite.ci
```

```js
const base = import.meta.env.VITE_API_URL
if (import.meta.env.DEV) console.log('Mode développement')
```

> [!WARNING]
> Seules les variables qui commencent par `VITE_` sont visibles. Et elles sont **copiées dans le code public**. N'y mets jamais de mot de passe ni de clé secrète. Mets `.env.local` dans `.gitignore`.

## Construire et publier

```bash
npm run test:run   # d'abord les tests
npm run build      # crée dist/
npm run preview    # essaie dist/ sur ta machine
```

`dist/` contient des fichiers simples : HTML, CSS, JavaScript. N'importe quel hébergement statique convient.

### Le piège du rechargement

L'utilisateur est sur `/produits/7` et recharge. Le serveur cherche un fichier `/produits/7` : il n'existe pas, donc erreur 404. Il faut lui dire de toujours renvoyer `index.html`.

```nginx
# Nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

```apache
# Apache / cPanel : public/.htaccess
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

Le dernier exemple est le fichier `vercel.json`. Sur Netlify, crée `public/_redirects` avec `/* /index.html 200`.

### Dans un sous-dossier

Le site est à `https://monsite.ci/app/` ? Dis-le à Vite, et `import.meta.env.BASE_URL` suivra dans le routeur.

```js
export default defineConfig({ base: '/app/' })
```

### Les caches

Vite met une empreinte dans le nom des fichiers : `index-B4x9k2.js`. Ces fichiers peuvent être gardés un an. Mais `index.html` ne doit **pas** être gardé, sinon les visiteurs restent sur l'ancienne version.

## Publier à chaque push

```yaml
# .github/workflows/verifier.yml
name: Vérifier
on: [push, pull_request]
jobs:
  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run test:run
      - run: npm run build
```

Un test rouge bloque la publication. C'est le meilleur investissement d'un petit projet.

## La liste de contrôle avant la mise en ligne

- [ ] Les tests passent, `npm run build` ne donne pas d'erreur.
- [ ] Recharger une page intérieure marche.
- [ ] Une adresse inconnue affiche une page 404 propre.
- [ ] Chaque écran a ses états : chargement, erreur, vide.
- [ ] Coupe le réseau dans `F12` : l'utilisateur comprend-il ?
- [ ] Tout se fait au clavier, les champs ont un `label`, les images un `alt`.
- [ ] Chaque page a un `<title>`.
- [ ] Lighthouse en mode mobile.
- [ ] Aucun secret dans le code : cherche dans `dist/`.
- [ ] `app.config.errorHandler` envoie les erreurs quelque part.

## SPA, SSR ou site statique ?

| Besoin | Choix |
|--------|-------|
| Tableau de bord, outil interne | SPA (Vue + Vite) |
| Site public, référencement important | SSR ou pages générées : **Nuxt** |
| Blog, documentation | pages générées : Nuxt ou VitePress |

C'est la suite logique : le [parcours Nuxt](#/nuxt).

## Pièges fréquents

- **Croire qu'une garde protège les données** : le serveur doit vérifier.
- **`VITE_CLE_SECRETE`** : elle est publique dès le `build`.
- **`useSessionStore()` en haut d'un fichier** : Pinia n'est pas encore prête. Appelle-le dans la fonction.
- **Garder `index.html` en cache** : les visiteurs voient l'ancien site, ou une page blanche.
- **Suivre `?retour=` sans vérifier** : un lien piégé envoie l'utilisateur sur un faux site.

## Résumé

- Store de session, jeton dans l'en-tête, garde, et déconnexion sur `401`.
- Le serveur protège. Le navigateur aide.
- `{{ }}` est sûr. `v-html` et les adresses demandent de l'attention.
- `VITE_` = public.
- `build`, puis renvoyer `index.html` pour toutes les adresses.

## Pour pratiquer

Fais l'exercice [Une session complète](#/vue/exercice/15-connexion), puis l'[examen final](#/vue/examen).

export default {
  id: '15-connexion',
  titre: 'Une session complète',
  type: 'vue',
  consigne: `Écris le store de session, l'appel protégé et la vérification de l'adresse de retour. L'API simulée accepte \`awa@exemple.ci\` / \`secret\`.

**1. Store \`useSessionStore\`**
- \`jeton\` (\`null\` au départ), \`utilisateur\` (\`null\`), \`connecte\` (computed) ;
- \`connexion(email, motDePasse)\` : \`POST /api/connexion\` en JSON. Si le statut est bon, range \`jeton\` et \`utilisateur\`. Sinon, lève une \`Error\` avec le \`message\` du serveur ;
- \`deconnexion()\` : remet tout à \`null\`.

**2. \`apiProtegee(url)\`**
- envoie \`Authorization: Bearer <jeton>\` ;
- sur un \`401\` : déconnecte et lève \`Error('Session expirée')\` ;
- sinon, retourne le JSON.

**3. \`adresseSure(retour)\`** retourne \`retour\` seulement si c'est un texte qui commence par \`/\`, mais pas par \`//\` ni \`/\\\` (un navigateur les lit comme un autre site). Sinon : \`'/'\`.

**4. Le composant** : affiche l'erreur dans \`.erreur\`, et vide le mot de passe après chaque essai, réussi ou non.`,
  depart: `<script>
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useSessionStore = defineStore('session', () => {
  const jeton = ref(null)
  const utilisateur = ref(null)
  const connecte = computed(() => false)

  async function connexion(email, motDePasse) {
    // TODO 1
  }
  function deconnexion() {
    // TODO 1
  }

  return { jeton, utilisateur, connecte, connexion, deconnexion }
})

export async function apiProtegee(url) {
  // TODO 2 : appelle useSessionStore() ici, dans la fonction
}

export function adresseSure(retour) {
  // TODO 3
  return retour
}
</script>

<script setup>
const session = useSessionStore()
const email = ref('')
const motDePasse = ref('')
const erreur = ref('')

async function envoyer() {
  // TODO 4
}
</script>

<template>
  <form v-if="!session.connecte" @submit.prevent="envoyer">
    <input v-model="email" class="email" type="email" placeholder="Email">
    <input v-model="motDePasse" class="mdp" type="password" placeholder="Mot de passe">
    <button>Se connecter</button>
    <p class="erreur">{{ erreur }}</p>
  </form>
  <p v-else class="bonjour">
    Bonjour {{ session.utilisateur?.nom }}
    <button class="sortir" @click="session.deconnexion()">Se déconnecter</button>
  </p>
</template>
`,
  solution: `<script>
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useSessionStore = defineStore('session', () => {
  const jeton = ref(null)
  const utilisateur = ref(null)
  const connecte = computed(() => jeton.value !== null)

  async function connexion(email, motDePasse) {
    const reponse = await fetch('/api/connexion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, motDePasse }),
    })
    const donnees = await reponse.json()
    if (!reponse.ok) throw new Error(donnees.message)
    jeton.value = donnees.jeton
    utilisateur.value = donnees.utilisateur
  }
  function deconnexion() {
    jeton.value = null
    utilisateur.value = null
  }

  return { jeton, utilisateur, connecte, connexion, deconnexion }
})

export async function apiProtegee(url) {
  const session = useSessionStore()
  const reponse = await fetch(url, { headers: { Authorization: 'Bearer ' + session.jeton } })
  if (reponse.status === 401) {
    session.deconnexion()
    throw new Error('Session expirée')
  }
  return reponse.json()
}

export function adresseSure(retour) {
  if (typeof retour !== 'string') return '/'
  return /^\\/(?![\\/\\\\])/.test(retour) ? retour : '/'
}
</script>

<script setup>
const session = useSessionStore()
const email = ref('')
const motDePasse = ref('')
const erreur = ref('')

async function envoyer() {
  erreur.value = ''
  try {
    await session.connexion(email.value, motDePasse.value)
  } catch (e) {
    erreur.value = e.message
  } finally {
    motDePasse.value = ''
  }
}
</script>

<template>
  <form v-if="!session.connecte" @submit.prevent="envoyer">
    <input v-model="email" class="email" type="email" placeholder="Email">
    <input v-model="motDePasse" class="mdp" type="password" placeholder="Mot de passe">
    <button>Se connecter</button>
    <p class="erreur">{{ erreur }}</p>
  </form>
  <p v-else class="bonjour">
    Bonjour {{ session.utilisateur?.nom }}
    <button class="sortir" @click="session.deconnexion()">Se déconnecter</button>
  </p>
</template>
`,
  indices: [
    'Lis le JSON avant de tester reponse.ok : le message d\'erreur est dedans.',
    'Dans apiProtegee, teste le statut 401 en premier : session.deconnexion(), puis throw.',
    "Trois conditions avec startsWith suffisent pour adresseSure : '/', pas '//', pas '/\\\\'.",
    'Dans envoyer, vide motDePasse dans finally : ça marche dans les deux cas.',
  ],
  tests: [
    {
      nom: 'Une connexion réussie',
      run: async (t) => {
        t.api(); const w = await t.mount();
        await w.get('.email').setValue('awa@exemple.ci'); await w.get('.mdp').setValue('secret'); await w.get('form').submit();
        await t.wait(() => t.expect(w.get('.bonjour').text()).toContain('Bonjour Awa Koné'));
        t.expect(t.module.useSessionStore().connecte).toBe(true);
      },
    },
    {
      nom: 'Une connexion refusée : message affiché et mot de passe vidé',
      run: async (t) => {
        t.api(); const w = await t.mount();
        await w.get('.email').setValue('awa@exemple.ci'); await w.get('.mdp').setValue('faux'); await w.get('form').submit();
        await t.wait(() => t.expect(w.get('.erreur').text()).toBe('Email ou mot de passe incorrect.'));
        await t.wait(() => t.expect(w.get('.mdp').value).toBe('')); t.expect(w.get('.email').value).toBe('awa@exemple.ci');
      },
    },
    { nom: 'La déconnexion vide tout', run: async (t) => { t.api(); const w = await t.mount(); const s = t.module.useSessionStore(); await s.connexion('awa@exemple.ci', 'secret'); await t.tick(); await w.get('.sortir').click(); t.expect([s.jeton, s.utilisateur, s.connecte]).toEqual([null, null, false]); t.expect(w.find('form').exists()).toBe(true); } },
    {
      nom: 'apiProtegee envoie le jeton',
      run: async (t) => {
        const appels = t.api(); await t.mount(); await t.module.useSessionStore().connexion('awa@exemple.ci', 'secret');
        t.expect((await t.module.apiProtegee('/api/profil')).nom).toBe('Awa Koné');
        t.expect(appels.at(-1).headers.authorization.startsWith('Bearer ')).toBe(true);
      },
    },
    {
      nom: 'Un 401 déconnecte',
      run: async (t) => {
        t.api(); await t.mount(); const s = t.module.useSessionStore(); await s.connexion('awa@exemple.ci', 'secret'); s.jeton = 'expiré'; let m = '';
        try { await t.module.apiProtegee('/api/profil'); } catch (e) { m = e.message; }
        t.expect(m).toBe('Session expirée'); t.expect(s.connecte).toBe(false);
      },
    },
    {
      nom: 'adresseSure refuse les autres sites',
      run: async (t) => {
        const f = t.module.adresseSure;
        t.expect(f('/admin?page=2')).toBe('/admin?page=2'); t.expect(f('/')).toBe('/');
        for (const x of ['https://pirate.com', '//pirate.com', '/\\pirate.com', 'javascript:alert(1)', undefined, ['/a']]) t.expect(f(x)).toBe('/');
      },
    },
  ],
};

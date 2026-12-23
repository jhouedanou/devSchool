export default {
  id: '09-routes',
  titre: 'Un site avec un accès protégé',
  type: 'vue',
  consigne: `Le composant et ses pages sont prêts. Il manque le routeur. Dans le bloc \`<script>\`, complète \`creerRoutes\` et la garde.

1. Quatre routes :
   - \`/\` nommée \`accueil\` → \`Accueil\` ;
   - \`/produits/:id\` nommée \`produit\` → \`Produit\`, avec \`props: true\` ;
   - \`/admin\` nommée \`admin\` → \`Admin\`, avec \`meta: { connexion: true }\` ;
   - tout le reste, nommé \`introuvable\` → \`Introuvable\`.
2. La garde \`router.beforeEach((to) => …)\` : si \`to.meta.connexion\` est vrai et que \`session.connecte\` est faux, redirige vers \`accueil\` avec \`query: { retour: to.fullPath }\`.
3. Dans \`Accueil\`, le lien vers le produit 7 doit utiliser le **nom** de la route : \`{ name: 'produit', params: { id: 7 } }\`.

L'historique est en mémoire car l'exercice tourne dans un cadre isolé.`,
  depart: `<script>
import { reactive } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

export const session = reactive({ connecte: false })

const Accueil = {
  setup: () => ({ session }),
  template: \`<h2>Accueil</h2>
    <p v-if="$route.query.retour" class="retour">Connecte-toi pour voir {{ $route.query.retour }}</p>
    <RouterLink class="lien-produit" to="/">Produit 7</RouterLink>\`,
}
const Produit = { props: ['id'], template: '<h2>Produit {{ id }}</h2>' }
const Admin = { template: '<h2>Administration</h2>' }
const Introuvable = { template: '<h2>Page introuvable</h2>' }

export const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', name: 'accueil', component: Accueil },
    // TODO 1 : les trois autres routes
  ],
})

// TODO 2 : la garde
</script>

<script setup>
// « session » et les pages viennent du bloc <script> ci-dessus.
</script>

<template>
  <nav>
    <RouterLink to="/">Accueil</RouterLink>
    <RouterLink class="lien-admin" to="/admin">Admin</RouterLink>
  </nav>
  <label><input v-model="session.connecte" type="checkbox"> Connecté</label>
  <RouterView />
</template>
`,
  solution: `<script>
import { reactive } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

export const session = reactive({ connecte: false })

const Accueil = {
  setup: () => ({ session }),
  template: \`<h2>Accueil</h2>
    <p v-if="$route.query.retour" class="retour">Connecte-toi pour voir {{ $route.query.retour }}</p>
    <RouterLink class="lien-produit" :to="{ name: 'produit', params: { id: 7 } }">Produit 7</RouterLink>\`,
}
const Produit = { props: ['id'], template: '<h2>Produit {{ id }}</h2>' }
const Admin = { template: '<h2>Administration</h2>' }
const Introuvable = { template: '<h2>Page introuvable</h2>' }

export const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', name: 'accueil', component: Accueil },
    { path: '/produits/:id', name: 'produit', component: Produit, props: true },
    { path: '/admin', name: 'admin', component: Admin, meta: { connexion: true } },
    { path: '/:pathMatch(.*)*', name: 'introuvable', component: Introuvable },
  ],
})

router.beforeEach((to) => {
  if (to.meta.connexion && !session.connecte) {
    return { name: 'accueil', query: { retour: to.fullPath } }
  }
})
</script>

<script setup>
// « session » et les pages viennent du bloc <script> ci-dessus.
</script>

<template>
  <nav>
    <RouterLink to="/">Accueil</RouterLink>
    <RouterLink class="lien-admin" to="/admin">Admin</RouterLink>
  </nav>
  <label><input v-model="session.connecte" type="checkbox"> Connecté</label>
  <RouterView />
</template>
`,
  indices: [
    "La route « tout le reste » s'écrit path: '/:pathMatch(.*)*', et se place en dernier.",
    'La garde retourne une route pour rediriger, et rien pour laisser passer.',
    'N\'oublie pas les deux-points devant to quand tu donnes un objet : :to="{ name: … }".',
  ],
  tests: [
    { nom: "L'accueil s'affiche au départ", run: async (t) => { const w = await t.mount(); await t.wait(() => t.expect(w.get('h2').text()).toBe('Accueil')); t.expect(t.module.router.hasRoute('admin')).toBe(true); } },
    {
      nom: 'Le lien mène au produit 7, par le nom de la route',
      run: async (t) => {
        const w = await t.mount(); await t.wait(() => t.expect(w.find('.lien-produit').exists()).toBe(true));
        await w.get('.lien-produit').click();
        await t.wait(() => t.expect(w.get('h2').text()).toBe('Produit 7'));
        t.expect(t.module.router.currentRoute.value.name).toBe('produit');
      },
    },
    {
      nom: 'Sans connexion, /admin renvoie à l\'accueil avec ?retour=/admin',
      run: async (t) => {
        const w = await t.mount(); await w.get('.lien-admin').click();
        await t.wait(() => t.expect(w.get('.retour').text()).toBe('Connecte-toi pour voir /admin'));
        t.expect(t.module.router.currentRoute.value.name).toBe('accueil');
      },
    },
    {
      nom: 'Avec connexion, /admin s\'affiche',
      run: async (t) => {
        const w = await t.mount(); await w.get('input').click(); await w.get('.lien-admin').click();
        await t.wait(() => t.expect(w.get('h2').text()).toBe('Administration'));
      },
    },
    { nom: 'Une adresse inconnue affiche « Page introuvable »', run: async (t) => { const w = await t.mount(); await t.module.router.push('/a/b/c'); await t.wait(() => t.expect(w.get('h2').text()).toBe('Page introuvable')); } },
  ],
};

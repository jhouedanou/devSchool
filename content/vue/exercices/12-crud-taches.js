export default {
  id: '12-crud-taches',
  titre: 'Un CRUD de tâches',
  type: 'vue',
  consigne: `La fonction \`api(url, method, corps)\` est donnée. Elle lève une erreur si le serveur refuse. Complète le composant.

1. Au montage, charge \`/api/taches\`.
2. **Ajouter** : \`POST /api/taches\` avec \`{ titre, faite: false }\`. Ajoute la tâche **renvoyée par le serveur**, puis vide le champ. Un titre vide n'envoie rien. Pendant l'envoi, le bouton est désactivé (\`envoi\`).
3. **Cocher**, version optimiste : \`PATCH /api/taches/:id\` avec \`{ faite }\`. La case change tout de suite. En cas d'échec, elle revient et \`.message\` affiche \`Modification impossible\`.
4. **Supprimer**, version optimiste : \`DELETE /api/taches/:id\`. En cas d'échec, la ligne revient à sa place et \`.message\` affiche \`Suppression impossible\`.
5. \`.reste\` affiche le nombre de tâches non faites.`,
  depart: `<script setup>
import { computed, onMounted, ref } from 'vue'

const taches = ref([])
const titre = ref('')
const envoi = ref(false)
const message = ref('')

const reste = computed(() => 0) // TODO 5

async function api(url, method = 'GET', corps) {
  const reponse = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: corps && JSON.stringify(corps),
  })
  if (!reponse.ok) throw new Error('Erreur ' + reponse.status)
  return reponse.status === 204 ? null : reponse.json()
}

onMounted(async () => {
  // TODO 1
})

async function ajouter() {
  // TODO 2
}

async function basculer(tache) {
  // TODO 3
}

async function supprimer(id) {
  // TODO 4
}
</script>

<template>
  <form @submit.prevent="ajouter">
    <input v-model="titre" class="titre" placeholder="Nouvelle tâche">
    <button :disabled="envoi">Ajouter</button>
  </form>
  <p>Reste : <span class="reste">{{ reste }}</span></p>
  <ul>
    <li v-for="t in taches" :key="t.id">
      <input type="checkbox" :checked="t.faite" @change="basculer(t)">
      <span>{{ t.titre }}</span>
      <button class="supprimer" @click="supprimer(t.id)">✕</button>
    </li>
  </ul>
  <p class="message">{{ message }}</p>
</template>
`,
  solution: `<script setup>
import { computed, onMounted, ref } from 'vue'

const taches = ref([])
const titre = ref('')
const envoi = ref(false)
const message = ref('')

const reste = computed(() => taches.value.filter((t) => !t.faite).length)

async function api(url, method = 'GET', corps) {
  const reponse = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: corps && JSON.stringify(corps),
  })
  if (!reponse.ok) throw new Error('Erreur ' + reponse.status)
  return reponse.status === 204 ? null : reponse.json()
}

onMounted(async () => {
  taches.value = await api('/api/taches')
})

async function ajouter() {
  if (titre.value.trim() === '') return
  envoi.value = true
  message.value = ''
  try {
    const creee = await api('/api/taches', 'POST', { titre: titre.value, faite: false })
    taches.value.push(creee)
    titre.value = ''
  } catch {
    message.value = 'Ajout impossible'
  } finally {
    envoi.value = false
  }
}

async function basculer(tache) {
  message.value = ''
  tache.faite = !tache.faite
  try {
    await api('/api/taches/' + tache.id, 'PATCH', { faite: tache.faite })
  } catch {
    tache.faite = !tache.faite
    message.value = 'Modification impossible'
  }
}

async function supprimer(id) {
  message.value = ''
  const avant = taches.value
  taches.value = taches.value.filter((t) => t.id !== id)
  try {
    await api('/api/taches/' + id, 'DELETE')
  } catch {
    taches.value = avant
    message.value = 'Suppression impossible'
  }
}
</script>

<template>
  <form @submit.prevent="ajouter">
    <input v-model="titre" class="titre" placeholder="Nouvelle tâche">
    <button :disabled="envoi">Ajouter</button>
  </form>
  <p>Reste : <span class="reste">{{ reste }}</span></p>
  <ul>
    <li v-for="t in taches" :key="t.id">
      <input type="checkbox" :checked="t.faite" @change="basculer(t)">
      <span>{{ t.titre }}</span>
      <button class="supprimer" @click="supprimer(t.id)">✕</button>
    </li>
  </ul>
  <p class="message">{{ message }}</p>
</template>
`,
  indices: [
    "onMounted(async () => { taches.value = await api('/api/taches') })",
    'envoi.value = true avant le try, false dans finally.',
    'Optimiste : change d\'abord tache.faite, puis await. Dans le catch, remets l\'ancienne valeur.',
    'Pour la suppression, garde const avant = taches.value, et crée une NOUVELLE liste avec filter.',
  ],
  tests: [
    { nom: 'Charge les tâches et compte ce qui reste', run: async (t) => { t.api(); const w = await t.mount(); await t.wait(() => t.expect(w.findAll('li')).toHaveLength(3)); t.expect(w.get('.reste').text()).toBe('2'); } },
    {
      nom: 'Ajoute une tâche et vide le champ',
      run: async (t) => {
        const appels = t.api(); const w = await t.mount();
        await t.wait(() => t.expect(w.findAll('li')).toHaveLength(3));
        await w.get('.titre').setValue('Réviser'); await w.get('form').submit();
        await t.wait(() => t.expect(w.findAll('li')).toHaveLength(4));
        t.expect(appels.find((a) => a.method === 'POST').json).toEqual({ titre: 'Réviser', faite: false });
        await t.wait(() => t.expect(w.get('.titre').value).toBe(''));
        t.expect(w.get('.reste').text()).toBe('3');
      },
    },
    {
      nom: 'Titre vide : rien ne part. Pendant l\'envoi : bouton désactivé',
      run: async (t) => {
        const appels = t.api({ latence: 80 }); const w = await t.mount();
        await t.wait(() => t.expect(w.findAll('li')).toHaveLength(3));
        await w.get('form').submit();
        t.expect(appels).toHaveLength(1);
        await w.get('.titre').setValue('X'); await w.get('form').submit();
        t.expect(w.get('form button').disabled).toBe(true);
        await t.wait(() => t.expect(w.get('form button').disabled).toBe(false));
      },
    },
    {
      nom: 'Cocher change tout de suite et prévient le serveur',
      aide: 'Change tache.faite AVANT le await.',
      run: async (t) => {
        const appels = t.api({ latence: 80 }); const w = await t.mount();
        await t.wait(() => t.expect(w.findAll('li')).toHaveLength(3));
        await w.findAll('li input')[1].click();
        t.expect(w.get('.reste').text()).toBe('1');
        const patch = appels.find((a) => a.method === 'PATCH');
        t.expect(patch.url).toContain('/api/taches/2'); t.expect(patch.json).toEqual({ faite: true });
      },
    },
    {
      nom: 'Cocher revient en arrière si le serveur refuse',
      run: async (t) => {
        t.mockFetch((url, init) => (init.method === 'PATCH' ? t.reponse({}, 500) : [{ id: 1, titre: 'A', faite: false }]));
        const w = await t.mount(); await t.wait(() => t.expect(w.findAll('li')).toHaveLength(1));
        await w.get('li input').click();
        await t.wait(() => t.expect(w.get('.message').text()).toBe('Modification impossible'));
        t.expect(w.get('.reste').text()).toBe('1'); t.expect(w.get('li input').checked).toBe(false);
      },
    },
    {
      nom: 'Supprimer enlève la ligne, et la remet si ça échoue',
      run: async (t) => {
        let panne = false;
        t.mockFetch((url, init) => {
          if (init.method !== 'DELETE') return [{ id: 1, titre: 'A', faite: false }, { id: 2, titre: 'B', faite: false }, { id: 3, titre: 'C', faite: false }];
          return panne ? t.reponse({}, 500) : new Response(null, { status: 204 });
        });
        const w = await t.mount(); await t.wait(() => t.expect(w.findAll('li')).toHaveLength(3));
        await w.findAll('.supprimer')[2].click();
        t.expect(w.findAll('li span').map((x) => x.text())).toEqual(['A', 'B']);
        panne = true;
        await w.findAll('.supprimer')[0].click();
        await t.wait(() => t.expect(w.get('.message').text()).toBe('Suppression impossible'));
        t.expect(w.findAll('li span').map((x) => x.text())).toEqual(['A', 'B']);
      },
    },
  ],
};

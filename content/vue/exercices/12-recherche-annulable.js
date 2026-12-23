export default {
  id: '12-recherche-annulable',
  titre: 'Une recherche sans course',
  type: 'vue',
  consigne: `Le code de départ marche… mais il envoie une requête à chaque lettre, et une vieille réponse peut remplacer la bonne.

1. Attends **200 ms** sans frappe avant d'envoyer la requête (debounce).
2. Quand la recherche change, **annule** la requête précédente avec un \`AbortController\`. Passe \`signal\` à \`fetch\`.
3. Affiche \`Chargement…\` dans \`.etat\` pendant la requête.
4. En cas de statut d'erreur, affiche \`Recherche impossible\` dans \`.etat\`. Une requête annulée n'affiche **rien**.
5. Un texte vide ne lance pas de requête et vide la liste.

Utilise \`onWatcherCleanup\` pour nettoyer le minuteur et la requête.`,
  depart: `<script setup>
import { ref, watch } from 'vue'

const recherche = ref('')
const produits = ref([])
const etat = ref('')

watch(recherche, async (q) => {
  const reponse = await fetch('/api/produits?q=' + encodeURIComponent(q))
  produits.value = await reponse.json()
})
</script>

<template>
  <input v-model="recherche" placeholder="Rechercher">
  <p class="etat">{{ etat }}</p>
  <ul>
    <li v-for="p in produits" :key="p.id">{{ p.nom }}</li>
  </ul>
</template>
`,
  solution: `<script setup>
import { onWatcherCleanup, ref, watch } from 'vue'

const recherche = ref('')
const produits = ref([])
const etat = ref('')

watch(recherche, (q) => {
  etat.value = ''
  if (q.trim() === '') {
    produits.value = []
    return
  }

  const controleur = new AbortController()
  const { signal } = controleur

  const minuteur = setTimeout(async () => {
    etat.value = 'Chargement…'
    try {
      const reponse = await fetch('/api/produits?q=' + encodeURIComponent(q), { signal })
      if (!reponse.ok) throw new Error('Erreur ' + reponse.status)
      const resultat = await reponse.json()
      if (signal.aborted) return
      produits.value = resultat
      etat.value = ''
    } catch {
      if (!signal.aborted) etat.value = 'Recherche impossible'
    }
  }, 200)

  onWatcherCleanup(() => {
    clearTimeout(minuteur)
    controleur.abort()
  })
})
</script>

<template>
  <input v-model="recherche" placeholder="Rechercher">
  <p class="etat">{{ etat }}</p>
  <ul>
    <li v-for="p in produits" :key="p.id">{{ p.nom }}</li>
  </ul>
</template>
`,
  indices: [
    'Mets le fetch dans un setTimeout de 200 ms, et garde son numéro dans minuteur.',
    'onWatcherCleanup(() => { clearTimeout(minuteur); controleur.abort() }) : à appeler directement dans le watcher, pas dans le setTimeout.',
    'Dans le catch, vérifie signal.aborted avant d\'afficher une erreur.',
    'Le cas vide se traite en premier, avec return. Le nettoyage de la recherche précédente se fait quand même.',
  ],
  tests: [
    {
      nom: 'Une seule requête quand on tape vite',
      aide: 'Attends 200 ms sans frappe avant fetch.',
      run: async (t) => {
        const appels = t.api();
        const w = await t.mount();
        for (const mot of ['j', 'ju', 'jus']) await w.get('input').setValue(mot);
        await t.wait(() => t.expect(w.findAll('li')).toHaveLength(2));
        t.expect(appels).toHaveLength(1);
      },
    },
    {
      nom: 'Affiche « Chargement… », puis plus rien',
      run: async (t) => {
        t.mockFetch(() => new Promise((ok) => setTimeout(() => ok([{ id: 1, nom: 'Riz' }]), 150)));
        const w = await t.mount();
        await w.get('input').setValue('riz');
        await t.wait(() => t.expect(w.get('.etat').text()).toBe('Chargement…'));
        await t.wait(() => t.expect(w.get('.etat').text()).toBe(''));
        t.expect(w.get('li').text()).toBe('Riz');
      },
    },
    {
      nom: 'La requête précédente est annulée, et sa réponse ignorée',
      aide: 'Passe { signal } à fetch et appelle controleur.abort() dans onWatcherCleanup.',
      run: async (t) => {
        const signaux = [];
        t.mockFetch((url, init) => {
          signaux.push(init.signal);
          const lent = url.includes('q=lent');
          return new Promise((ok) => setTimeout(() => ok([{ id: 1, nom: lent ? 'VIEUX' : 'NEUF' }]), lent ? 500 : 20));
        });
        const w = await t.mount();
        await w.get('input').setValue('lent');
        await t.wait(() => t.expect(signaux).toHaveLength(1));
        await w.get('input').setValue('vite');
        await t.wait(() => t.expect(w.get('li').text()).toBe('NEUF'));
        t.expect(signaux[0].aborted).toBe(true);
        await t.pause(500);
        t.expect(w.get('li').text()).toBe('NEUF');
        t.expect(w.get('.etat').text()).toBe('');
      },
    },
    {
      nom: "Affiche « Recherche impossible » pour une erreur 500",
      run: async (t) => {
        t.mockFetch(() => t.reponse({}, 500));
        const w = await t.mount();
        await w.get('input').setValue('riz');
        await t.wait(() => t.expect(w.get('.etat').text()).toBe('Recherche impossible'));
      },
    },
    {
      nom: 'Un texte vide vide la liste, sans requête',
      run: async (t) => {
        const appels = t.api();
        const w = await t.mount();
        await w.get('input').setValue('jus');
        await t.wait(() => t.expect(w.findAll('li')).toHaveLength(2));
        await w.get('input').setValue('');
        t.expect(w.findAll('li')).toHaveLength(0);
        await t.pause(300);
        t.expect(appels).toHaveLength(1);
      },
    },
  ],
};

export default {
  id: '13-zone-protegee',
  titre: 'Une zone protégée des erreurs',
  type: 'vue',
  consigne: `Écris un composant qui protège son contenu. Le parent l'utilisera ainsi :

\`\`\`vue
<ZoneProtegee @erreur="envoyerRapport">
  <WidgetFragile />
</ZoneProtegee>
\`\`\`

1. Avec \`onErrorCaptured\`, garde l'erreur dans une ref et **arrête** sa propagation.
2. Émets l'événement \`erreur\` avec l'objet erreur.
3. Sans erreur : affiche \`<slot />\`.
4. Avec une erreur : affiche \`.secours\`, avec le message de l'erreur et un bouton \`.reessayer\`. Le parent peut remplacer ce bloc avec le slot nommé \`secours\`, qui reçoit \`erreur\` et \`reessayer\`.
5. \`reessayer\` efface l'erreur : le contenu est recréé.`,
  depart: `<script setup>
import { onErrorCaptured, ref } from 'vue'

const erreur = ref(null)

// TODO : defineEmits, onErrorCaptured, reessayer
</script>

<template>
  <slot />
</template>
`,
  solution: `<script setup>
import { onErrorCaptured, ref } from 'vue'

const emit = defineEmits(['erreur'])
const erreur = ref(null)

onErrorCaptured((e) => {
  erreur.value = e
  emit('erreur', e)
  return false
})

function reessayer() {
  erreur.value = null
}
</script>

<template>
  <slot v-if="erreur" name="secours" :erreur="erreur" :reessayer="reessayer">
    <div class="secours" role="alert">
      <p>{{ erreur.message }}</p>
      <button class="reessayer" @click="reessayer">Réessayer</button>
    </div>
  </slot>
  <slot v-else />
</template>
`,
  indices: [
    'onErrorCaptured((e) => { erreur.value = e; emit(\'erreur\', e); return false })',
    '<slot v-if="erreur" name="secours" :erreur="erreur" :reessayer="reessayer"> … contenu par défaut … </slot>',
    'reessayer remet simplement erreur.value à null.',
  ],
  tests: [
    { nom: 'Sans erreur, affiche le contenu', run: async (t) => { const w = await t.mount({}, { slots: { default: 'Tout va bien' } }); t.expect(w.text()).toBe('Tout va bien'); } },
    {
      nom: 'Une erreur de rendu affiche le secours, avec le message',
      aide: "N'oublie pas return false.",
      run: async (t) => {
        const V = t.window.Vue; const Casse = { render() { throw new Error('widget cassé'); } };
        const w = await t.mount({}, { slots: { default: () => V.h(Casse) } });
        t.expect(w.get('.secours').text()).toContain('widget cassé');
      },
    },
    {
      nom: 'Une erreur dans un clic est capturée et émise',
      run: async (t) => {
        const V = t.window.Vue; const onErreur = t.fn();
        const Bouton = { render: () => V.h('button', { class: 'bombe', onClick: () => { throw new Error('boum'); } }, 'x') };
        const w = await t.mount({ onErreur }, { slots: { default: () => V.h(Bouton) } });
        await w.get('.bombe').click();
        t.expect(w.get('.secours').text()).toContain('boum');
        t.expect(onErreur.mock.calls[0][0].message).toBe('boum');
      },
    },
    {
      nom: '« Réessayer » recrée le contenu',
      run: async (t) => {
        const V = t.window.Vue; let essais = 0;
        const Capricieux = { render: () => null, setup() { essais++; if (essais === 1) throw new Error('raté'); return () => V.h('p', { class: 'ok' }, 'réparé'); } };
        const w = await t.mount({}, { slots: { default: () => V.h(Capricieux) } });
        await w.get('.reessayer').click();
        t.expect(w.get('.ok').text()).toBe('réparé'); t.expect(w.find('.secours').exists()).toBe(false);
      },
    },
    {
      nom: 'Le slot « secours » reçoit erreur et reessayer',
      run: async (t) => {
        const V = t.window.Vue; const Casse = { render() { throw new Error('panne'); } };
        const w = await t.mount({}, { slots: { default: () => V.h(Casse), secours: (p) => V.h('em', `${p.erreur.message}/${typeof p.reessayer}`) } });
        t.expect(w.get('em').text()).toBe('panne/function'); t.expect(w.find('.secours').exists()).toBe(false);
      },
    },
  ],
};

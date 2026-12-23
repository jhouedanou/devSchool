export default {
  id: '13-modale',
  titre: 'Une modale accessible',
  type: 'vue',
  consigne: `Écris une fenêtre modale réutilisable. Dans l'exercice, l'ouverture passe par \`defineModel\` : le parent écrira \`<Modale v-model="ouverte" titre="Supprimer ?">…</Modale>\`.

1. Déclare la prop \`titre\` (texte) et le modèle \`ouverte\` avec \`defineModel({ type: Boolean })\`.
2. Rends la modale dans \`body\` avec \`Teleport\`, seulement si \`ouverte\` est vrai.
3. L'élément \`.modale\` a \`role="dialog"\`, \`aria-modal="true"\` et \`tabindex="-1"\`. Il affiche le titre dans \`.titre\` et le contenu du parent avec \`<slot />\`.
4. La modale se ferme avec le bouton \`.fermer\`, un clic sur le \`.fond\` (mais **pas** sur la modale), et la touche **Échap**.
5. À l'ouverture, le focus va sur \`.modale\`. Utilise \`watch(ouverte, …, { flush: 'post', immediate: true })\` et \`useTemplateRef\`.`,
  depart: `<script setup>
import { useTemplateRef, watch } from 'vue'

// TODO 1 : defineProps et defineModel

const boite = useTemplateRef('boite')

// TODO 5 : donne le focus à boite.value quand la modale s'ouvre
</script>

<template>
  <!-- TODO 2, 3 et 4 -->
  <div class="fond">
    <div ref="boite" class="modale">
      <h2 class="titre"></h2>
      <slot />
      <button class="fermer">Fermer</button>
    </div>
  </div>
</template>

<style scoped>
.fond { position: fixed; inset: 0; background: rgb(0 0 0 / .5); display: grid; place-items: center; }
.modale { background: #fff; padding: 20px; border-radius: 10px; }
</style>
`,
  solution: `<script setup>
import { useTemplateRef, watch } from 'vue'

defineProps({ titre: String })
const ouverte = defineModel({ type: Boolean })

const boite = useTemplateRef('boite')

function fermer() {
  ouverte.value = false
}

watch(
  ouverte,
  (estOuverte) => {
    if (estOuverte) boite.value?.focus()
  },
  { flush: 'post', immediate: true },
)
</script>

<template>
  <Teleport to="body">
    <div v-if="ouverte" class="fond" @click.self="fermer" @keydown.esc="fermer">
      <div ref="boite" class="modale" role="dialog" aria-modal="true" tabindex="-1" :aria-label="titre">
        <h2 class="titre">{{ titre }}</h2>
        <slot />
        <button class="fermer" @click="fermer">Fermer</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.fond { position: fixed; inset: 0; background: rgb(0 0 0 / .5); display: grid; place-items: center; }
.modale { background: #fff; padding: 20px; border-radius: 10px; }
</style>
`,
  indices: [
    'const ouverte = defineModel({ type: Boolean }). Fermer : ouverte.value = false.',
    '@click.self sur .fond réagit seulement si on clique sur le fond lui-même.',
    '@keydown.esc sur .fond suffit : l\'événement remonte depuis la modale, qui a le focus.',
    "Avec flush: 'post', le watcher attend que le DOM soit à jour : boite.value existe.",
  ],
  tests: [
    {
      nom: 'Fermée : rien dans la page',
      run: async (t) => { await t.mount({ modelValue: false, titre: 'X' }); t.expect(t.document.querySelector('.modale')).toBeNull(); },
    },
    {
      nom: 'Ouverte : rendue directement dans body, avec titre et contenu',
      aide: '<Teleport to="body"> autour de .fond.',
      run: async (t) => {
        await t.mount({ modelValue: true, titre: 'Supprimer ?' }, { slots: { default: 'Action définitive' } });
        const fond = t.document.querySelector('body > .fond');
        t.expect(!!fond).toBe(true);
        t.expect(fond.querySelector('.titre').textContent).toBe('Supprimer ?');
        t.expect(fond.textContent).toContain('Action définitive');
        const m = fond.querySelector('.modale');
        t.expect([m.getAttribute('role'), m.getAttribute('aria-modal'), m.getAttribute('tabindex')]).toEqual(['dialog', 'true', '-1']);
      },
    },
    {
      nom: 'Le bouton Fermer émet update:modelValue avec false',
      run: async (t) => { const f = t.fn(); await t.mount({ modelValue: true, titre: 'X', 'onUpdate:modelValue': f }); t.document.querySelector('.fermer').click(); await t.tick(); t.expect(f).toHaveBeenCalledWith(false); },
    },
    {
      nom: 'Un clic sur le fond ferme, un clic dans la modale ne ferme pas',
      aide: 'Utilise le modificateur .self',
      run: async (t) => {
        const f = t.fn(); await t.mount({ modelValue: true, titre: 'X', 'onUpdate:modelValue': f });
        t.document.querySelector('.titre').click(); await t.tick();
        t.expect(f).not.toHaveBeenCalled();
        t.document.querySelector('.fond').click(); await t.tick();
        t.expect(f).toHaveBeenCalledWith(false);
      },
    },
    {
      nom: 'La touche Échap ferme',
      run: async (t) => {
        const f = t.fn(); await t.mount({ modelValue: true, titre: 'X', 'onUpdate:modelValue': f });
        t.document.querySelector('.modale').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await t.tick();
        t.expect(f).toHaveBeenCalledWith(false);
      },
    },
    {
      nom: 'Le focus va sur la modale à l\'ouverture',
      run: async (t) => {
        const w = await t.mount({ modelValue: false, titre: 'X' });
        await w.setProps({ modelValue: true }); await t.tick();
        t.expect(!!t.document.querySelector('.modale')).toBe(true);
        t.expect(t.document.activeElement === t.document.querySelector('.modale')).toBe(true);
      },
    },
  ],
};

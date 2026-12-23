export default {
  id: '19-debounce',
  titre: 'Debounce et throttle',
  type: 'js',
  consigne: `Écris les deux fonctions les plus utiles pour limiter les appels.

**1.** \`debounce(fn, delai)\` retourne une fonction. \`fn\` est appelée \`delai\` ms **après le dernier** appel, avec les **derniers** arguments. La fonction rendue a aussi une méthode \`annuler()\`, qui empêche l'appel en attente.

**2.** \`throttle(fn, delai)\` retourne une fonction. Le premier appel passe **tout de suite**. Ensuite, au plus un appel par \`delai\` ms. Les appels en trop sont ignorés.`,
  depart: `export function debounce(fn, delai) {
  function retardee(...args) {
    fn(...args)
  }
  retardee.annuler = () => {}
  return retardee
}

export function throttle(fn, delai) {
  return (...args) => fn(...args)
}
`,
  solution: `export function debounce(fn, delai) {
  let minuteur
  function retardee(...args) {
    clearTimeout(minuteur)
    minuteur = setTimeout(() => fn(...args), delai)
  }
  retardee.annuler = () => clearTimeout(minuteur)
  return retardee
}

export function throttle(fn, delai) {
  let dernier = -Infinity
  return (...args) => {
    const maintenant = performance.now()
    if (maintenant - dernier < delai) return
    dernier = maintenant
    fn(...args)
  }
}
`,
  indices: [
    'Le minuteur vit dans la closure : let minuteur, avant la fonction retardee.',
    'À chaque appel : clearTimeout(minuteur), puis minuteur = setTimeout(…).',
    'Pour throttle, retiens l\'heure du dernier appel accepté. Commence à -Infinity : le premier passe toujours.',
  ],
  tests: [
    { nom: "debounce n'appelle pas tout de suite", run: async (t) => { const f = t.fn(); t.module.debounce(f, 50)('a'); t.expect(f).not.toHaveBeenCalled(); await t.pause(90); t.expect(f).toHaveBeenCalledTimes(1); } },
    { nom: 'debounce garde seulement le dernier appel', run: async (t) => { const f = t.fn(); const d = t.module.debounce(f, 50); d('r'); d('ri'); d('riz'); await t.pause(100); t.expect(f.mock.calls).toEqual([['riz']]); } },
    { nom: 'debounce repart à zéro à chaque appel', run: async (t) => { const f = t.fn(); const d = t.module.debounce(f, 100); d(1); await t.pause(60); d(2); await t.pause(60); t.expect(f).not.toHaveBeenCalled(); await t.pause(90); t.expect(f).toHaveBeenCalledTimes(1); } },
    { nom: 'annuler() empêche l\'appel', run: async (t) => { const f = t.fn(); const d = t.module.debounce(f, 40); d(1); d.annuler(); await t.pause(80); t.expect(f).not.toHaveBeenCalled(); } },
    { nom: 'throttle passe tout de suite, puis bloque', run: async (t) => { const f = t.fn(); const th = t.module.throttle(f, 100); th(1); th(2); th(3); t.expect(f.mock.calls).toEqual([[1]]); } },
    { nom: 'throttle accepte de nouveau après le délai', run: async (t) => { const f = t.fn(); const th = t.module.throttle(f, 50); th(1); await t.pause(80); th(2); t.expect(f.mock.calls).toEqual([[1], [2]]); } },
  ],
};

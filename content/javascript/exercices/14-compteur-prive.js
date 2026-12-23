export default {
  id: '14-compteur-prive',
  titre: 'État privé et fonctions préparées',
  type: 'js',
  consigne: `1. \`creerCompteur(depart, pas)\` retourne un objet avec trois méthodes :
   - \`augmenter()\` ajoute \`pas\` et retourne la nouvelle valeur ;
   - \`valeur()\` retourne la valeur ;
   - \`remettre()\` revient à \`depart\`.

   Par défaut, \`depart\` vaut 0 et \`pas\` vaut 1. La valeur doit rester **privée** : elle n'apparaît pas dans l'objet.

2. \`uneSeuleFois(fn)\` retourne une fonction. Au premier appel, elle appelle \`fn\` avec les arguments reçus. Ensuite, elle redonne le même résultat **sans** rappeler \`fn\`.

3. \`creerHistorique()\` retourne \`{ ajouter(x), annuler(), actuel() }\`. \`annuler\` revient à la valeur d'avant. \`actuel()\` donne \`undefined\` si l'historique est vide.`,
  depart: `export function creerCompteur(depart, pas) {
  return {
    augmenter() {},
    valeur() {},
    remettre() {},
  }
}

export function uneSeuleFois(fn) {
  return fn
}

export function creerHistorique() {
  return {
    ajouter(x) {},
    annuler() {},
    actuel() {},
  }
}
`,
  solution: `export function creerCompteur(depart = 0, pas = 1) {
  let compte = depart
  return {
    augmenter() {
      compte += pas
      return compte
    },
    valeur() {
      return compte
    },
    remettre() {
      compte = depart
    },
  }
}

export function uneSeuleFois(fn) {
  let deja = false
  let resultat
  return (...args) => {
    if (!deja) {
      deja = true
      resultat = fn(...args)
    }
    return resultat
  }
}

export function creerHistorique() {
  const etapes = []
  return {
    ajouter(x) {
      etapes.push(x)
    },
    annuler() {
      etapes.pop()
    },
    actuel() {
      return etapes.at(-1)
    },
  }
}
`,
  indices: [
    'Déclare let compte = depart AVANT le return. Les méthodes y ont accès, pas le monde extérieur.',
    'Pour uneSeuleFois, garde deux variables dans la closure : deja et resultat.',
    'Un historique est un tableau privé : push, pop, at(-1).',
  ],
  tests: [
    { nom: 'Le compteur commence à 0 et avance de 1', run: async (t) => { const c = t.module.creerCompteur(); t.expect(c.valeur()).toBe(0); t.expect(c.augmenter()).toBe(1); t.expect(c.augmenter()).toBe(2); } },
    { nom: 'Départ, pas et remise à zéro', run: async (t) => { const c = t.module.creerCompteur(10, 5); t.expect(c.augmenter()).toBe(15); c.remettre(); t.expect(c.valeur()).toBe(10); } },
    {
      nom: 'La valeur est privée et chaque compteur est indépendant',
      aide: 'Garde le nombre dans une variable let, pas dans une propriété de l\'objet.',
      run: async (t) => {
        const a = t.module.creerCompteur(3); const b = t.module.creerCompteur(3);
        a.augmenter();
        t.expect(b.valeur()).toBe(3);
        t.expect(Object.values(a).filter((v) => typeof v !== 'function')).toHaveLength(0);
      },
    },
    {
      nom: 'uneSeuleFois appelle la fonction une seule fois',
      run: async (t) => {
        const fn = t.fn((a, b) => a + b);
        const f = t.module.uneSeuleFois(fn);
        t.expect(f(2, 3)).toBe(5); t.expect(f(10, 10)).toBe(5);
        t.expect(fn).toHaveBeenCalledTimes(1);
      },
    },
    { nom: 'uneSeuleFois marche si le résultat est undefined', aide: 'Ne teste pas « resultat === undefined » : utilise une variable deja.', run: async (t) => { const fn = t.fn(); const f = t.module.uneSeuleFois(fn); f(); f(); t.expect(fn).toHaveBeenCalledTimes(1); } },
    { nom: 'creerHistorique', run: async (t) => { const h = t.module.creerHistorique(); t.expect(h.actuel()).toBeUndefined(); h.ajouter('a'); h.ajouter('b'); t.expect(h.actuel()).toBe('b'); h.annuler(); t.expect(h.actuel()).toBe('a'); } },
  ],
};

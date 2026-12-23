export default {
  id: '13-preferences',
  titre: 'Sauvegarder des préférences',
  type: 'js',
  consigne: `Les fonctions reçoivent \`stockage\` en premier paramètre. Dans une vraie page, tu donnes \`localStorage\`. Dans les tests, on donne un faux stockage : c'est ce qui rend ce code facile à tester.

1. \`ecrire(stockage, cle, valeur)\` : range la valeur en JSON. Retourne \`true\`. Si \`setItem\` lève une erreur (stockage plein), retourne \`false\`.
2. \`lire(stockage, cle, defaut)\` : retourne la valeur, ou \`defaut\` si elle est absente ou si le JSON est abîmé.
3. \`lireAge(texte)\` : convertit en nombre. Lève \`new Error('Âge invalide')\` si ce n'est pas un nombre, ou s'il est négatif.`,
  depart: `export function ecrire(stockage, cle, valeur) {
  stockage.setItem(cle, valeur)
}

export function lire(stockage, cle, defaut) {
  return stockage.getItem(cle)
}

export function lireAge(texte) {
  return Number(texte)
}
`,
  solution: `export function ecrire(stockage, cle, valeur) {
  try {
    stockage.setItem(cle, JSON.stringify(valeur))
    return true
  } catch {
    return false
  }
}

export function lire(stockage, cle, defaut) {
  try {
    return JSON.parse(stockage.getItem(cle)) ?? defaut
  } catch {
    return defaut
  }
}

export function lireAge(texte) {
  const age = Number(texte)
  if (Number.isNaN(age) || age < 0) throw new Error('Âge invalide')
  return age
}
`,
  indices: [
    'Dans ecrire : try { setItem(…, JSON.stringify(valeur)); return true } catch { return false }',
    'JSON.parse(null) donne null. Avec ?? defaut, tu couvres le cas « absent ».',
    'Number.isNaN(age) détecte un texte qui n\'est pas un nombre.',
  ],
  tests: [
    {
      nom: 'ecrire puis lire un objet',
      run: async (t) => {
        const m = new Map(); const s = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
        t.expect(t.module.ecrire(s, 'prefs', { theme: 'sombre' })).toBe(true);
        t.expect(t.module.lire(s, 'prefs', null)).toEqual({ theme: 'sombre' });
      },
    },
    {
      nom: 'Un booléen reste un booléen',
      run: async (t) => {
        const m = new Map(); const s = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
        t.module.ecrire(s, 'actif', false);
        t.expect(t.module.lire(s, 'actif', true)).toBe(false);
      },
    },
    { nom: 'lire une clé absente donne la valeur par défaut', run: async (t) => { t.expect(t.module.lire({ getItem: () => null }, 'x', [])).toEqual([]); } },
    { nom: 'lire un JSON abîmé donne la valeur par défaut', aide: 'Entoure JSON.parse avec try / catch.', run: async (t) => { t.expect(t.module.lire({ getItem: () => '{{{' }, 'x', 'secours')).toBe('secours'); } },
    { nom: 'ecrire retourne false si le stockage refuse', run: async (t) => { t.expect(t.module.ecrire({ setItem: () => { throw new Error('plein'); } }, 'x', 1)).toBe(false); } },
    {
      nom: 'lireAge',
      run: async (t) => {
        t.expect(t.module.lireAge('28')).toBe(28);
        t.expect(() => t.module.lireAge('abc')).toThrow('Âge invalide');
        t.expect(() => t.module.lireAge('-3')).toThrow('Âge invalide');
      },
    },
  ],
};

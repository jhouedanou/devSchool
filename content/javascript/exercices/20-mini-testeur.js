export default {
  id: '20-mini-testeur',
  titre: 'Construire ton outil de test',
  type: 'js',
  consigne: `Pour bien comprendre un outil, construis-le en petit.

**1.** \`attendre(recu)\` retourne un objet avec trois vérifications. Chacune **lève une \`Error\`** si ça ne va pas, et ne fait rien si c'est bon.

- \`.etre(attendu)\` compare avec \`Object.is\`. Message : \`Attendu 5, reçu 4\`.
- \`.contenir(element)\` marche pour un tableau ou un texte (\`includes\`).
- \`.lever()\` : \`recu\` est une fonction, qui doit lever une erreur.

**2.** \`lancer(tests)\` reçoit une liste de \`{ nom, fn }\`. \`fn\` peut être **asynchrone**. Lance les tests **l'un après l'autre** et retourne une promesse :

\`\`\`js
{ reussis: 1, echoues: 1, details: [
  { nom: 'A', ok: true },
  { nom: 'B', ok: false, message: 'Attendu 5, reçu 4' },
] }
\`\`\`

Un test qui échoue n'arrête pas les suivants.`,
  depart: `export function attendre(recu) {
  return {
    etre(attendu) {},
    contenir(element) {},
    lever() {},
  }
}

export async function lancer(tests) {
  const details = []
  return { reussis: 0, echoues: 0, details }
}
`,
  solution: `export function attendre(recu) {
  return {
    etre(attendu) {
      if (!Object.is(recu, attendu)) throw new Error(\`Attendu \${attendu}, reçu \${recu}\`)
    },
    contenir(element) {
      if (!recu.includes(element)) throw new Error(\`\${element} est absent\`)
    },
    lever() {
      let leve = false
      try {
        recu()
      } catch {
        leve = true
      }
      if (!leve) throw new Error('La fonction devait lever une erreur')
    },
  }
}

export async function lancer(tests) {
  const details = []
  for (const { nom, fn } of tests) {
    try {
      await fn()
      details.push({ nom, ok: true })
    } catch (erreur) {
      details.push({ nom, ok: false, message: erreur.message })
    }
  }
  const reussis = details.filter((d) => d.ok).length
  return { reussis, echoues: details.length - reussis, details }
}
`,
  indices: [
    'Dans lever(), ne mets pas le throw final à l\'intérieur du try : ton propre catch l\'attraperait.',
    'Une boucle for…of avec try { await fn() } catch (erreur) { … } couvre les tests normaux et asynchrones.',
    'Compte les réussites à la fin avec filter.',
  ],
  tests: [
    { nom: 'etre', run: async (t) => { t.module.attendre(5).etre(5); t.module.attendre(NaN).etre(NaN); t.expect(() => t.module.attendre(4).etre(5)).toThrow('Attendu 5, reçu 4'); } },
    { nom: 'contenir', run: async (t) => { t.module.attendre([1, 2]).contenir(2); t.module.attendre('abc').contenir('b'); t.expect(() => t.module.attendre([1]).contenir(9)).toThrow(); } },
    { nom: 'lever', aide: 'Attention à ne pas attraper ta propre erreur.', run: async (t) => { t.module.attendre(() => { throw new Error('x'); }).lever(); t.expect(() => t.module.attendre(() => {}).lever()).toThrow(); } },
    {
      nom: 'lancer compte et continue après un échec',
      run: async (t) => {
        const r = await t.module.lancer([{ nom: 'A', fn: () => { throw new Error('raté'); } }, { nom: 'B', fn: () => {} }]);
        t.expect(r).toEqual({ reussis: 1, echoues: 1, details: [{ nom: 'A', ok: false, message: 'raté' }, { nom: 'B', ok: true }] });
      },
    },
    {
      nom: 'lancer attend les tests asynchrones, dans l\'ordre',
      aide: 'await fn() dans la boucle.',
      run: async (t) => {
        const ordre = [];
        const r = await t.module.lancer([
          { nom: 'lent', fn: async () => { await new Promise((ok) => setTimeout(ok, 40)); ordre.push('lent'); } },
          { nom: 'rapide', fn: async () => { ordre.push('rapide'); throw new Error('non'); } },
        ]);
        t.expect(ordre).toEqual(['lent', 'rapide']); t.expect(r.echoues).toBe(1);
      },
    },
  ],
};

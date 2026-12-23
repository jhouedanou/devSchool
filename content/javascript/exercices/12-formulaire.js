export default {
  id: '12-formulaire',
  titre: 'Une liste de contacts',
  type: 'js',
  page: `<form>
  <input name="nom" placeholder="Nom">
  <input name="telephone" placeholder="Téléphone (10 chiffres)">
  <button>Ajouter</button>
  <p class="erreur"></p>
</form>
<ul class="contacts"></ul>`,
  consigne: `La page contient un \`<form>\` avec les champs \`nom\` et \`telephone\`, un paragraphe \`.erreur\` et une liste \`.contacts\`.

1. Complète \`valider({ nom, telephone })\`. Elle retourne :
   - \`'Le nom est obligatoire'\` si le nom est vide ou contient seulement des espaces ;
   - \`'Le téléphone doit avoir 10 chiffres'\` si ce n'est pas exactement 10 chiffres ;
   - \`''\` si tout va bien.
2. Complète \`demarrer(racine)\`. À l'envoi du formulaire :
   - bloque le rechargement ;
   - affiche l'erreur dans \`.erreur\` (ou un texte vide) ;
   - sans erreur, ajoute un \`<li>\` avec \`Awa : 0700000000\` et un bouton \`✕\`, puis vide le formulaire.
3. Un clic sur \`✕\` supprime le contact. Utilise la **délégation** : un seul écouteur sur \`.contacts\`.`,
  depart: `export function valider({ nom, telephone }) {
  return ''
}

export default function demarrer(racine) {
  const formulaire = racine.querySelector('form')
  const erreur = racine.querySelector('.erreur')
  const contacts = racine.querySelector('.contacts')

  formulaire.addEventListener('submit', (event) => {
    // À toi !
  })
}
`,
  solution: `export function valider({ nom, telephone }) {
  if (nom.trim() === '') return 'Le nom est obligatoire'
  if (!/^\\d{10}$/.test(telephone)) return 'Le téléphone doit avoir 10 chiffres'
  return ''
}

export default function demarrer(racine) {
  const formulaire = racine.querySelector('form')
  const erreur = racine.querySelector('.erreur')
  const contacts = racine.querySelector('.contacts')

  formulaire.addEventListener('submit', (event) => {
    event.preventDefault()
    const contact = Object.fromEntries(new FormData(formulaire))
    const message = valider(contact)
    erreur.textContent = message
    if (message) return

    const li = document.createElement('li')
    li.append(\`\${contact.nom} : \${contact.telephone} \`)
    const bouton = document.createElement('button')
    bouton.textContent = '✕'
    li.append(bouton)
    contacts.append(li)
    formulaire.reset()
  })

  contacts.addEventListener('click', (event) => {
    if (event.target.closest('button')) event.target.closest('li').remove()
  })
}
`,
  indices: [
    '/^\\d{10}$/.test(telephone) vérifie exactement 10 chiffres.',
    'Object.fromEntries(new FormData(formulaire)) donne { nom, telephone }.',
    "S'il y a un message d'erreur, affiche-le puis fais return : la suite n'est pas exécutée.",
    "contacts.addEventListener('click', (event) => { if (event.target.closest('button')) … })",
  ],
  tests: [
    { nom: 'valider refuse un nom vide', run: async (t) => { t.expect(t.module.valider({ nom: '  ', telephone: '0700000000' })).toBe('Le nom est obligatoire'); } },
    { nom: 'valider refuse un mauvais téléphone', run: async (t) => { t.expect(t.module.valider({ nom: 'Awa', telephone: '07' })).toBe('Le téléphone doit avoir 10 chiffres'); t.expect(t.module.valider({ nom: 'Awa', telephone: '07000000001' })).toBe('Le téléphone doit avoir 10 chiffres'); } },
    {
      nom: 'Ajoute un contact et vide le formulaire',
      run: async (t) => {
        const p = t.page(); t.module.default(p.element);
        await p.get('[name="nom"]').setValue('Awa');
        await p.get('[name="telephone"]').setValue('0700000000');
        await p.get('form').submit();
        t.expect(p.get('.contacts li').text()).toContain('Awa : 0700000000');
        t.expect(p.get('[name="nom"]').value).toBe('');
      },
    },
    {
      nom: "Affiche l'erreur et n'ajoute rien",
      run: async (t) => {
        const p = t.page(); t.module.default(p.element);
        await p.get('[name="nom"]').setValue('Awa');
        await p.get('form').submit();
        t.expect(p.get('.erreur').text()).toBe('Le téléphone doit avoir 10 chiffres');
        t.expect(p.findAll('.contacts li')).toHaveLength(0);
      },
    },
    {
      nom: 'preventDefault() est appelé',
      aide: 'Sans event.preventDefault(), la page se recharge.',
      run: async (t) => {
        const p = t.page(); t.module.default(p.element);
        const e = new Event('submit', { cancelable: true, bubbles: true });
        p.get('form').element.dispatchEvent(e);
        t.expect(e.defaultPrevented).toBe(true);
      },
    },
    {
      nom: 'Supprime seulement le bon contact',
      run: async (t) => {
        const p = t.page(); t.module.default(p.element);
        for (const nom of ['Awa', 'Yao']) {
          await p.get('[name="nom"]').setValue(nom);
          await p.get('[name="telephone"]').setValue('0700000000');
          await p.get('form').submit();
        }
        await p.findAll('.contacts li button')[0].click();
        t.expect(p.findAll('.contacts li')).toHaveLength(1);
        t.expect(p.get('.contacts li').text()).toContain('Yao');
      },
    },
  ],
};

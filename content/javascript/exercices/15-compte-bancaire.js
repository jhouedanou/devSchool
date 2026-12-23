export default {
  id: '15-compte-bancaire',
  titre: 'Une classe Compte',
  type: 'js',
  consigne: `Écris deux classes exportées.

**\`Compte\`**

- \`new Compte('Awa')\` : titulaire \`Awa\`, solde 0. \`compte.titulaire\` est public.
- \`compte.solde\` se lit (getter) mais le champ est **privé** (\`#solde\`).
- \`deposer(montant)\` : lève \`Error('Montant invalide')\` si le montant n'est pas supérieur à 0.
- \`retirer(montant)\` : même vérification, et lève \`Error('Solde insuffisant')\` si le solde est trop bas.
- \`compte.historique\` (getter) : un tableau comme \`['+5000', '-2000']\`. Modifier ce tableau de l'extérieur ne doit rien changer au compte.

**\`CompteEpargne\`** hérite de \`Compte\`

- \`new CompteEpargne('Awa', 5)\` : 5 est le taux en pour cent.
- \`ajouterInterets()\` dépose \`solde * taux / 100\`.`,
  depart: `export class Compte {
  constructor(titulaire) {
    this.titulaire = titulaire
  }
}

export class CompteEpargne {
}
`,
  solution: `export class Compte {
  #solde = 0
  #historique = []

  constructor(titulaire) {
    this.titulaire = titulaire
  }

  get solde() {
    return this.#solde
  }

  get historique() {
    return [...this.#historique]
  }

  deposer(montant) {
    this.#verifier(montant)
    this.#solde += montant
    this.#historique.push(\`+\${montant}\`)
  }

  retirer(montant) {
    this.#verifier(montant)
    if (montant > this.#solde) throw new Error('Solde insuffisant')
    this.#solde -= montant
    this.#historique.push(\`-\${montant}\`)
  }

  #verifier(montant) {
    if (!(montant > 0)) throw new Error('Montant invalide')
  }
}

export class CompteEpargne extends Compte {
  constructor(titulaire, taux) {
    super(titulaire)
    this.taux = taux
  }

  ajouterInterets() {
    this.deposer((this.solde * this.taux) / 100)
  }
}
`,
  indices: [
    'Déclare #solde = 0 et #historique = [] en haut de la classe.',
    'get solde() { return this.#solde } se lit ensuite compte.solde, sans parenthèses.',
    'Retourne une copie de l\'historique : [...this.#historique].',
    'Dans CompteEpargne : super(titulaire) d\'abord, puis this.taux = taux. #solde est privé au parent : utilise this.solde et this.deposer().',
  ],
  tests: [
    { nom: 'Un compte neuf est vide', run: async (t) => { const c = new t.module.Compte('Awa'); t.expect(c.titulaire).toBe('Awa'); t.expect(c.solde).toBe(0); } },
    { nom: 'Déposer et retirer', run: async (t) => { const c = new t.module.Compte('Awa'); c.deposer(5000); c.retirer(2000); t.expect(c.solde).toBe(3000); } },
    {
      nom: 'Refuse les montants invalides',
      run: async (t) => {
        const c = new t.module.Compte('Awa');
        t.expect(() => c.deposer(0)).toThrow('Montant invalide');
        t.expect(() => c.retirer(-5)).toThrow('Montant invalide');
        t.expect(() => c.retirer(10)).toThrow('Solde insuffisant');
        t.expect(c.solde).toBe(0);
      },
    },
    {
      nom: "Le solde ne peut pas être changé de l'extérieur",
      aide: 'Un getter sans setter refuse l\'écriture.',
      run: async (t) => {
        const c = new t.module.Compte('Awa'); c.deposer(100);
        try { c.solde = 999999; } catch { /* refusé : très bien */ }
        t.expect(c.solde).toBe(100);
      },
    },
    { nom: 'Historique, protégé par une copie', run: async (t) => { const c = new t.module.Compte('Awa'); c.deposer(5000); c.retirer(2000); c.historique.push('pirate'); t.expect(c.historique).toEqual(['+5000', '-2000']); } },
    { nom: 'CompteEpargne hérite et ajoute des intérêts', run: async (t) => { const c = new t.module.CompteEpargne('Awa', 5); c.deposer(1000); c.ajouterInterets(); t.expect(c.solde).toBe(1050); t.expect(c).toBeInstanceOf(t.module.Compte); } },
  ],
};

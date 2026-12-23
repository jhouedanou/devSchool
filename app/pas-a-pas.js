// Mode « pas à pas » des exemples JavaScript : on enregistre l'exécution, puis l'élève la rejoue
// ligne par ligne, avec la valeur de chaque variable.
import { html, icone, chargerScript, echapper } from './util.js';

const PAS_MAX = 400;

/** Ajoute un point d'observation __pas(ligne, variables) avant chaque instruction. */
function pluginObserver({ types: t }) {
  const appel = (chemin, ligne) => {
    const noms = Object.entries(chemin.scope.getAllBindings())
      .filter(([, liaison]) => liaison.kind !== 'hoisted' && liaison.kind !== 'local')
      .map(([nom]) => nom);
    // Chaque variable est lue par une petite fonction : avant sa déclaration, la lecture échoue et on l'ignore.
    const lecteurs = t.objectExpression(noms.map((nom) => t.objectProperty(t.identifier(nom), t.arrowFunctionExpression([], t.identifier(nom)))));
    return t.callExpression(t.identifier('__pas'), [t.numericLiteral(ligne), lecteurs]);
  };
  const enBloc = (chemin, cle) => {
    const corps = chemin.get(cle);
    if (corps.node && !corps.isBlockStatement()) corps.replaceWith(t.blockStatement([corps.node]));
  };
  return {
    visitor: {
      IfStatement(chemin) { enBloc(chemin, 'consequent'); enBloc(chemin, 'alternate'); },
      Loop(chemin) { enBloc(chemin, 'body'); },
      ArrowFunctionExpression(chemin) {
        const corps = chemin.get('body');
        if (corps.isBlockStatement() || !corps.node.loc || corps.node._vu) return;
        const { node } = corps;
        node._vu = true;
        corps.replaceWith(t.sequenceExpression([appel(corps, node.loc.start.line), node]));
      },
      Statement(chemin) {
        const { node, parent } = chemin;
        if (!node.loc || node._vu || chemin.isBlockStatement() || chemin.isFunctionDeclaration()) return;
        if (!t.isProgram(parent) && !t.isBlockStatement(parent) && !t.isSwitchCase(parent)) return;
        node._vu = true;
        chemin.insertBefore(t.expressionStatement(appel(chemin, node.loc.start.line)));
      },
      Program: {
        exit(chemin) { chemin.pushContainer('body', t.expressionStatement(appel(chemin, 0))); },
      },
    },
  };
}

/** Prépare le code. Lève une erreur de syntaxe claire si le code est incorrect. */
export async function observer(code) {
  await chargerScript('app/vendor/babel.min.js');
  return window.Babel.transform(code, {
    filename: 'exemple.js',
    sourceType: 'script',
    parserOpts: { allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true },
    plugins: [pluginObserver],
  }).code;
}

/** Le lecteur : curseur, boutons, variables et console à l'étape choisie. */
export class LecteurPas {
  constructor(cible, { pas, logs, tronque }, editeur) {
    this.cible = cible;
    this.pas = pas;
    this.logs = logs;
    this.editeur = editeur;
    this.minuteur = null;
    cible.hidden = false;
    cible.innerHTML = html`
      <div class="pas-commandes">
        <button type="button" class="bouton-icone" data-pas="avant" aria-label="Étape précédente">${icone('retour')}</button>
        <button type="button" class="bouton-icone" data-pas="lecture" aria-label="Lecture automatique">${icone('lecture')}</button>
        <button type="button" class="bouton-icone" data-pas="apres" aria-label="Étape suivante">${icone('fleche')}</button>
        <input type="range" min="0" max="${pas.length - 1}" value="0" aria-label="Étape">
        <span class="pas-numero"></span>
      </div>
      <p class="pas-phrase" role="status"></p>
      <div class="pas-panneaux">
        <div><h4>Variables</h4><dl class="pas-variables"></dl></div>
        <div><h4>Console</h4><ol class="console"></ol></div>
      </div>
      ${tronque ? html`<p class="discret">Seules les ${PAS_MAX} premières étapes sont enregistrées.</p>` : ''}`.s;
    this.curseur = cible.querySelector('input');
    this.curseur.addEventListener('input', () => { this.pause(); this.aller(Number(this.curseur.value)); });
    cible.addEventListener('click', this.auClic = (e) => {
      const action = e.target.closest('[data-pas]')?.dataset.pas;
      if (action === 'avant') { this.pause(); this.aller(this.index - 1); }
      if (action === 'apres') { this.pause(); this.aller(this.index + 1); }
      if (action === 'lecture') this.minuteur ? this.pause() : this.lire();
    });
    this.aller(0);
  }

  aller(i) {
    this.index = Math.max(0, Math.min(this.pas.length - 1, i));
    const p = this.pas[this.index];
    const avant = this.pas[this.index - 1]?.variables || {};
    const fin = p.ligne === 0;
    this.curseur.value = this.index;
    this.cible.querySelector('.pas-numero').textContent = `${this.index + 1} / ${this.pas.length}`;
    this.cible.querySelector('[data-pas="avant"]').disabled = this.index === 0;
    this.cible.querySelector('[data-pas="apres"]').disabled = this.index === this.pas.length - 1;
    this.cible.querySelector('.pas-phrase').textContent = fin
      ? 'Fin du programme. Voici les valeurs finales.'
      : `Ligne ${p.ligne} : elle va s'exécuter.`;
    this.editeur?.surligner(fin ? 0 : p.ligne);

    const noms = Object.keys(p.variables);
    this.cible.querySelector('.pas-variables').innerHTML = noms.length
      ? noms.map((n) => `<div class="${n in avant && avant[n] === p.variables[n] ? '' : 'change'}"><dt>${echapper(n)}</dt><dd>${echapper(p.variables[n])}</dd></div>`).join('')
      : '<p class="discret">Aucune pour l\'instant.</p>';

    const vus = this.logs.slice(0, p.logs);
    this.cible.querySelector('.console').innerHTML = vus.length
      ? vus.map((l) => `<li class="log log-${l.niveau}"><span>${echapper(l.texte)}</span></li>`).join('')
      : '<li class="discret">Rien encore.</li>';
  }

  lire() {
    if (this.index === this.pas.length - 1) this.aller(0);
    this.basculerBouton(true);
    this.minuteur = setInterval(() => {
      this.aller(this.index + 1);
      if (this.index === this.pas.length - 1) this.pause();
    }, 900);
  }

  pause() {
    clearInterval(this.minuteur);
    this.minuteur = null;
    this.basculerBouton(false);
  }

  basculerBouton(enLecture) {
    const b = this.cible.querySelector('[data-pas="lecture"]');
    b.setAttribute('aria-label', enLecture ? 'Pause' : 'Lecture automatique');
    b.innerHTML = icone(enLecture ? 'pause' : 'lecture').s;
  }

  detruire() {
    clearInterval(this.minuteur);
    this.cible.removeEventListener('click', this.auClic);
    this.editeur?.surligner(0);
    this.cible.hidden = true;
    this.cible.innerHTML = '';
  }
}

export { PAS_MAX };

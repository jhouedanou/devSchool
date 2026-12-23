// Exemples interactifs des leçons : du code modifiable, avec son résultat juste en dessous.
// Dans une leçon Markdown : ```js demo   ```html demo   ou   ```vue demo
import { html, icone, echapper } from './util.js';
import { creerEditeur } from './editeur.js';
import { Apercu } from './execution.js';
import { LecteurPas, observer, PAS_MAX } from './pas-a-pas.js';

const LIBELLES = { js: 'JavaScript', html: 'Page HTML', vue: 'Composant Vue' };
const DUREE_MAX = 15000;     // un exemple JS tourne au plus 15 s
const SILENCE_MAX = 3000;    // sans nouvelle pendant 3 s : boucle infinie
const LOGS_MAX = 200;

/** Active tous les blocs .demo d'un conteneur. Retourne la fonction de nettoyage. */
export function activerDemos(conteneur) {
  const demos = Array.from(conteneur.querySelectorAll('.demo')).map((el) => new Demo(el));
  let observateur = null;
  if ('IntersectionObserver' in window) {
    // L'éditeur se crée seulement quand l'exemple approche de l'écran.
    observateur = new IntersectionObserver((entrees) => entrees.forEach((e) => {
      if (!e.isIntersecting) return;
      observateur.unobserve(e.target);
      demos.find((d) => d.el === e.target)?.preparer();
    }), { rootMargin: '400px' });
    demos.forEach((d) => observateur.observe(d.el));
  } else {
    demos.forEach((d) => d.preparer());
  }
  return () => { observateur?.disconnect(); demos.forEach((d) => d.detruire()); };
}

class Demo {
  constructor(el) {
    this.el = el;
    this.type = el.dataset.type;
    this.depart = el.querySelector('code').textContent;
    this.editeur = null;
    this.arreter = () => {};
    this.nbLogs = 0;
    el.innerHTML = html`
      <div class="editeur-barre">
        <span class="editeur-fichier">${icone('code')}<span>Exemple interactif · ${LIBELLES[this.type] || ''}</span></span>
        <div class="editeur-actions">
          <button type="button" class="bouton bouton-discret" data-demo="reinit" title="Remettre le code de départ">${icone('reinit')}<span>Réinitialiser</span></button>
          ${this.type === 'js' ? html`<button type="button" class="bouton bouton-discret" data-demo="pas" title="Exécuter ligne par ligne">${icone('pas')}<span>Pas à pas</span></button>` : ''}
          <button type="button" class="bouton bouton-principal" data-demo="lancer">${icone('lecture')}<b>Exécuter</b></button>
        </div>
      </div>
      <div class="editeur demo-editeur"><pre class="demo-statique">${this.depart}</pre></div>
      <div class="demo-sortie">
        <p class="demo-etat discret" role="status">Modifie le code, puis clique sur « Exécuter » (ou Ctrl + Entrée).</p>
        <div class="demo-cadre cadre-apercu-conteneur" hidden></div>
        <ol class="console" aria-live="polite" hidden></ol>
        <div class="pas" hidden></div>
      </div>`.s;
    this.etat = el.querySelector('.demo-etat');
    this.cadre = el.querySelector('.demo-cadre');
    this.console = el.querySelector('.console');
    el.querySelector('[data-demo="lancer"]').addEventListener('click', () => this.lancer());
    el.querySelector('[data-demo="pas"]')?.addEventListener('click', () => this.lancerPas());
    el.querySelector('[data-demo="reinit"]').addEventListener('click', () => {
      this.preparer().then(() => { this.editeur.setValue(this.depart); this.lancer(); });
    });
  }

  preparer() {
    this.preparation ||= creerEditeur(this.el.querySelector('.demo-editeur'), {
      valeur: this.depart, type: this.type, auLancement: () => this.lancer(), auChangement: () => this.fermerPas(),
    }).then((ed) => {
      if (this.detruit) { ed.detruire(); return; }
      this.editeur = ed;
    });
    return this.preparation;
  }

  async lancer() {
    await this.preparer();
    if (this.detruit) return;
    this.vider();
    this.dire('Exécution…');
    const code = this.editeur.getValue();
    if (this.type === 'js') this.lancerJs(code);
    else if (this.type === 'html') this.lancerHtml(code);
    else this.lancerVue(code);
  }

  vider() {
    this.arreter();
    this.arreter = () => {};
    this.fermerPas();
    this.nbLogs = 0;
    this.console.innerHTML = '';
    this.console.hidden = true;
  }

  fermerPas() {
    this.lecteur?.detruire();
    this.lecteur = null;
  }

  /** Enregistre l'exécution, puis ouvre le lecteur étape par étape. */
  async lancerPas() {
    await this.preparer();
    if (this.detruit) return;
    this.vider();
    this.dire('Enregistrement des étapes…');
    let code;
    try {
      code = await observer(this.editeur.getValue());
    } catch (e) {
      const texte = String(e.message).replace(/^[^:]*exemple\.js: /, '');
      this.log('error', texte, globalThis.expliquerErreur?.(texte) || 'Corrige la syntaxe à la ligne indiquée, puis relance.');
      this.dire('Il y a une erreur de syntaxe.', true);
      return;
    }
    if (this.detruit) return;
    const worker = new Worker('app/runner/worker-js.js');
    const logs = [];
    let fini = false;
    const terminer = (pas, tronque) => {
      if (fini) return;
      fini = true;
      arreter();
      if (!pas.length) { this.dire('Rien à montrer : écris au moins une instruction.'); return; }
      this.dire('Avance avec les flèches, ou déplace le curseur.');
      this.lecteur = new LecteurPas(this.el.querySelector('.pas'), { pas, logs, tronque }, this.editeur);
    };
    const garde = setTimeout(() => { if (!fini) { arreter(); this.dire('Exécution trop longue pour le pas à pas. Utilise « Exécuter ».', true); } }, 8000);
    const arreter = () => { clearTimeout(garde); worker.terminate(); };
    worker.onmessage = ({ data: m }) => {
      if (m.type === 'log') logs.push(m);
      if (m.type === 'erreur') logs.push({ niveau: 'error', texte: m.texte.replace(/ \(ligne \d+\)$/, '') + (m.explication ? `\n${m.explication}` : '') });
      if (m.type === 'trace') terminer(m.pas, m.tronque);
    };
    worker.postMessage({ code, pasMax: PAS_MAX });
    this.arreter = arreter;
  }

  dire(texte, erreur = false) {
    this.etat.textContent = texte;
    this.etat.classList.toggle('texte-erreur', erreur);
  }

  log(niveau, texte, explication = '') {
    if (this.nbLogs > LOGS_MAX) return;
    this.nbLogs++;
    if (this.nbLogs > LOGS_MAX) { niveau = 'info'; texte = '… trop de messages, la suite est cachée.'; explication = ''; }
    this.console.hidden = false;
    const li = document.createElement('li');
    li.className = `log log-${niveau}`;
    li.innerHTML = `<span>${echapper(texte)}${explication ? `<em class="log-explication">${echapper(explication)}</em>` : ''}</span>`;
    this.console.appendChild(li);
  }

  /* JavaScript pur : dans un Web Worker (une boucle infinie ne bloque pas la page). */
  lancerJs(code) {
    const worker = new Worker('app/runner/worker-js.js');
    const debut = Date.now();
    let dernierSigne = Date.now();
    let erreur = false;
    let fini = false;
    const arreter = () => { clearInterval(garde); worker.terminate(); };
    const garde = setInterval(() => {
      if (Date.now() - dernierSigne > SILENCE_MAX) {
        arreter();
        this.log('error', 'Exécution arrêtée : le code ne se termine pas.', 'Tu as sûrement une boucle infinie. Vérifie que la condition de while ou for devient fausse un jour.');
        this.dire('Arrêté : boucle infinie.', true);
      } else if (Date.now() - debut > DUREE_MAX) {
        arreter();
        if (!fini) this.dire('Arrêté après 15 secondes.');
      }
    }, 300);
    worker.onmessage = ({ data: m }) => {
      dernierSigne = Date.now();
      if (m.type === 'log') this.log(m.niveau, m.texte);
      if (m.type === 'erreur') { erreur = true; this.log('error', m.texte, m.explication); this.dire('Il y a une erreur. Lis le message ci-dessous.', true); }
      if (m.type === 'fin') {
        fini = true;
        if (!erreur) this.dire(this.nbLogs ? 'Résultat :' : 'Terminé. Rien à afficher : ajoute un console.log().');
      }
    };
    worker.onerror = (e) => { e.preventDefault(); this.log('error', e.message || 'Erreur inconnue'); this.dire('Il y a une erreur.', true); };
    worker.postMessage({ code });
    this.arreter = arreter;
  }

  /* Page HTML : dans une iframe isolée. */
  lancerHtml(code) {
    this.cadre.hidden = false;
    const iframe = document.createElement('iframe');
    iframe.className = 'cadre-apercu';
    iframe.title = "Résultat de l'exemple";
    iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
    iframe.srcdoc = PREAMBULE + code;
    const ecouter = (e) => {
      if (e.source !== iframe.contentWindow || e.data?.source !== 'devschool-demo') return;
      const m = e.data;
      if (m.type === 'log') this.log(m.niveau, m.texte, m.explication);
      if (m.type === 'hauteur') iframe.style.height = Math.max(70, Math.min(640, m.hauteur + 4)) + 'px';
    };
    window.addEventListener('message', ecouter);
    this.cadre.replaceChildren(iframe);
    this.dire('Résultat (tu peux cliquer dedans) :');
    this.arreter = () => { window.removeEventListener('message', ecouter); iframe.remove(); };
  }

  /* Composant Vue : l'exécuteur des exercices, en mode aperçu. */
  lancerVue(code) {
    this.cadre.hidden = false;
    this.cadre.replaceChildren();
    this.dire('Chargement de Vue…');
    const apercu = new Apercu(this.cadre, 'vue', {
      onLog: (m) => this.log(m.niveau, m.texte, m.explication),
      onEtat: (etat, message) => {
        if (etat === 'pret') this.dire('Résultat (tu peux cliquer dedans) :');
        if (etat === 'erreur') { this.dire('Ton composant a une erreur.', true); this.log('error', message); }
      },
    });
    apercu.afficher(code);
    this.arreter = () => apercu.detruire();
  }

  detruire() {
    this.detruit = true;
    this.arreter();
    this.fermerPas();
    this.editeur?.detruire();
  }
}

// Ajouté avant le code de l'élève : style de base, console, hauteur, API simulée.
const PREAMBULE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root { color-scheme: light }
  body { font: 15px/1.5 system-ui, sans-serif; margin: 0; padding: 14px; color: #1f2328; background: #fff }
  button { font: inherit; padding: 6px 12px; border-radius: 6px; border: 1px solid #c8ccd2; background: #f6f8fa; cursor: pointer }
  input, select, textarea { font: inherit; padding: 6px 8px; border-radius: 6px; border: 1px solid #c8ccd2 }
</style>
<script src="app/runner/api-simulee.js"></` + `script>
<script src="app/runner/explique-erreur.js"></` + `script>
<script src="app/runner/console-demo.js"></` + `script>
<script>
  (function () {
    var envoyer = function (m) { parent.postMessage(Object.assign({ source: 'devschool-demo' }, m), '*') };
    installerApiSimulee(window, { latence: 300 });
    capturerConsole(function (niveau, texte) { envoyer({ type: 'log', niveau: niveau, texte: texte }) });
    var signaler = function (e) { var t = e && e.message ? e.name + ': ' + e.message : String(e); envoyer({ type: 'log', niveau: 'error', texte: t, explication: expliquerErreur(t) }) };
    addEventListener('error', function (e) { signaler(e.error || e.message) });
    addEventListener('unhandledrejection', function (e) { signaler(e.reason) });
    addEventListener('submit', function (e) { if (!e.defaultPrevented) { e.preventDefault(); console.warn('Formulaire envoyé sans preventDefault() : une vraie page se rechargerait ici.') } });
    addEventListener('DOMContentLoaded', function () {
      var taille = function () { envoyer({ type: 'hauteur', hauteur: document.body.scrollHeight }) };
      new ResizeObserver(taille).observe(document.body); taille();
    });
    var memoire = {};
    try { localStorage } catch (e) {
      Object.defineProperty(window, 'localStorage', { value: {
        getItem: function (k) { return k in memoire ? memoire[k] : null }, setItem: function (k, v) { memoire[k] = String(v) },
        removeItem: function (k) { delete memoire[k] }, clear: function () { memoire = {} } } });
    }
  })()
</` + `script>
`;

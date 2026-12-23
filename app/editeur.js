// Éditeur de code : CodeMirror 5 (embarqué, chargé à la demande), avec repli sur un <textarea>.
import { chargerScript } from './util.js';

const chargerCodeMirror = () => chargerScript('app/vendor/codemirror.min.js');

const MODES = {
  js: 'javascript',
  html: 'htmlmixed',
  react: 'jsx',
  vue: 'htmlmixed',
  nuxt: 'htmlmixed',
};

/**
 * Crée un éditeur dans `conteneur`.
 * Retourne { getValue, setValue, focus, refresh, detruire }.
 */
export async function creerEditeur(conteneur, { valeur, type, auChangement, auLancement, lectureSeule = false }) {
  try {
    await chargerCodeMirror();
  } catch {
    return editeurSimple(conteneur, { valeur, auChangement, auLancement, lectureSeule });
  }
  const CodeMirror = window.CodeMirror;
  conteneur.innerHTML = '';
  const cm = CodeMirror(conteneur, {
    value: valeur,
    mode: MODES[type] || 'javascript',
    theme: 'devschool',
    lineNumbers: true,
    tabSize: 2,
    indentUnit: 2,
    indentWithTabs: false,
    smartIndent: true,
    autoCloseBrackets: true,
    matchBrackets: true,
    autoCloseTags: type === 'html' || type === 'vue' || type === 'nuxt' || type === 'react',
    readOnly: lectureSeule,
    viewportMargin: Infinity,
    extraKeys: {
      'Ctrl-Enter': () => auLancement && auLancement(),
      'Cmd-Enter': () => auLancement && auLancement(),
      'Ctrl-S': () => auLancement && auLancement(),
      'Cmd-S': () => auLancement && auLancement(),
      Tab: (ed) => {
        if (ed.somethingSelected()) ed.indentSelection('add');
        else ed.replaceSelection('  ', 'end');
      },
      'Shift-Tab': (ed) => ed.indentSelection('subtract'),
      'Ctrl-/': 'toggleComment',
      'Cmd-/': 'toggleComment',
    },
  });
  if (auChangement) cm.on('change', () => auChangement(cm.getValue()));
  let surlignee = null;
  return {
    /** Met en avant une ligne (1 = première). 0 : aucune. */
    surligner: (ligne) => {
      if (surlignee) cm.removeLineClass(surlignee, 'background', 'ligne-active');
      surlignee = ligne ? cm.addLineClass(ligne - 1, 'background', 'ligne-active') : null;
      if (ligne) cm.scrollIntoView({ line: ligne - 1, ch: 0 }, 40);
    },
    getValue: () => cm.getValue(),
    setValue: (v) => cm.setValue(v),
    focus: () => cm.focus(),
    refresh: () => cm.refresh(),
    detruire: () => { conteneur.innerHTML = ''; },
  };
}

function editeurSimple(conteneur, { valeur, auChangement, auLancement, lectureSeule }) {
  conteneur.innerHTML = '';
  const zone = document.createElement('textarea');
  zone.className = 'editeur-secours';
  zone.spellcheck = false;
  zone.value = valeur;
  zone.readOnly = lectureSeule;
  zone.setAttribute('aria-label', 'Éditeur de code');
  zone.addEventListener('input', () => auChangement && auChangement(zone.value));
  zone.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'Enter' || e.key === 's')) {
      e.preventDefault();
      if (auLancement) auLancement();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: d, selectionEnd: f } = zone;
      zone.value = zone.value.slice(0, d) + '  ' + zone.value.slice(f);
      zone.selectionStart = zone.selectionEnd = d + 2;
      if (auChangement) auChangement(zone.value);
    }
  });
  conteneur.appendChild(zone);
  return {
    surligner: () => {},
    getValue: () => zone.value,
    setValue: (v) => { zone.value = v; },
    focus: () => zone.focus(),
    refresh: () => {},
    detruire: () => { conteneur.innerHTML = ''; },
  };
}

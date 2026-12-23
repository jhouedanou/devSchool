// Recherche rapide (Ctrl + K ou /) : aller à une leçon, un quiz, un exercice ou un projet.
import { html, icone, $ } from '../util.js';
import { tousLesParcours } from '../donnees.js';

const normaliser = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const RESULTATS_MAX = 12;

let entrees = null;

async function charger() {
  if (entrees) return entrees;
  const liste = await tousLesParcours();
  const ajouter = (p, type, nom, titre, lien, detail = '') => ({ p, type, nom, titre, lien, detail, texte: normaliser(`${p.titre} ${nom} ${titre} ${detail}`), court: normaliser(titre) });
  entrees = liste.flatMap((p) => [
    ajouter(p, 'dossier', 'Parcours', p.titre, `#/${p.id}`),
    ...p.lecons.flatMap((l) => [
      ajouter(p, 'lecon', `Leçon ${l.numero}`, l.titre, `#/${p.id}/lecon/${l.id}`, l.resume),
      ajouter(p, 'quiz', 'Quiz', l.titre, `#/${p.id}/quiz/${l.id}`),
      ...l.exercices.map((e, i) => ajouter(p, 'code', `Exercice${l.exercices.length > 1 ? ' ' + (i + 1) : ''}`, l.titre, `#/${p.id}/exercice/${e}`, e.replace(/-/g, ' '))),
    ]),
    ...p.tps.map((t) => ajouter(p, t.projet ? 'etoile' : 'tp', t.projet ? 'Projet' : 'TP', t.titre, `#/${p.id}/tp/${t.id}`, t.resume)),
  ]);
  return entrees;
}

/** Tous les mots doivent être présents. Le titre compte plus que le résumé, une leçon plus qu'un quiz. */
export function chercher(liste, saisie) {
  const mots = normaliser(saisie).split(/\s+/).filter(Boolean);
  if (!mots.length) return liste.filter((e) => e.type === 'dossier');
  const poids = { lecon: 0, etoile: 1, tp: 1, code: 2, quiz: 3, dossier: 0 };
  return liste
    .filter((e) => mots.every((m) => e.texte.includes(m)))
    .map((e) => ({ e, score: poids[e.type] + (mots.every((m) => e.court.includes(m)) ? 0 : 5) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, RESULTATS_MAX)
    .map((x) => x.e);
}

export function brancherRecherche() {
  const dialogue = document.createElement('dialog');
  dialogue.className = 'recherche';
  dialogue.setAttribute('aria-label', 'Recherche');
  dialogue.innerHTML = html`<form method="dialog">
    <input type="text" role="combobox" aria-expanded="true" aria-controls="recherche-liste" aria-label="Rechercher une leçon, un exercice ou un projet" placeholder="Boucles, fetch, Pinia…" autocomplete="off" spellcheck="false">
    <button class="bouton-icone" aria-label="Fermer">${icone('ko')}</button>
  </form>
  <ul id="recherche-liste" role="listbox"></ul>`.s;
  document.body.appendChild(dialogue);
  const champ = $('input', dialogue);
  const liste = $('ul', dialogue);
  let resultats = [];
  let actif = 0;

  function dessiner() {
    liste.innerHTML = resultats.length
      ? html`${resultats.map((r, i) => html`<li role="option" id="resultat-${i}" aria-selected="${i === actif ? 'true' : 'false'}" style="--couleur:${r.p.couleur}">
          <a href="${r.lien}" tabindex="-1">${icone(r.type)}<span><strong>${r.titre}</strong><small>${r.type === 'dossier' ? 'Parcours' : `${r.p.titre} · ${r.nom}`}</small></span></a></li>`)}`.s
      : '<li class="discret">Aucun résultat. Essaie un mot plus court.</li>';
    champ.setAttribute('aria-activedescendant', resultats.length ? `resultat-${actif}` : '');
    liste.children[actif]?.scrollIntoView({ block: 'nearest' });
  }

  async function maj() {
    resultats = chercher(await charger(), champ.value);
    actif = 0;
    dessiner();
  }

  function ouvrir() {
    if (dialogue.open) return;
    champ.value = '';
    dialogue.showModal();
    champ.focus();
    maj();
  }

  champ.addEventListener('input', maj);
  champ.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!resultats.length) return;
      actif = (actif + (e.key === 'ArrowDown' ? 1 : -1) + resultats.length) % resultats.length;
      dessiner();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (resultats[actif]) { dialogue.close(); location.hash = resultats[actif].lien; }
    }
  });
  liste.addEventListener('click', (e) => { if (e.target.closest('a')) dialogue.close(); });
  dialogue.addEventListener('click', (e) => { if (e.target === dialogue) dialogue.close(); });
  $('#bouton-recherche').addEventListener('click', ouvrir);
  document.addEventListener('keydown', (e) => {
    const saisie = e.target.closest?.('input, textarea, select, [contenteditable], .CodeMirror');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ouvrir(); }
    else if (e.key === '/' && !saisie && !e.ctrlKey && !e.metaKey) { e.preventDefault(); ouvrir(); }
  });
}

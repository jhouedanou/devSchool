// L'atelier : aperçu du projet à gauche, tests à droite.
import parcours from '../../../content/javascript/index.js';
import { marquerTp, tpFait } from '../../../app/progression.js';
import { html, icone } from '../../../app/util.js';
import { lancerTests } from './testeur.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const projet = parcours.tps.find((t) => t.id === params.get('projet')) || parcours.tps[0];
const version = params.get('version') === 'solutions' ? 'solutions' : 'exercices';
const base = `${version}/${projet.id}/`;

const adresse = (id, v) => `atelier.html?projet=${id}${v === 'solutions' ? '&version=solutions' : ''}`;

document.title = `${projet.titre} — Atelier devSchool`;
$('#titre').textContent = projet.titre;
$('#retour').href = `../../index.html#/javascript/tp/${projet.id}`;
$('#plein').href = `${base}index.html`;
$('#dossier').textContent = version === 'solutions'
  ? 'Tu regardes la solution. Ton code n\'est pas touché.'
  : `Ton code : tp/javascript/${base}`;
$('#projet').innerHTML = html`${parcours.tps.map((t, i) => html`<option value="${t.id}" ${t.id === projet.id ? html`selected` : ''}>${i + 1}. ${t.titre}${tpFait('javascript', t.id) ? ' ✓' : ''}</option>`)}`.s;
$('#projet').addEventListener('change', (e) => { location.href = adresse(e.target.value, version); });
document.querySelectorAll('[data-version]').forEach((b) => {
  b.setAttribute('aria-pressed', String(b.dataset.version === version));
  b.addEventListener('click', () => { location.href = adresse(projet.id, b.dataset.version); });
});

const { default: tests } = await import(`../tests/${projet.id}.js`);
let enCours = false;

const ligne = (t, etat, r) => html`<li class="test ${etat}">
  <div class="test-ligne"><span class="test-icone">${etat === 'ok' ? icone('ok') : etat === 'ko' ? icone('ko') : '·'}</span><span class="test-nom">${t.nom}</span></div>
  ${r && !r.ok ? html`<pre class="test-message">${r.message}</pre>${r.aide ? html`<p class="test-aide">${icone('ampoule')}<span>${r.aide}</span></p>` : ''}` : ''}
</li>`.s;

async function relancer() {
  if (enCours) return;
  enCours = true;
  $('#relancer').disabled = true;
  $('#bravo').hidden = true;
  $('#apercu').src = `${base}index.html`;
  $('#tests').innerHTML = tests.map((t) => ligne(t, 'attente')).join('');
  let reussis = 0;
  const avancer = () => {
    const p = Math.round((reussis / tests.length) * 100);
    $('#compte').innerHTML = `<strong>${reussis} / ${tests.length}</strong> tests réussis`;
    $('#barre').style.width = p + '%';
    $('#barre').parentElement.setAttribute('aria-valuenow', p);
  };
  avancer();

  const resultats = await lancerTests({
    base,
    tests,
    onAvance: (r, i) => {
      if (r.ok) reussis++;
      $('#tests').children[i].outerHTML = ligne(tests[i], r.ok ? 'ok' : 'ko', r);
      avancer();
    },
  });

  if (reussis === tests.length) {
    if (version === 'exercices') marquerTp('javascript', projet.id, true);
    const suivant = parcours.tps[parcours.tps.indexOf(projet) + 1];
    $('#bravo').innerHTML = html`<p><strong>${version === 'exercices' ? 'Projet validé.' : 'La solution passe tous les tests.'}</strong> ${version === 'exercices' ? 'Ta progression est mise à jour.' : 'À toi de jouer avec « Mon code ».'}</p>
      ${version === 'exercices' && suivant ? html`<div class="hero-actions"><a class="bouton" href="../../index.html#/javascript/tp/${suivant.id}">Projet suivant : ${suivant.titre}</a></div>` : ''}`.s;
    $('#bravo').hidden = false;
  }
  window.__resultats = resultats; // lu par scripts/verifier-projets.mjs
  enCours = false;
  $('#relancer').disabled = false;
}

$('#relancer').addEventListener('click', relancer);

// Tu reviens de ton éditeur : on relance.
let quitte = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) quitte = Date.now(); else if (quitte) relancer(); });
window.addEventListener('blur', () => { if (document.activeElement?.tagName !== 'IFRAME') quitte = Date.now(); });
window.addEventListener('focus', () => { if (quitte && Date.now() - quitte > 800) { quitte = 0; relancer(); } });

relancer();

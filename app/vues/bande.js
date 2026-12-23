// Barre de progression permanente, sous l'en-tête.
// Accueil : un segment par parcours. Dans un parcours : un segment par module.
// Quand une étape est validée, le segment avance et un message court le confirme.
import { html, icone } from '../util.js';
import { tousLesParcours, modulesParcours } from '../donnees.js';
import * as prog from '../progression.js';

let appel = 0;
let dernier = null; // ce qui est affiché : { cle, faits, segments }

function calculer(liste, p) {
  if (!p) {
    let etape = null;
    for (const x of liste) { etape = prog.prochaineEtape(x); if (etape) break; }
    return { titre: 'Tout le programme', lien: '#/progression', etape, segments: liste.map((x) => ({ titre: x.titre, couleur: x.couleur, ...prog.statsParcours(x) })) };
  }
  const segments = modulesParcours(p).map((m) => ({ titre: m.titre, ...prog.statsLecons(p, m.lecons) }));
  const libres = p.tps.filter((t) => !p.lecons.some((l) => l.tps.includes(t.id)));
  if (libres.length) {
    const faits = libres.filter((t) => prog.tpFait(p.id, t.id)).length;
    segments.push({ titre: 'Projets', total: libres.length, faits });
  }
  return { titre: p.titre, lien: `#/${p.id}`, etape: prog.prochaineEtape(p), segments };
}

export async function majBande(chemin) {
  const cible = document.getElementById('bande-progression');
  if (!cible) return;
  const numero = ++appel;
  const liste = await tousLesParcours();
  if (numero !== appel) return;

  const cle = (chemin.match(/^\/([\w-]+)/) || [])[1] || '';
  const p = liste.find((x) => x.id === cle);
  const { titre, lien, etape, segments } = calculer(liste, p);
  const total = segments.reduce((s, x) => s + x.total, 0);
  const faits = segments.reduce((s, x) => s + x.faits, 0);
  // Arrondi vers le bas : 100 % veut dire « tout est fait ».
  const pourcentage = total ? Math.floor((faits / total) * 100) : 0;
  const memePage = dernier && dernier.cle === (p ? cle : '');
  const largeur = (s) => (s.total ? (s.faits / s.total) * 100 : 0) + '%';
  const suite = etape
    ? html`<a class="bande-suite" href="${etape.lien}"><span>${etape.titre}</span>${icone('fleche')}</a>`
    : html`<span class="bande-suite">Terminé ${icone('ok')}</span>`;

  if (!memePage) {
    cible.innerHTML = html`<div class="bande-interieur">
      <a class="bande-titre" href="${lien}"><strong>${pourcentage} %</strong><span>${titre}</span></a>
      <div class="bande-segments" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pourcentage}" aria-label="Progression : ${titre}">
        ${segments.map((s) => html`<span class="bande-segment" title="${s.titre} : ${s.faits} / ${s.total}" style="flex-grow:${s.total}${s.couleur ? `;--couleur:${s.couleur}` : ''}"><i style="width:${largeur(s)}"></i></span>`)}
      </div>
      <span class="bande-compte">${faits} / ${total}</span>
      ${suite}
    </div>`.s;
  } else {
    // Même barre : on change seulement les largeurs, pour voir le segment avancer.
    cible.querySelector('.bande-titre strong').textContent = `${pourcentage} %`;
    cible.querySelector('.bande-segments').setAttribute('aria-valuenow', pourcentage);
    cible.querySelector('.bande-compte').textContent = `${faits} / ${total}`;
    cible.querySelector('.bande-suite').outerHTML = suite.s;
    cible.querySelectorAll('.bande-segment').forEach((el, i) => {
      const s = segments[i];
      el.title = `${s.titre} : ${s.faits} / ${s.total}`;
      el.firstElementChild.style.width = largeur(s);
      const avance = s.faits > dernier.segments[i].faits;
      el.classList.toggle('avance', avance);
    });
    const gain = faits - dernier.faits;
    if (gain > 0 && gain <= 3) {
      const fini = p && segments.find((s, i) => s.faits === s.total && dernier.segments[i].faits < s.total);
      annoncer(fini ? { module: fini.titre, parcours: p, etape, complet: faits === total } : { faits, total, titre });
    }
  }
  dernier = { cle: p ? cle : '', faits, segments };
}

/* ---------- Messages ---------- */

let minuteur = null;

function annoncer(info) {
  let zone = document.getElementById('annonce');
  if (!zone) {
    zone = document.createElement('div');
    zone.id = 'annonce';
    zone.setAttribute('role', 'status');
    zone.addEventListener('click', (e) => { if (e.target.closest('a, button')) fermer(zone); });
    document.body.appendChild(zone);
  }
  clearTimeout(minuteur);
  if (info.module) {
    // Un module entier demande des heures : le message reste jusqu'à ce que l'élève le ferme.
    zone.className = 'annonce annonce-module';
    zone.innerHTML = html`<span class="annonce-coche">${icone('ok')}</span>
      <div><strong>${info.complet ? `Parcours ${info.parcours.titre} terminé` : `Module terminé : ${info.module}`}</strong>
        <p>${info.etape ? `La suite : ${info.etape.titre}.` : 'Il ne reste rien à faire ici.'}</p>
        <div class="hero-actions">${info.etape ? html`<a class="bouton bouton-principal" href="${info.etape.lien}">Continuer ${icone('fleche')}</a>` : ''}<button type="button" class="bouton bouton-discret">Fermer</button></div>
      </div>`.s;
  } else {
    zone.className = 'annonce';
    zone.innerHTML = html`<span class="annonce-coche">${icone('ok')}</span><span>Étape validée · <strong>${info.faits} / ${info.total}</strong> en ${info.titre}</span>`.s;
    minuteur = setTimeout(() => fermer(zone), 2600);
  }
  // Relance l'animation d'entrée, même si un message était déjà là.
  zone.hidden = false;
  zone.classList.remove('visible');
  zone.getBoundingClientRect();
  zone.classList.add('visible');
}

function fermer(zone) {
  zone.classList.remove('visible');
  setTimeout(() => { if (!zone.classList.contains('visible')) zone.hidden = true; }, 200);
}

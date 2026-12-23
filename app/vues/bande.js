// Barre de progression permanente, sous l'en-tête.
// Accueil : un segment par parcours. Dans un parcours : un segment par module.
import { html, icone } from '../util.js';
import { tousLesParcours, modulesParcours } from '../donnees.js';
import * as prog from '../progression.js';

let appel = 0;

export async function majBande(chemin) {
  const cible = document.getElementById('bande-progression');
  if (!cible) return;
  const numero = ++appel;
  const liste = await tousLesParcours();
  if (numero !== appel) return;

  const id = (chemin.match(/^\/([\w-]+)/) || [])[1];
  const p = liste.find((x) => x.id === id);
  let titre;
  let lien;
  let segments;
  let etape = null;

  if (p) {
    titre = p.titre;
    lien = `#/${p.id}`;
    segments = modulesParcours(p).map((m) => ({ titre: m.titre, ...prog.statsLecons(p, m.lecons) }));
    const libres = p.tps.filter((t) => !p.lecons.some((l) => l.tps.includes(t.id)));
    if (libres.length) {
      const faits = libres.filter((t) => prog.tpFait(p.id, t.id)).length;
      segments.push({ titre: 'Projets', total: libres.length, faits, pourcentage: Math.round((faits / libres.length) * 100) });
    }
    etape = prog.prochaineEtape(p);
  } else {
    titre = 'Tout le programme';
    lien = '#/progression';
    segments = liste.map((x) => ({ titre: x.titre, couleur: x.couleur, ...prog.statsParcours(x) }));
    for (const x of liste) { etape = prog.prochaineEtape(x); if (etape) break; }
  }

  const total = segments.reduce((s, x) => s + x.total, 0);
  const faits = segments.reduce((s, x) => s + x.faits, 0);
  // Arrondi vers le bas : 100 % veut dire « tout est fait ».
  const pourcentage = total ? Math.floor((faits / total) * 100) : 0;

  cible.innerHTML = html`<div class="bande-interieur">
    <a class="bande-titre" href="${lien}"><strong>${pourcentage} %</strong><span>${titre}</span></a>
    <div class="bande-segments" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pourcentage}" aria-label="Progression : ${titre}">
      ${segments.map((s) => html`<span class="bande-segment" title="${s.titre} : ${s.faits} / ${s.total}" style="flex-grow:${s.total}${s.couleur ? `;--couleur:${s.couleur}` : ''}"><i style="width:${s.total ? (s.faits / s.total) * 100 : 0}%"></i></span>`)}
    </div>
    <span class="bande-compte">${faits} / ${total}</span>
    ${etape ? html`<a class="bande-suite" href="${etape.lien}"><span>${etape.titre}</span>${icone('fleche')}</a>` : html`<span class="bande-suite">Terminé ${icone('ok')}</span>`}
  </div>`.s;
}

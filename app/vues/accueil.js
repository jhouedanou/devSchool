import { html, brut, icone, pluriel } from '../util.js';
import { tousLesParcours } from '../donnees.js';
import * as prog from '../progression.js';
import { barre } from './commun.js';
import { blocCode } from '../markdown.js';

export async function vueAccueil(main) {
  const liste = await tousLesParcours();
  document.title = 'devSchool — JavaScript, Vue, Nuxt, React, Laravel';

  let etape = null;
  for (const p of liste) {
    const e = prog.prochaineEtape(p);
    if (e) { etape = { ...e, parcours: p }; break; }
  }
  const stats = liste.map((p) => prog.statsParcours(p));
  const total = stats.reduce((s, x) => s + x.total, 0);
  const faits = stats.reduce((s, x) => s + x.faits, 0);
  const global = total ? Math.round((faits / total) * 100) : 0;
  const commence = faits > 0;

  main.innerHTML = html`
  <section class="hero">
    <div class="hero-texte">
      <p class="surtitre">Parcours d'apprentissage</p>
      <h1>Apprends JavaScript et Vue, de zéro à avancé</h1>
      <p class="chapo">Des leçons en français facile avec des exemples à modifier, des quiz, des exercices qui se corrigent tout seuls et des projets. Suis l'ordre : JavaScript, Vue, puis Nuxt, React et Laravel. Le site marche sans internet.</p>
      <div class="hero-actions">
        ${etape ? html`<a class="bouton bouton-principal" href="${etape.lien}" style="--couleur:${etape.parcours.couleur};--sur-couleur:#0b0f14">
          ${icone('lecture')}${commence ? 'Continuer' : 'Commencer'} : ${etape.parcours.titre} — ${etape.titre}</a>` : html`<span class="pastille pastille-ok">${icone('ok')}Tous les parcours sont terminés</span>`}
        <a class="bouton" href="#/progression">${icone('etoile')}Ma progression</a>
      </div>
    </div>
    <div class="hero-progression">
      <p class="hero-pourcentage"><strong>${global}</strong>&nbsp;%</p>
      <p class="discret">de l'ensemble du programme</p>
      ${barre(global, 'Progression globale')}
      <p class="discret">${faits} / ${total} étapes</p>
    </div>
  </section>

  <section class="section">
    <h2>Les ${liste.length} parcours</h2>
    <ol class="grille-parcours">
      ${liste.map((p, i) => {
        const s = stats[i];
        return html`<li><a class="carte-parcours" href="#/${p.id}" style="--couleur:${p.couleur}">
          <span class="carte-ordre">${i + 1}</span>
          <div class="carte-parcours-tete">
            <h3>${p.titre}</h3>
            <span class="version">${p.version}</span>
          </div>
          <p>${p.description}</p>
          <p class="discret">${pluriel(s.lecons, 'leçon')} · ${pluriel(s.exercices, 'exercice')} · ${pluriel(s.tps, p.atelier ? 'projet' : 'TP', p.atelier ? 'projets' : 'TP')}</p>
          <div class="carte-parcours-progression">${barre(s.pourcentage, 'Progression ' + p.titre)}<span>${s.pourcentage} %</span></div>
        </a></li>`;
      })}
    </ol>
  </section>

  <section class="section">
    <h2>Comment ça marche</h2>
    <ol class="etapes">
      <li><span class="etape-icone">${icone('lecon')}</span><div><h3>Lis et essaie</h3><p>Change le code des exemples et regarde ce qui se passe.</p></div></li>
      <li><span class="etape-icone">${icone('quiz')}</span><div><h3>Fais le quiz</h3><p>Il faut 70 % pour le valider. Chaque réponse est expliquée.</p></div></li>
      <li><span class="etape-icone">${icone('code')}</span><div><h3>Code l'exercice</h3><p>Dans le navigateur. Des tests automatiques te disent ce qui marche.</p></div></li>
      <li><span class="etape-icone">${icone('tp')}</span><div><h3>Construis un projet</h3><p>Sur ta machine, dans ton éditeur, avec des tests qui te guident.</p></div></li>
    </ol>
  </section>

  <section class="section section-installation">
    <div>
      <h2>Travailler en local</h2>
      <p>Clone le dépôt une fois, puis lance le site. Les bibliothèques sont dedans : JavaScript, les exemples, les quiz et les exercices marchent sans internet. Les TP Vue, Nuxt, React et Laravel demandent une installation, une seule fois.</p>
      <ul class="liste-liens">
        ${liste.map((p) => html`<li><a href="#/${p.id}/installation" style="--couleur:${p.couleur}"><span class="point"></span>${p.atelier ? 'Projets' : 'Installer les TP'} ${p.titre}</a></li>`)}
      </ul>
    </div>
    <div>${brut(blocCode(`git clone https://github.com/jhouedanou/devSchool.git
cd devSchool
npm run dev        # le site sur http://localhost:8080 (rien à installer)

# Plus tard, pour les TP Vue :
cd tp/vue
npm install        # une seule fois, avec internet
npm test`, 'bash'))}</div>
  </section>`.s;
}

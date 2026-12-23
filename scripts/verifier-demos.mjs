// Exécute tous les exemples interactifs des leçons (```js demo, ```html demo, ```vue demo) dans Chromium.
// Un exemple marqué « erreur » (```js demo erreur) doit montrer une erreur. Les autres ne doivent pas.
// Usage : node scripts/verifier-demos.mjs [javascript vue] [--lecon=04-boucles]
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { demarrerServeur } from './serveur.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = resolve(fileURLToPath(new URL('..', import.meta.url)));
const { default: catalogue } = await import(pathToFileURL(join(RACINE, 'content/catalogue.js')));
const args = process.argv.slice(2);
const filtre = (args.find((a) => a.startsWith('--lecon=')) || '').split('=')[1];
const demandes = args.filter((a) => !a.startsWith('--'));
const montrer = args.includes('--montrer');

const serveur = await demarrerServeur(0);
const navigateur = await chromium.launch();
const page = await navigateur.newPage();
const externes = [];
page.on('request', (r) => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:|about:)/.test(r.url())) externes.push(r.url()); });
await page.goto(`http://127.0.0.1:${serveur.address().port}/`);

let total = 0;
let echecs = 0;
for (const id of demandes.length ? demandes : catalogue) {
  const p = (await import(pathToFileURL(join(RACINE, `content/${id}/index.js`)))).default;
  for (const l of p.lecons) {
    if (filtre && l.id !== filtre) continue;
    const resultats = await page.evaluate(async ({ id, lecon }) => {
      const { rendreMarkdown } = await import('/app/markdown.js');
      const { activerDemos } = await import('/app/demo.js');
      const md = await (await fetch(`content/${id}/lecons/${lecon}.md`)).text();
      const boite = document.createElement('div');
      document.body.replaceChildren(boite);
      const attendues = [...md.matchAll(/^```(js|html|vue) demo( erreur)?/gm)].map((m) => ({ type: m[1], erreur: !!m[2] }));
      rendreMarkdown(md, boite);
      const nettoyer = activerDemos(boite);
      const sorties = [];
      for (const [i, el] of [...boite.querySelectorAll('.demo')].entries()) {
        el.querySelector('[data-demo="lancer"]').click();
        const debut = Date.now();
        const etat = () => el.querySelector('.demo-etat').textContent;
        while (/^(Modifie|Exécution|Chargement)/.test(etat()) && Date.now() - debut < 12000) await new Promise((ok) => setTimeout(ok, 50));
        await new Promise((ok) => setTimeout(ok, attendues[i].type === 'js' ? 1300 : 500));
        const erreurs = [...el.querySelectorAll('.log-error, .log-warn')].map((x) => x.textContent);
        const logs = [...el.querySelectorAll('.log')].map((x) => x.textContent);
        const sortie = { ...attendues[i], etat: etat(), erreurs, logs };
        // Le mode pas à pas doit s'ouvrir sur chaque exemple JavaScript.
        const pas = el.querySelector('[data-demo="pas"]');
        if (pas) {
          pas.click();
          const depart = Date.now();
          while (!el.querySelector('.pas input') && Date.now() - depart < 9000) await new Promise((ok) => setTimeout(ok, 50));
          if (!el.querySelector('.pas input')) sortie.pasEchoue = etat();
        }
        sorties.push(sortie);
      }
      nettoyer();
      return sorties;
    }, { id, lecon: l.id });
    if (!resultats.length) continue;
    const mauvais = [];
    resultats.forEach((r, i) => {
      total++;
      const enErreur = r.erreurs.some((e) => !/Code pirate exécuté/.test(e)) || !/^(Résultat|Terminé|Arrêté après)/.test(r.etat);
      if (r.pasEchoue) { echecs++; mauvais.push(`#${i + 1} pas à pas : ${r.pasEchoue}`); }
      if (enErreur !== r.erreur) { echecs++; mauvais.push(`#${i + 1} (${r.type}) ${r.etat} ${r.erreurs.join(' | ')}`); }
      if (montrer) console.log(`--- ${l.id} #${i + 1}\n${r.logs.join('\n')}`);
    });
    console.log(`  ${mauvais.length ? '✗' : '✓'} ${id}/${l.id} (${resultats.length} exemples)`);
    mauvais.forEach((m) => console.log('      ' + m));
  }
}
await navigateur.close();
serveur.close();
if (externes.length) { echecs++; console.log('✗ Requêtes vers internet :', [...new Set(externes)]); }
console.log(`\n${echecs ? '✗' : '✓'} ${total} exemples, ${echecs} problème(s)`);
process.exit(echecs ? 1 : 0);

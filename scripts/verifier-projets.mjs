// Ouvre chaque projet JavaScript dans l'atelier, avec Chromium :
//   - la solution doit passer tous les tests, sans erreur dans la page ;
//   - le code de départ doit s'ouvrir sans erreur et rater au moins un test.
// Usage : node scripts/verifier-projets.mjs [01-juste-prix]
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { demarrerServeur } from './serveur.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = resolve(fileURLToPath(new URL('..', import.meta.url)));
const { default: parcours } = await import(pathToFileURL(join(RACINE, 'content/javascript/index.js')));
const demandes = process.argv.slice(2);

const serveur = await demarrerServeur(0);
const navigateur = await chromium.launch();
let echecs = 0;

for (const { id } of parcours.tps) {
  if (demandes.length && !demandes.includes(id)) continue;
  for (const version of ['solutions', 'exercices']) {
    const page = await navigateur.newPage();
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(`http://127.0.0.1:${serveur.address().port}/tp/javascript/atelier.html?projet=${id}&version=${version}`);
    await page.waitForFunction(() => window.__resultats, null, { timeout: 120000 });
    const r = await page.evaluate(() => window.__resultats);
    const rates = r.filter((x) => !x.ok);
    const bon = version === 'solutions' ? !rates.length && !erreurs.length : rates.length > 0 && !erreurs.length;
    if (!bon) echecs++;
    console.log(`  ${bon ? '✓' : '✗'} ${id} (${version}) : ${r.length - rates.length}/${r.length} tests`);
    if (!bon) {
      rates.forEach((x) => console.log(`      ${x.nom} → ${x.message.replace(/\n/g, ' | ')}`));
      [...new Set(erreurs)].slice(0, 5).forEach((e) => console.log('      page : ' + e));
    }
    await page.close();
  }
}
await navigateur.close();
serveur.close();
console.log(echecs ? `\n✗ ${echecs} problème(s)` : '\n✓ Tous les projets sont valides');
process.exit(echecs ? 1 : 0);

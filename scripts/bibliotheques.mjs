// Copie les bibliothèques du site dans app/vendor/ pour qu'il marche SANS internet.
// À lancer seulement pour changer une version : node scripts/bibliotheques.mjs (connexion nécessaire).
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSIONS = {
  marked: '15.0.12',
  '@highlightjs/cdn-assets': '11.11.1',
  codemirror: '5.65.16',
  vue: '3.5.44',
  '@vue/compiler-sfc': '3.5.44',
  'vue-router': '5.7.6',
  pinia: '4.1.1',
  react: '18.3.1',
  'react-dom': '18.3.1',
  '@babel/standalone': '7.28.4',
  '@fontsource-variable/inter': 'latest',
  '@fontsource-variable/jetbrains-mono': 'latest',
  esbuild: 'latest', // outil de conversion, pas embarqué
};

const CM = ['mode/javascript/javascript', 'mode/xml/xml', 'mode/css/css', 'mode/htmlmixed/htmlmixed', 'mode/jsx/jsx',
  'addon/edit/closebrackets', 'addon/edit/matchbrackets', 'addon/fold/xml-fold', 'addon/edit/closetag', 'addon/comment/comment'];

const RACINE = resolve(fileURLToPath(new URL('..', import.meta.url)));
const CIBLE = join(RACINE, 'app/vendor');
const tmp = await mkdtemp(join(tmpdir(), 'devschool-'));
const nm = (f) => join(tmp, 'node_modules', f);

try {
  await writeFile(join(tmp, 'package.json'), '{"private":true}');
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  console.log('Téléchargement depuis npm…');
  execFileSync(npm, ['install', '--no-audit', '--no-fund', ...Object.entries(VERSIONS).map(([n, v]) => `${n}@${v}`)],
    { cwd: tmp, stdio: 'inherit', shell: process.platform === 'win32' });

  await mkdir(join(CIBLE, 'polices'), { recursive: true });
  const copies = {
    'marked.min.js': 'marked/marked.min.js',
    'highlight.min.js': '@highlightjs/cdn-assets/highlight.min.js',
    'hljs-github-dark.css': '@highlightjs/cdn-assets/styles/github-dark.min.css',
    'codemirror.css': 'codemirror/lib/codemirror.css',
    'vue.global.js': 'vue/dist/vue.global.js',
    'vue-router.global.js': 'vue-router/dist/vue-router.global.js',
    'pinia.iife.js': 'pinia/dist/pinia.iife.js',
    'react.development.js': 'react/umd/react.development.js',
    'react-dom.development.js': 'react-dom/umd/react-dom.development.js',
    'babel.min.js': '@babel/standalone/babel.min.js',
    'polices/inter.woff2': '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
    'polices/jetbrains-mono.woff2': '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  };
  for (const [vers, depuis] of Object.entries(copies)) await copyFile(nm(depuis), join(CIBLE, vers));

  // CodeMirror et ses modules dans un seul fichier.
  // Les modules sont en UMD : sans « exports », ils utilisent la variable globale CodeMirror.
  const morceaux = await Promise.all(['lib/codemirror', ...CM].map((m) => readFile(nm(`codemirror/${m}.js`), 'utf8')));
  const esbuild = await import(new URL(`file://${nm('esbuild/lib/main.js')}`));
  const min = await esbuild.default.transform(morceaux.join('\n;\n'), { minify: true, legalComments: 'inline' });
  await writeFile(join(CIBLE, 'codemirror.min.js'), min.code);

  // Le compilateur .vue est un module ES : on en fait un script classique (window.VueSFC),
  // car une iframe isolée ne peut pas importer un module sans en-tête CORS.
  await esbuild.default.build({
    entryPoints: [nm('@vue/compiler-sfc/dist/compiler-sfc.esm-browser.js')],
    outfile: join(CIBLE, 'compiler-sfc.js'),
    bundle: true, format: 'iife', globalName: 'VueSFC', minify: true, legalComments: 'inline', logLevel: 'error',
  });

  const lignes = [];
  for (const nom of Object.keys(VERSIONS).filter((n) => n !== 'esbuild')) {
    const pkg = JSON.parse(await readFile(nm(`${nom}/package.json`), 'utf8'));
    lignes.push(`| ${nom} | ${pkg.version} | ${pkg.license} |`);
  }
  await writeFile(join(CIBLE, 'README.md'), `# Bibliothèques embarquées

Ces fichiers viennent de npm. Ils sont dans le dépôt pour que le site marche **sans internet**.
Ne les modifie pas à la main : change la version dans \`scripts/bibliotheques.mjs\`, puis lance \`npm run bibliotheques\`.

| Bibliothèque | Version | Licence |
|--------------|---------|---------|
${lignes.join('\n')}
`);
  console.log('✓ app/vendor/ est à jour');
} finally {
  await rm(tmp, { recursive: true, force: true });
}

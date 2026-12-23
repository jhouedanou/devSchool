// Petit serveur statique pour le développement : node scripts/serveur.mjs [port]
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../app/runner/api-simulee.js'; // ajoute creerApiSimulee()

const RACINE = resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

/** Lit le corps JSON d'une requête (ou undefined). */
export async function lireJson(req) {
  let texte = '';
  for await (const morceau of req) texte += morceau;
  try { return JSON.parse(texte); } catch { return undefined; }
}

/** Répond à /api/… avec la même API simulée que dans les leçons, mais par de vraies requêtes HTTP. */
export function creerRouteApi() {
  const api = globalThis.creerApiSimulee();
  return async (req, res) => {
    const r = api.traiter(req.method, req.url, await lireJson(req), req.headers);
    await new Promise((ok) => setTimeout(ok, r.latence ?? 200));
    res.writeHead(r.statut, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(r.statut === 204 ? undefined : JSON.stringify(r.corps));
  };
}

export function demarrerServeur(port = 0) {
  const repondreApi = creerRouteApi();
  const serveur = http.createServer(async (req, res) => {
    try {
      if (req.url.startsWith('/api/')) return await repondreApi(req, res);
      let chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (chemin.endsWith('/')) chemin += 'index.html';
      const fichier = normalize(join(RACINE, chemin));
      if (!fichier.startsWith(RACINE)) { res.writeHead(403).end(); return; }
      const s = await stat(fichier).catch(() => null);
      if (!s || !s.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('404'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[extname(fichier)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(await readFile(fichier));
    } catch (e) {
      res.writeHead(500).end(String(e));
    }
  });
  return new Promise((ok, ko) => {
    serveur.once('error', (e) => ko(e.code === 'EADDRINUSE' ? new Error(`Le port ${port} est déjà pris. Essaie : node scripts/serveur.mjs 3000`) : e));
    serveur.listen(port, '127.0.0.1', () => ok(serveur));
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2]) || 8080;
  try {
    await demarrerServeur(port);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
  console.log(`devSchool → http://localhost:${port}   (Ctrl + C pour arrêter)`);
}

import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { creerRouteApi } from '../../scripts/serveur.mjs'

// Répond sur /api/… pendant « npm run dev », sans internet (projet 08).
// Les fichiers de public/api/ (TP 05) passent avant.
const apiLocale = {
  name: 'api-locale',
  configureServer(serveur) {
    const repondre = creerRouteApi()
    serveur.middlewares.use((req, res, suivant) => {
      if (!req.url.startsWith('/api/') || req.url.includes('.json')) return suivant()
      repondre(req, res)
    })
  },
}

// « @tp » pointe vers le dossier de travail de l'élève (exercices/).
// Avec « --mode solution », il pointe vers les solutions (solutions/).
// Exemple : npm run solutions  ou  npm run dev:solutions
export default defineConfig(({ mode }) => {
  const dossier = mode === 'solution' ? './solutions' : './exercices'

  return {
    plugins: [vue(), apiLocale],
    resolve: {
      alias: {
        '@tp': fileURLToPath(new URL(dossier, import.meta.url)),
      },
    },
    test: {
      environment: 'happy-dom',
      include: ['tests/**/*.test.js'],
      restoreMocks: true,
      unstubGlobals: true,
    },
  }
})

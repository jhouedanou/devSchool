import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import '../../../app/runner/api-simulee.js' // la même API simulée que sur le site
import { apiProduits, ErreurApi } from '@tp/08-gestion-produits/services/api.js'
import { useProduitsStore } from '@tp/08-gestion-produits/stores/produits.js'
import GestionProduits from '@tp/08-gestion-produits/GestionProduits.vue'

let appels
let panne

// Avant chaque test : une API neuve et une Pinia neuve.
beforeEach(() => {
  setActivePinia(createPinia())
  panne = false
  const cible = {}
  appels = globalThis.installerApiSimulee(cible, { latence: 0 })
  vi.stubGlobal('fetch', async (url, options) => {
    if (panne) return new Response('{"message":"Panne"}', { status: 500 })
    return cible.fetch(url, options)
  })
})

const trouver = (w, nom) => w.findAll(`[data-test="${nom}"]`)
const noms = (w) => trouver(w, 'nom').map((x) => x.text())

async function monter() {
  const w = mount(GestionProduits, { global: { plugins: [createPinia()] } })
  await vi.waitFor(() => expect(trouver(w, 'produit').length).toBe(5))
  await flushPromises()
  return w
}

describe('services/api.js', () => {
  it('liste avec des filtres', async () => {
    const r = await apiProduits.lister({ q: 'jus', tri: 'nom', page: 1, limite: 5 })
    expect(r.total).toBe(2)
  })

  it('crée, modifie et supprime', async () => {
    const cree = await apiProduits.creer({ nom: 'Miel', prix: 3500 })
    expect(cree.id).toBe(25)
    expect((await apiProduits.modifier(25, { prix: 10 })).nom).toBe('Miel')
    expect(await apiProduits.supprimer(25)).toBeNull()
    expect(appels.map((a) => a.method)).toEqual(['POST', 'PATCH', 'DELETE'])
  })

  it('lève une ErreurApi avec les détails', async () => {
    const e = await apiProduits.creer({ nom: '', prix: 5 }).catch((x) => x)
    expect(e).toBeInstanceOf(ErreurApi)
    expect(e.statut).toBe(422)
    expect(e.erreurs.nom).toBe('Le nom est obligatoire.')
  })
})

describe('stores/produits.js', () => {
  it('charge une page', async () => {
    const store = useProduitsStore()
    const promesse = store.charger()
    expect(store.chargement).toBe(true)
    await promesse
    expect(store.chargement).toBe(false)
    expect(store.produits).toHaveLength(5)
    expect([store.total, store.pages]).toEqual([24, 5])
  })

  it('un nouveau filtre revient à la page 1, un changement de page la garde', async () => {
    const store = useProduitsStore()
    await store.filtrer({ page: 3 })
    expect(store.filtres.page).toBe(3)
    await store.filtrer({ tri: 'prix' })
    expect(store.filtres).toEqual({ q: '', tri: 'prix', page: 1, limite: 5 })
  })

  it('garde seulement la dernière demande', async () => {
    const store = useProduitsStore()
    const reponses = []
    vi.stubGlobal('fetch', (url, { signal }) => new Promise((ok, ko) => {
      signal.addEventListener('abort', () => ko(signal.reason))
      reponses.push(() => ok(Response.json({ donnees: [{ id: 1, nom: url }], total: 1, page: 1, pages: 1 })))
    }))
    const p1 = store.filtrer({ q: 'vieux' })
    const p2 = store.filtrer({ q: 'neuf' })
    reponses[1]()
    reponses[0]()
    await Promise.all([p1, p2])
    expect(store.produits[0].nom).toContain('q=neuf')
    expect(store.erreur).toBe('')
    expect(store.chargement).toBe(false)
  })

  it("signale une panne, puis l'efface après un rechargement", async () => {
    const store = useProduitsStore()
    panne = true
    await store.charger()
    expect(store.erreur).toBe('Impossible de charger les produits')
    expect(store.chargement).toBe(false)
    panne = false
    await store.charger()
    expect(store.erreur).toBe('')
  })

  it('supprime tout de suite, et remet la ligne en cas de panne', async () => {
    const store = useProduitsStore()
    await store.charger()
    const ids = () => store.produits.map((p) => p.id)
    const [premier, ...reste] = ids()

    const p = store.supprimer(premier)
    expect(ids()).toEqual(reste) // avant la réponse du serveur
    await p
    panne = true
    await store.supprimer(reste[0])
    expect(ids()).toEqual(reste)
    expect(store.erreur).toBe('Suppression impossible')
  })

  it('change le prix tout de suite, et revient en cas de panne', async () => {
    const store = useProduitsStore()
    await store.charger()
    const { id, prix } = store.produits[0]
    const p = store.changerPrix(id, 42)
    expect(store.produits[0].prix).toBe(42)
    await p
    panne = true
    await store.changerPrix(id, 99)
    expect(store.produits[0].prix).toBe(42)
    expect(store.erreur).toBe('Modification impossible')
    expect(prix).not.toBe(42)
  })
})

describe('GestionProduits.vue', () => {
  it('affiche les produits et la pagination', async () => {
    const w = await monter()
    expect(w.get('[data-test="page"]').text()).toBe('Page 1 / 5')
    expect(w.get('[data-test="precedent"]').attributes('disabled')).toBeDefined()
    await w.get('[data-test="suivant"]').trigger('click')
    await vi.waitFor(() => expect(w.get('[data-test="page"]').text()).toBe('Page 2 / 5'))
  })

  it('attend la fin de la frappe avant de chercher', async () => {
    const w = await monter()
    const avant = appels.length
    for (const mot of ['j', 'ju', 'jus']) await w.get('[data-test="recherche"]').setValue(mot)
    await vi.waitFor(() => expect(noms(w)).toEqual(['Jus de bissap', 'Jus de gingembre']))
    expect(appels.length - avant).toBe(1)
  })

  it('trie par prix', async () => {
    const w = await monter()
    await w.get('[data-test="tri"]').setValue('-prix')
    await vi.waitFor(() => expect(noms(w)[0]).toBe('Casque audio'))
  })

  it('affiche « Aucun produit »', async () => {
    const w = await monter()
    await w.get('[data-test="recherche"]').setValue('zzz')
    await vi.waitFor(() => expect(w.find('[data-test="vide"]').exists()).toBe(true))
  })

  it('affiche une panne et permet de réessayer', async () => {
    const w = await monter()
    panne = true
    await w.get('[data-test="suivant"]').trigger('click')
    await vi.waitFor(() => expect(w.get('[data-test="erreur"]').text()).toContain('Impossible de charger les produits'))
    panne = false
    await w.get('[data-test="reessayer"]').trigger('click')
    await vi.waitFor(() => expect(w.find('[data-test="erreur"]').exists()).toBe(false))
  })

  it('refuse un prix incorrect sans appeler le serveur', async () => {
    const w = await monter()
    const champ = w.findAll('[data-test="prix"]')[0]
    const ancien = champ.element.value
    const avant = appels.length
    champ.element.value = '-5'
    await champ.trigger('change')
    expect(champ.element.value).toBe(ancien)
    expect(appels.length).toBe(avant)
  })

  it('crée un produit, puis vide le formulaire', async () => {
    const w = await monter()
    await w.get('[data-test="champ-nom"]').setValue('Aaa premier')
    await w.get('[data-test="champ-prix"]').setValue('900')
    await w.get('[data-test="formulaire"]').trigger('submit')
    await vi.waitFor(() => expect(noms(w)[0]).toBe('Aaa premier'))
    await flushPromises()
    expect(w.get('[data-test="champ-nom"]').element.value).toBe('')
  })

  it('affiche les erreurs du serveur sous chaque champ', async () => {
    const w = await monter()
    await w.get('[data-test="champ-prix"]').setValue('-1')
    await w.get('[data-test="formulaire"]').trigger('submit')
    await vi.waitFor(() => expect(w.get('[data-test="erreur-nom"]').text()).toBe('Le nom est obligatoire.'))
    expect(w.get('[data-test="erreur-prix"]').text()).toBe('Le prix doit être un nombre positif.')
    expect(w.get('[data-test="creer"]').attributes('disabled')).toBeUndefined()
  })
})

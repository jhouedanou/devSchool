import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { isReactive } from 'vue'
import { useTableau } from '@tp/09-tableau-rapide/useTableau.js'
import TableauRapide from '@tp/09-tableau-rapide/TableauRapide.vue'

const petites = () => [
  { id: 1, nom: 'Zoé Yapi', ville: 'Man', montant: 300 },
  { id: 2, nom: 'Élise Koné', ville: 'Bouaké', montant: 100 },
  { id: 3, nom: 'Awa Koné', ville: 'Abidjan', montant: 200 },
]

const VILLES = ['Abidjan', 'Bouaké', 'Daloa', 'Korhogo', 'Man']
const creerLignes = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, nom: `Client ${i + 1}`, ville: VILLES[i % 5], montant: (i * 37) % 1000 }))

const ids = (t) => t.resultats.value.map((l) => l.id)

describe('useTableau', () => {
  it('cherche dans le nom et la ville, sans accents ni majuscules', () => {
    const t = useTableau(petites())
    t.recherche.value = 'KONE'
    expect(ids(t).toSorted()).toEqual([2, 3])
    t.recherche.value = ' bouake '
    expect(ids(t)).toEqual([2])
  })

  it('trie, puis inverse le sens', () => {
    const t = useTableau(petites())
    t.trierPar('montant')
    expect(ids(t)).toEqual([2, 3, 1])
    t.trierPar('montant')
    expect(ids(t)).toEqual([1, 3, 2])
    t.trierPar('nom') // autre colonne : croissant, avec les accents bien rangés
    expect(ids(t)).toEqual([3, 2, 1])
  })

  it('calcule le total des lignes trouvées', () => {
    const t = useTableau(petites())
    expect(t.total.value).toBe(600)
    t.recherche.value = 'koné'
    expect(t.total.value).toBe(300)
  })

  it('modifie une seule ligne, sans toucher aux autres ni aux données de départ', () => {
    const depart = petites()
    const t = useTableau(depart)
    const [un, deux] = t.lignes.value
    t.modifier(1, { montant: 999 })
    expect(t.lignes.value[0]).toEqual({ ...un, montant: 999 })
    expect(t.lignes.value[1]).toBe(deux) // le même objet
    expect(depart[0].montant).toBe(300)
  })

  it('utilise shallowRef : les lignes ne sont pas rendues réactives une par une', () => {
    const t = useTableau(petites())
    expect(isReactive(t.lignes.value)).toBe(false)
    expect(isReactive(t.resultats.value[0])).toBe(false)
  })

  it('reste rapide avec 50 000 lignes', () => {
    const t = useTableau(creerLignes(50_000))
    t.recherche.value = 'client'
    expect(t.resultats.value).toHaveLength(50_000)
    const debut = performance.now()
    for (const mot of ['b', 'bo', 'bou', 'boua', 'bouak', 'bouake']) {
      t.recherche.value = mot
      expect(t.resultats.value.length).toBeGreaterThan(0)
    }
    expect(performance.now() - debut).toBeLessThan(1500)
    expect(t.resultats.value).toHaveLength(10_000)
  })
})

describe('TableauRapide', () => {
  const monter = (n = 50_000) => mount(TableauRapide, { props: { donnees: creerLignes(n) } })
  const lignes = (w) => w.findAll('[data-test="ligne"]')
  const premiereCellule = (l) => l.get('[role="cell"]').text()

  it('met peu de lignes dans la page, mais réserve toute la hauteur', () => {
    const w = monter()
    expect(lignes(w).length).toBeGreaterThan(11)
    expect(lignes(w).length).toBeLessThan(40)
    expect(w.get('[data-test="espace"]').attributes('style')).toContain('height: 1800000px')
    expect(w.get('[data-test="compte"]').text()).toBe('50000 lignes')
  })

  it('affiche les bonnes lignes après un défilement', async () => {
    const w = monter()
    const cadre = w.get('[data-test="cadre"]')
    cadre.element.scrollTop = 36_000 // 1 000 lignes plus bas
    await cadre.trigger('scroll')
    const numeros = lignes(w).map((l) => Number(premiereCellule(l)))
    expect(numeros[0]).toBe(996) // 1001 moins la marge de 5
    expect(numeros).toContain(1012)
    expect(w.html()).toContain('translateY(35820px)')
  })

  it('trie avec un clic sur le titre, et le dit avec aria-sort', async () => {
    const w = monter(100)
    const colonne = w.get('[data-test="colonne-montant"]')
    await colonne.get('button').trigger('click')
    expect(colonne.attributes('aria-sort')).toBe('ascending')
    await colonne.get('button').trigger('click')
    expect(colonne.attributes('aria-sort')).toBe('descending')
    expect(w.get('[data-test="colonne-nom"]').attributes('aria-sort')).toBe('none')
    expect(premiereCellule(lignes(w)[0])).toBe('28') // 27 × 37 = 999
  })

  it('revient en haut quand on cherche', async () => {
    const w = monter()
    const cadre = w.get('[data-test="cadre"]')
    cadre.element.scrollTop = 900_000
    await cadre.trigger('scroll')
    await w.get('[data-test="recherche"]').setValue('daloa')
    expect(w.get('[data-test="compte"]').text()).toBe('10000 lignes')
    await w.vm.$nextTick()
    expect(premiereCellule(lignes(w)[0])).toBe('3')
  })
})

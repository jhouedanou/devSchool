<script setup>
import TableauRapide from '@tp/09-tableau-rapide/TableauRapide.vue'

const PRENOMS = ['Awa', 'Yao', 'Élise', 'Koffi', 'Mariam', 'Séraphin', 'Zoé']
const NOMS = ['Koné', 'Kouassi', 'Traoré', 'Diallo', 'Yapi']
const VILLES = ['Abidjan', 'Bouaké', 'Daloa', 'Korhogo', 'Man', 'San-Pédro']

const donnees = Array.from({ length: 50_000 }, (_, i) => ({
  id: i + 1,
  nom: `${PRENOMS[i % 7]} ${NOMS[i % 5]} ${i + 1}`,
  ville: VILLES[(i * 5) % 6],
  montant: ((i * 7919) % 500) * 100,
}))
</script>

<template>
  <TableauRapide :donnees="donnees" />
</template>

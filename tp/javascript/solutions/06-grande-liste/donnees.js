// Fabrique 20 000 clients, toujours les mêmes.
const PRENOMS = ['Awa', 'Yao', 'Fatou', 'Koffi', 'Aminata', 'Kouamé', 'Mariam', 'Ibrahim', 'Adjoua', 'Séraphin']
const NOMS = ['Koné', 'Kouassi', 'Traoré', 'Diallo', 'Bamba', 'Ouattara', 'Yapi', 'Mensah', 'Zadi', 'Touré']
const VILLES = ['Abidjan', 'Bouaké', 'Daloa', 'Korhogo', 'San-Pédro', 'Yamoussoukro', 'Man', 'Gagnoa']

export function creerClients(n = 20000) {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    nom: `${PRENOMS[i % 10]} ${NOMS[Math.floor(i / 10) % 10]} ${i + 1}`,
    ville: VILLES[(i * 7) % 8],
  }))
}

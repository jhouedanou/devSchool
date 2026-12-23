const BASES = 'Les bases';
const DONNEES = 'Manipuler des données';
const NAVIGATEUR = 'La page web';
const MODERNE = 'JavaScript moderne';
const AVANCE = 'API, optimisation et tests';

export default {
  id: 'javascript',
  titre: 'JavaScript',
  version: 'ES2025',
  couleur: '#e8c51c',
  atelier: 'tp/javascript/atelier.html', // projets sans installation, testés dans le navigateur
  description:
    "Pars de zéro : variables, conditions, boucles, fonctions. Puis la page web, l'asynchrone, les API et l'optimisation.",
  objectifs: [
    'Écrire un programme avec des variables, des conditions, des boucles et des fonctions.',
    'Transformer des tableaux et des objets sans abîmer les données de départ.',
    "Rendre une page vivante : événements, formulaires, sauvegarde dans le navigateur.",
    'Comprendre les closures, les classes, les modules et async / await.',
    "Appeler une API : lire, créer, modifier, supprimer, gérer les erreurs et l'annulation.",
    'Mesurer puis accélérer ton code, et le protéger avec des tests.',
  ],
  lecons: [
    { id: '01-demarrer', module: BASES, titre: 'Ton premier programme', duree: 15, resume: 'Où écrire du JavaScript, afficher un message et lire une erreur.', exercices: ['01-bonjour'] },
    { id: '02-variables', module: BASES, titre: 'Variables et types', duree: 25, resume: 'Ranger une valeur avec const et let, et connaître les types de base.', exercices: ['02-fiche-produit'] },
    { id: '03-conditions', module: BASES, titre: 'Opérateurs et conditions', duree: 30, resume: 'Comparer des valeurs et choisir quoi faire avec if, le ternaire, && et ??.', exercices: ['03-tarif-transport'] },
    { id: '04-boucles', module: BASES, titre: 'Les boucles', duree: 25, resume: 'Répéter une action avec for, while et for…of.', exercices: ['04-boucles'] },
    { id: '05-fonctions', module: BASES, titre: 'Les fonctions', duree: 30, resume: 'Donner un nom à un morceau de code, avec des paramètres et un retour.', exercices: ['05-fonctions'], tps: ['01-juste-prix'] },

    { id: '06-tableaux', module: DONNEES, titre: 'Les tableaux', duree: 25, resume: 'Créer une liste, lire, ajouter et enlever des éléments.', exercices: ['06-file-attente'] },
    { id: '07-methodes-tableaux', module: DONNEES, titre: 'map, filter, reduce et compagnie', duree: 35, resume: 'Transformer, filtrer, chercher, trier et résumer une liste.', exercices: ['07-catalogue', '07-statistiques'] },
    { id: '08-objets', module: DONNEES, titre: 'Les objets', duree: 30, resume: "Regrouper des informations liées, parcourir un objet, utiliser Map et Set.", exercices: ['08-repertoire'] },
    { id: '09-textes-nombres-dates', module: DONNEES, titre: 'Textes, nombres et dates', duree: 30, resume: 'Nettoyer un texte, arrondir un nombre, afficher un prix et une date.', exercices: ['09-formatage'] },
    { id: '10-copies', module: DONNEES, titre: 'Déstructuration, spread et copies', duree: 30, resume: 'Extraire des valeurs et modifier des données sans abîmer l\'original.', exercices: ['10-panier-immuable'], tps: ['02-caisse-restaurant'] },

    { id: '11-dom', module: NAVIGATEUR, titre: 'Lire et modifier la page', duree: 30, resume: 'Trouver un élément, changer son texte, ses classes, et créer du HTML.', exercices: ['11-afficher-produits'] },
    { id: '12-evenements', module: NAVIGATEUR, titre: 'Événements et formulaires', duree: 35, resume: 'Réagir aux clics et au clavier, lire et valider un formulaire.', exercices: ['12-compteur-dom', '12-formulaire'] },
    { id: '13-json-stockage-erreurs', module: NAVIGATEUR, titre: 'JSON, sauvegarde et erreurs', duree: 30, resume: 'Garder des données dans le navigateur et attraper les erreurs.', exercices: ['13-preferences'], tps: ['03-liste-de-courses'] },

    { id: '14-portee-closures', module: MODERNE, titre: 'Portée, closures et this', duree: 35, resume: 'Comprendre où vit une variable et comment une fonction garde une mémoire.', exercices: ['14-compteur-prive'] },
    { id: '15-classes-modules', module: MODERNE, titre: 'Classes et modules', duree: 35, resume: 'Fabriquer des objets avec une classe et découper son code en fichiers.', exercices: ['15-compte-bancaire'], tps: ['04-jeu-memory'] },
    { id: '16-asynchrone', module: MODERNE, titre: 'Promesses et async / await', duree: 40, resume: "Attendre un résultat sans bloquer la page.", exercices: ['16-promesses'] },

    { id: '17-api-fetch', module: AVANCE, titre: 'Appeler une API avec fetch', duree: 45, resume: 'Lire, créer, modifier et supprimer des données sur un serveur.', exercices: ['17-client-api'] },
    { id: '18-api-avancee', module: AVANCE, titre: 'API : cas réels', duree: 45, resume: 'Annuler, réessayer, paginer, mettre en cache et envoyer un jeton.', exercices: ['18-reessayer', '18-cache-api'], tps: ['05-boutique-api'] },
    { id: '19-optimisation', module: AVANCE, titre: 'Optimiser son code', duree: 45, resume: 'Mesurer, choisir la bonne structure, limiter le travail et ménager le DOM.', exercices: ['19-debounce', '19-memoiser'], tps: ['06-grande-liste'] },
    { id: '20-tests', module: AVANCE, titre: 'Tester son code', duree: 35, resume: 'Écrire des tests clairs, avec node --test puis Vitest.', exercices: ['20-mini-testeur'] },
  ],
  tps: [
    { id: '01-juste-prix', projet: true, titre: 'Le juste prix', duree: 45, niveau: 1, resume: "Un jeu : trouver un prix caché. L'écran est prêt, tu écris les règles du jeu." },
    { id: '02-caisse-restaurant', projet: true, titre: 'Caisse de restaurant', duree: 75, niveau: 1, resume: 'Commande, totaux, remise, TVA et ticket : tout avec des tableaux et des objets.' },
    { id: '03-liste-de-courses', projet: true, titre: 'Liste de courses', duree: 90, niveau: 2, resume: 'Une vraie petite application : ajouter, cocher, filtrer, et retrouver sa liste après rechargement.' },
    { id: '04-jeu-memory', projet: true, titre: 'Jeu de memory', duree: 90, niveau: 2, resume: 'Une classe pour les règles, un module pour l\'écran, et un délai avant de cacher les cartes.' },
    { id: '05-boutique-api', projet: true, titre: 'Boutique connectée à une API', duree: 120, niveau: 3, resume: 'Recherche, pages, ajout, suppression et messages d\'erreur avec une API locale.' },
    { id: '06-grande-liste', projet: true, titre: '20 000 lignes sans ralentir', duree: 120, niveau: 3, resume: 'Index de recherche, debounce et liste virtuelle : la page reste fluide.' },
  ],
};

/**
 * Champs, choix et exemples des trois formulaires.
 *
 * Aucun champ ne demande le portrait d'un élève : on décrit un besoin ou un obstacle, jamais
 * une personne (cadre des usages de l'IA de la DGEO, février 2026).
 */

import { CADRES } from './instructions.js';

const NIVEAUX_FLS = ['Débutant (A1-A2)', 'Intermédiaire (A2-B1)', 'Avancé (B1-B2)', 'Niveau inconnu'];

export const CHOIX = {
  cadres: Object.keys(CADRES),
  oral: NIVEAUX_FLS,
  ecrit: ['Grand débutant (A1.1-A1.2)', ...NIVEAUX_FLS],
  supports: [
    'Texte raccourci et annoté',
    'Lexique illustré, images décrites en mots',
    'Consignes dites, montrées ou enregistrées',
    'Phrases modèles à compléter',
    'Questions transformées (choix multiples, vrai ou faux, relier)',
    'Outils pour décrire, expliquer, justifier',
  ],
  langues: [
    'Albanais', 'Allemand', 'Anglais', 'Arabe', 'Bosniaque', 'Bulgare', 'Chinois (mandarin)', 'Croate',
    'Dari', 'Espagnol', 'Italien', 'Kurde', 'Pachto', 'Persan (Iran)', 'Polonais', 'Portugais',
    'Roumain', 'Russe', 'Serbe', 'Somali', 'Tamoul', 'Thaï', 'Tigrigna', 'Turc', 'Ukrainien', 'Vietnamien',
  ],
  durees: ['20 à 30 minutes', '1 période (45 minutes)', '2 périodes', 'Plusieurs moments dans la semaine'],
  demarches: [
    'Enseignement explicite : montrer, s’exercer ensemble, puis seul',
    'Recherche : partir d’une question ou d’un problème',
    'Jeu, exploration et manipulation',
    'Travail coopératif',
  ],
  besoins: [
    'Lire demande beaucoup d’effort à certains élèves',
    'Écrire à la main demande beaucoup d’effort',
    'L’attention est difficile à maintenir',
    'Des élèves découvrent le français',
    'Des repères stables sont nécessaires (étapes, temps)',
    'Des élèves terminent vite et peuvent aller plus loin',
    'Prendre la parole devant les autres est difficile',
  ],
  universels: [
    'Consigne dite, montrée et affichée en images',
    'Notion montrée avec du matériel et un code couleur stable',
    'Texte aussi lu à voix haute ou enregistré',
    'Réponse dite, montrée, dessinée ou écrite',
    'Travail seul ou à deux, au choix',
    'Étapes et temps restant visibles',
    'Coin calme et casques antibruit ouverts à tous',
    'Boîte à outils en libre accès (lexique, exemple, matériel)',
  ],
  problemes: [
    'Des élèves entrent difficilement dans la tâche',
    'Des élèves ne finissent pas dans le temps prévu',
    'La consigne est mal comprise',
    'L’attention baisse avant la fin',
    'Des élèves ont du mal à travailler seuls',
    'Le travail mesure surtout la lecture ou l’écriture',
    'Des élèves n’arrivent pas à choisir, ou copient le choix des autres',
    'Des élèves s’ennuient ou terminent très vite',
  ],
  moyens: ['Pas de tablettes ni d’ordinateurs', 'Pas de projection', 'Peu de place pour bouger', 'Un seul adulte en classe'],
  options: [
    'Étapes numérotées',
    'Exemple résolu en amorce',
    'Matériel à manipuler ou support visuel',
    'Choix de la forme de la réponse',
    'Travail à deux',
    'Prolongement ouvert pour aller plus loin',
  ],
  types: ['Travail significatif (TS)', 'Élément de travail assimilé (ETA)', 'Évaluation formative'],
  temps: ['20 minutes', '30 minutes', '45 minutes', '1 période et demie', '2 périodes'],
  obstacles: [
    { label: 'Lire et comprendre la consigne', items: [
      'Déchiffrer prend presque toute l’énergie',
      'Une consigne longue ou double n’est pas comprise',
      'L’information utile est difficile à repérer dans la page',
    ] },
    { label: 'Écrire et faire les gestes', items: [
      'Écrire à la main est lent ou peu lisible',
      'Copier prend le temps prévu pour réfléchir',
      'Tracer, découper ou manier la règle est difficile',
    ] },
    { label: 'Se concentrer, se souvenir, s’organiser', items: [
      'L’attention baisse avant la fin',
      'Commencer ou passer d’un exercice à l’autre est difficile',
      'Le temps prévu ne suffit pas',
    ] },
    { label: 'S’exprimer et oser', items: [
      'Dire la réponse est plus facile que l’écrire',
      'Le français de l’école est encore en apprentissage',
      'La situation d’évaluation inquiète au point de bloquer',
    ] },
  ],
};

/** Valeur de départ de chaque champ, par module : elle sert aussi à « Effacer ». */
const COMMUN = { source: '', niveau: '', discipline: '', codes: [], attentes: '', contraintes: '' };
export const CHAMPS = {
  'concevoir-seance': { ...COMMUN, sujet: '', duree: '', demarche: '', besoins: [], besoinAutre: '', universels: [] },
  'relire-seance': { ...COMMUN, problemes: [], problemeAutre: '', moyens: [], moyenAutre: '' },
  allophone: { ...COMMUN, cadre: '', niveau_oral: '', niveau_ecrit: '', langue: '', langueAutre: '', supports: [] },
  differencier: { ...COMMUN, but: '', options: [] },
  'amenager-evaluation': { ...COMMUN, type: 'Travail significatif (TS)', cible: '', obstacles: [], obstacleAutre: '', decides: '', temps: '', annonce: true },
};

export const EXEMPLES = {
  'concevoir-seance': {
    sujet: "Les états de l'eau : glace, eau liquide, vapeur",
    source: "Idée de départ : la buée sur la vitre le matin. J'ai des glaçons, un bocal en verre, une bouilloire que je suis seul·e à manipuler, et un schéma muet à légender.",
    niveau: '5P', discipline: 'Sciences de la nature', codes: ['MSN 26'],
    attentes: "Nommer les trois états de l'eau et dire ce qui fait passer de l'un à l'autre.",
    duree: '2 périodes', demarche: 'Recherche : partir d’une question ou d’un problème',
    besoins: ['Lire demande beaucoup d’effort à certains élèves', 'L’attention est difficile à maintenir'],
    universels: ['Réponse dite, montrée, dessinée ou écrite', 'Étapes et temps restant visibles'],
  },
  'relire-seance': {
    source: "Séance sur la digestion, 45 minutes. Les élèves lisent seuls un texte documentaire d'une page, puis répondent par écrit à dix questions. Le texte est distribué et projeté. Je corrige à la fin avec toute la classe. Objectif : expliquer le trajet des aliments dans le corps.",
    niveau: '7P', discipline: 'Sciences de la nature', codes: ['MSN 27'],
    attentes: "Expliquer le trajet des aliments et le rôle des principaux organes.",
    problemes: ['L’attention baisse avant la fin', 'Le travail mesure surtout la lecture ou l’écriture'],
    moyens: ['Pas de tablettes ni d’ordinateurs'],
  },
  allophone: {
    cadre: 'Classe ordinaire',
    source: "Séance de sciences sur le cycle de l'eau. Les élèves observent un schéma (mer, nuages, montagne, rivière), lisent un texte de dix lignes, légendent le schéma avec les mots évaporation, condensation, précipitations et ruissellement, puis expliquent en trois phrases le trajet d'une goutte d'eau.",
    niveau: '6P', discipline: 'Sciences de la nature', codes: ['MSN 26'],
    attentes: "Nommer les étapes du cycle de l'eau et les remettre dans l'ordre.",
    niveau_oral: 'Débutant (A1-A2)', niveau_ecrit: 'Débutant (A1-A2)', langue: 'Portugais',
    supports: ['Lexique illustré, images décrites en mots', 'Phrases modèles à compléter'],
  },
  differencier: {
    source: "Lis le texte documentaire sur la marmotte. Réponds aux quatre questions par des phrases complètes et justifie chaque réponse avec un passage du texte.",
    niveau: '5P', discipline: 'Français', codes: ['L1 21'],
    attentes: "Trouver une information écrite dans le texte et montrer où elle se trouve.",
    but: "Repérer des informations explicites dans un texte documentaire.",
    options: ['Étapes numérotées', 'Prolongement ouvert pour aller plus loin'],
  },
  'amenager-evaluation': {
    source: "TS de mathématiques : problèmes additifs et multiplicatifs (12 points)\n\nExercice 1 (4 points). Lis l'énoncé, recopie la question, puis résous.\nUne classe de 21 élèves part en course d'école. Le billet de train coûte 8 francs par élève et l'entrée du musée 5 francs par élève. Combien la classe paie-t-elle en tout ?\n\nExercice 2 (4 points). Un carton contient 6 boîtes de 12 craies. On utilise 17 craies. Combien en reste-t-il ?\n\nExercice 3 (4 points). Dessine un schéma soigné, puis réponds par une phrase.\nLéa a 45 francs. Elle achète 3 livres à 9 francs. Combien lui reste-t-il ?",
    niveau: '6P', discipline: 'Mathématiques', codes: ['MSN 23'],
    attentes: "Choisir les bonnes opérations dans un problème à deux étapes et vérifier la vraisemblance du résultat.",
    type: 'Travail significatif (TS)', cible: "Résoudre un problème à deux étapes en choisissant les bonnes opérations.",
    obstacles: ['Déchiffrer prend presque toute l’énergie', 'Copier prend le temps prévu pour réfléchir'],
    decides: 'Consignes lues à voix haute pour toute la classe', temps: '45 minutes', annonce: true,
  },
};

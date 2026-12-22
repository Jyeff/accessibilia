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
const COMMUN = { source: '', niveau: '', discipline: '', codes: [], contraintes: '' };
export const CHAMPS = {
  'concevoir-seance': { ...COMMUN, attentes: '', sujet: '', duree: '', dureeAutre: '', demarche: '', besoins: [], besoinAutre: '', universels: [] },
  'relire-seance': { ...COMMUN, attentes: '', problemes: [], problemeAutre: '', moyens: [], moyenAutre: '' },
  allophone: { ...COMMUN, attentes: '', cadre: '', niveau_oral: '', niveau_ecrit: '', langue: '', langueAutre: '', supports: [] },
  differencier: { ...COMMUN, but: '', options: [] },
  'amenager-evaluation': { ...COMMUN, type: 'Travail significatif (TS)', cible: '', obstacles: [], obstacleAutre: '', decides: '', temps: '', annonce: true },
};

export const EXEMPLES = {
  'concevoir-seance': {
    sujet: "En quoi est-ce fait ? Trier des objets de la classe selon leur matière",
    source: "J'ai une caisse d'objets à toucher : cailloux, cuillère en bois, cuillère en métal, gobelet en plastique, chutes de tissu, feuille de papier. Je pense à des cerceaux au sol pour les tris, par groupes de quatre. J'aimerais garder une trace sans écrit.",
    niveau: '2P', discipline: 'Sciences de la nature', codes: ['MSN 16'],
    attentes: "Regrouper des objets faits de la même matière et dire ce qui les rassemble.",
    duree: '1 période (45 minutes)',
    demarche: 'Jeu, exploration et manipulation',
    besoins: ['Des élèves découvrent le français', 'L’attention est difficile à maintenir'],
    universels: ['Consigne dite, montrée et affichée en images', 'Réponse dite, montrée, dessinée ou écrite'],
  },
  'relire-seance': {
    source: "Séance de géographie, une période. Les élèves lisent seuls un texte d'une page sur le trajet du lait, de la ferme au magasin. Ils situent ensuite la ferme, la laiterie et le magasin sur un plan de la région en noir et blanc, puis expliquent en cinq phrases pourquoi chaque lieu se trouve à cet endroit. La mise en commun se fait à l'oral dans les cinq dernières minutes.",
    niveau: '6P', discipline: 'Géographie', codes: ['SHS 21'],
    attentes: "Situer un lieu de production et un lieu de distribution, et donner une raison de leur emplacement.",
    problemes: ['Le travail mesure surtout la lecture ou l’écriture', 'Des élèves ont du mal à travailler seuls'],
    moyens: ['Pas de tablettes ni d’ordinateurs'],
  },
  allophone: {
    cadre: 'Classe ordinaire',
    source: "Séance d'histoire sur une maison romaine. Les élèves observent quatre images (cour intérieure, cuisine, mosaïque, chauffage par le sol), lisent un texte documentaire de quinze lignes, puis complètent un tableau : ce qui a changé, ce qui existe encore. Ils comparent en trois phrases cette maison et un logement actuel.",
    niveau: '6P', discipline: 'Histoire', codes: ['SHS 22'],
    attentes: "Citer un élément de la vie quotidienne qui a changé depuis l'époque romaine, et un qui est resté.",
    niveau_oral: 'Intermédiaire (A2-B1)',
    niveau_ecrit: 'Débutant (A1-A2)',
    langue: 'Albanais',
    supports: ['Texte raccourci et annoté', 'Outils pour décrire, expliquer, justifier'],
  },
  differencier: {
    source: "Notre classe expose ses dessins dans le couloir. Écris une carte pour inviter ta famille. Dis ce que l'on pourra voir, quel jour, à quelle heure et à quel endroit. N'oublie pas de saluer et de signer. Relis-toi avant de recopier au propre.",
    niveau: '4P', discipline: 'Français', codes: ['L1 11-12'],
    but: "Écrire en phrases correctes une courte invitation, avec les informations utiles à la personne qui la reçoit.",
    options: ['Exemple résolu en amorce', 'Étapes numérotées'],
  },
  'amenager-evaluation': {
    source: "TS de mathématiques : problèmes additifs et soustractifs\n\nPour chaque problème, écris ton calcul, puis réponds par une phrase.\n\nProblème 1. Il y a 24 élèves dans le bus. À l'arrêt suivant, 13 élèves montent. Combien d'élèves y a-t-il maintenant dans le bus ?\n\nProblème 2. La bibliothèque de la classe contient 38 livres. Les élèves en empruntent 15. Combien de livres reste-t-il ?\n\nProblème 3. Avant la récréation, Samira a 12 billes. Après la récréation, elle en a 18. Combien de billes a-t-elle gagnées ?",
    niveau: '4P', discipline: 'Mathématiques', codes: ['MSN 13'],
    type: 'Travail significatif (TS)',
    cible: "Choisir entre addition et soustraction et écrire le calcul qui correspond au problème.",
    obstacles: ['Déchiffrer prend presque toute l’énergie', 'L’attention baisse avant la fin'],
    decides: "Énoncés lus à voix haute pour toute la classe, passation en deux moments",
    temps: '45 minutes',
    annonce: true,
  },
};

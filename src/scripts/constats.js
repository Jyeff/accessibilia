/**
 * Points à contrôler, affichés avec la réponse collée. Les premiers sont constatés dans le
 * texte ; les autres sont des rappels propres au module. La réponse n'est jamais modifiée.
 */

/** Sigles et niveaux d'un autre système scolaire : signe que l'IA a quitté le cadre vaudois. */
const HORS_VAUD = /\b(PAP|PPS|PPRE|AESH|ULIS|SEGPA|CASNAV|UPE2A|EANA|MDPH|Éduscol|Eduscol|CE1|CE2|CM1|CM2|LPI|soixante-dix|quatre-vingts?|quatre-vingt-dix)\b|\bsocle commun\b/g;

/** Texte entre « ## 1. » et la partie suivante. */
export function partie(texte, n) {
  const lignes = String(texte).split('\n');
  const debut = lignes.findIndex((l) => new RegExp('^#{1,4}\\s*' + n + '\\s*[.)]').test(l));
  if (debut < 0) return '';
  const suite = lignes.slice(debut + 1);
  const fin = suite.findIndex((l) => new RegExp('^#{1,4}\\s*' + (n + 1) + '\\s*[.)]').test(l));
  return (fin < 0 ? suite : suite.slice(0, fin)).join('\n');
}

const RAPPELS = {
  'concevoir-seance': [
    'Les IA multiplient volontiers les choix et sous-estiment les durées : certains choix peuvent s’éloigner de l’objectif.',
    'Un choix s’apprend : introduit seul et essayé d’abord avec toute la classe, il a plus de chances de servir.',
    'Une séance conçue pour tous ne remplace pas les aménagements décidés pour un élève.',
  ],
  'relire-seance': [
    'L’IA ne connaît que votre description : ses explications sont des hypothèses.',
    'Une seule modification à la fois permet de voir ce qu’elle change vraiment.',
  ],
  allophone: [
    'Une traduction d’IA peut être fausse sans que cela se voie, surtout pour les langues peu répandues. L’avis d’une personne qui lit la langue lève le doute.',
    'En simplifiant la langue, l’IA simplifie parfois aussi l’objectif de la discipline.',
    'Pour évaluer un élève arrivé en cours de scolarité et qui apprend le français, des dispositions particulières s’appliquent (RLEO, art. 94) : la promotion est examinée cas par cas par le conseil de direction.',
  ],
  differencier: [
    'L’IA glisse facilement vers trois niveaux d’exigence, alors que les trois parcours visent le même objectif.',
    'Le défi vient d’une autre façon de penser, plus que d’exercices supplémentaires.',
  ],
  'amenager-evaluation': [
    'En allégeant, l’IA touche parfois à ce qui est évalué ou au barème : l’épreuve ne mesurerait alors plus la même chose.',
    'L’autorisation d’un aménagement relève du conseil de direction ; les parents en sont informés.',
  ],
};

/** Accessibilité des supports : grille du CPHV et fiches du CSPS, résumées (voir data/cua.js). */
const MISE_EN_PAGE = 'Ce qui rend une feuille plus lisible : consigne et exercice sur la même page, texte à gauche, 14 points au moins, police sans empattement, pages numérotées, images nettes et utiles avec un texte de remplacement.';

export function constats(module, texte, champs = {}) {
  const t = String(texte || '');
  const out = [];
  const hors = [...new Set([...t.matchAll(HORS_VAUD)].map((m) => m[0]))];
  if (hors.length) out.push(`La réponse emploie des termes d’un autre système scolaire ou d’un autre usage : ${hors.join(', ')}.`);
  if (/établie sans les documents officiels/i.test(t)) out.push('L’IA indique qu’elle n’a pas lu les documents officiels : ses références au PER viennent de sa mémoire et peuvent être fausses.');

  // Chaque besoin ou observation coché doit être repris : sinon, on dit lequel manque.
  const simple = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  for (const b of [...(champs.besoins || []), ...(champs.problemes || [])]) {
    if (!simple(t).includes(simple(b))) out.push(`« ${b} » n’est pas repris tel quel : la séance n’y répond peut-être pas.`);
  }

  // Partie que les élèves reçoivent ; pour une relecture, la séance revue.
  const feuille = partie(t, ['amenager-evaluation', 'concevoir-seance', 'relire-seance'].includes(module) ? 2 : 1);
  if (!feuille) {
    out.push('Le plan demandé n’est pas respecté : ' + (module === 'relire-seance' ? 'la séance revue' : 'la partie destinée aux élèves') + ' n’a pas été retrouvée. Des notes pour vous peuvent se mêler au reste.');
  } else if (['differencier', 'concevoir-seance'].includes(module) && /\b(soutien|fragiles?|faibles?|avancés?)\b|en difficult/i.test(feuille)) {
    out.push('La partie destinée aux élèves contient un mot qui désigne un niveau. Les élèves le remarquent vite.');
  } else if (module === 'amenager-evaluation' && /aménag|adapté|allégé/i.test(feuille)) {
    out.push('La feuille de l’élève mentionne un aménagement, ce qui peut désigner l’élève devant les autres.');
  }
  if (module === 'amenager-evaluation' && feuille) {
    const total = (s) => [...String(s).matchAll(/\((\d+(?:[.,]\d+)?)\s*(?:points?|pts?)\b/gi)].map((m) => m[1]).join(' + ');
    const avant = total(champs.source);
    const apres = total(feuille);
    if (avant && avant !== apres) out.push('Les points indiqués sur la feuille ne sont pas ceux de votre évaluation.');
  }
  if (/\$|\d\s*[×x*+:÷]\s*\d/.test(t)) out.push('La réponse contient des calculs, un point faible des IA.');
  return [...out, ...RAPPELS[module], MISE_EN_PAGE];
}

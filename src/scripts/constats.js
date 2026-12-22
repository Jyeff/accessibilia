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
    'Vérifiez que chaque choix proposé mène bien au même objectif, et que la durée est tenable.',
    'Présentez un choix nouveau à la fois et essayez-le avec toute la classe avant de laisser choisir.',
    'Une séance conçue pour tous ne remplace pas les aménagements décidés pour un élève.',
  ],
  'relire-seance': [
    'L’IA ne connaît que votre description : ses explications sont des hypothèses.',
    'Essayez une seule modification à la fois et observez ce qu’elle change.',
  ],
  allophone: [
    'Faites vérifier les traductions par une personne qui lit la langue avant de remettre le lexique.',
    'Vérifiez que l’objectif de la discipline est celui que vous visez.',
    'Pour évaluer un élève arrivé en cours de scolarité et qui apprend le français, des dispositions particulières s’appliquent (RLEO, art. 94) : la promotion est examinée cas par cas par le conseil de direction.',
  ],
  differencier: [
    'Vérifiez que les trois parcours visent bien le même objectif.',
    'Le parcours avec défi demande de penser autrement, pas de faire plus d’exercices.',
  ],
  'amenager-evaluation': [
    'Vérifiez que rien de ce qui est évalué n’a été simplifié et que le barème est resté le même, ou a été revu en proportion.',
    'L’autorisation d’un aménagement relève du conseil de direction ; les parents en sont informés.',
  ],
};

/** Accessibilité des supports : grille du CPHV et fiches du CSPS, résumées (voir data/cua.js). */
const MISE_EN_PAGE = 'Avant d’imprimer : consigne et exercice sur la même page, tout à gauche, 14 points au moins, police sans empattement, pages numérotées. Images nettes et utiles, chacune avec un texte de remplacement.';

export function constats(module, texte, champs = {}) {
  const t = String(texte || '');
  const out = [];
  const hors = [...new Set([...t.matchAll(HORS_VAUD)].map((m) => m[0]))];
  if (hors.length) out.push(`La réponse emploie des termes d’un autre système scolaire ou d’un autre usage (${hors.join(', ')}) : à corriger.`);
  if (/établie sans les documents officiels/i.test(t)) out.push('L’IA indique qu’elle n’a pas lu les documents officiels : ses références au PER sont à vérifier.');

  // Chaque besoin ou observation coché doit être repris : sinon, on dit lequel manque.
  const simple = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  for (const b of [...(champs.besoins || []), ...(champs.problemes || [])]) {
    if (!simple(t).includes(simple(b))) out.push(`« ${b} » n’est pas repris tel quel : vérifiez que la séance y répond.`);
  }

  // Partie que les élèves reçoivent ; pour une relecture, la séance revue.
  const feuille = partie(t, ['amenager-evaluation', 'concevoir-seance', 'relire-seance'].includes(module) ? 2 : 1);
  if (!feuille) {
    out.push('Le plan demandé n’est pas respecté : ' + (module === 'relire-seance' ? 'la séance revue' : 'la partie destinée aux élèves') + ' n’a pas été retrouvée. Relisez tout avant d’imprimer.');
  } else if (['differencier', 'concevoir-seance'].includes(module) && /\b(soutien|fragiles?|faibles?|avancés?)\b|en difficult/i.test(feuille)) {
    out.push('La partie destinée aux élèves contient un mot qui désigne un niveau : remplacez-le avant d’imprimer.');
  } else if (module === 'amenager-evaluation' && /aménag|adapté|allégé/i.test(feuille)) {
    out.push('La feuille de l’élève mentionne un aménagement : retirez cette mention avant d’imprimer.');
  }
  if (module === 'amenager-evaluation' && feuille) {
    const total = (s) => [...String(s).matchAll(/\((\d+(?:[.,]\d+)?)\s*(?:points?|pts?)\b/gi)].map((m) => m[1]).join(' + ');
    const avant = total(champs.source);
    const apres = total(feuille);
    if (avant && avant !== apres) out.push('Les points indiqués sur la feuille ne sont pas ceux de votre évaluation : contrôlez le barème.');
  }
  if (/\$|\d\s*[×x*+:÷]\s*\d/.test(t)) out.push('La réponse contient des calculs : refaites-les avant de distribuer.');
  return [...out, ...RAPPELS[module], MISE_EN_PAGE, 'Mentionnez l’IA utilisée et la nature de votre demande.'];
}

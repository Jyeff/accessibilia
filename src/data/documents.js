/**
 * Documents officiels que l'enseignant·e peut joindre à sa demande, pour que l'IA s'appuie sur
 * le texte vaudois et romand plutôt que sur ses souvenirs (souvent français).
 *
 * L'application ne contient aucun de ces documents : elle dit lesquels prendre, où, et à
 * quelles pages. Les pages du PER et du référentiel sont celles du fichier PDF.
 */
import { trouverDiscipline, cycleDuNiveau, FLS } from './per.js';

export const URL_PER = 'https://portail.ciip.ch/per/domains';
export const URL_CAHIERS = 'https://portail.ciip.ch/per/pages/zone-telechargement-per';
export const URL_CGE = 'https://www.vd.ch/fileadmin/user_upload/organisation/dfj/dgeo/fichiers_pdf/CGE/CGE.pdf';
export const URL_CUA = 'https://udlguidelines.cast.org/static/udlg3-graphicorganizer_french.pdf';
export const URL_360 = 'https://www.vd.ch/formation/enseignement-obligatoire-et-pedagogie-specialisee/concept-360';
// Édition 2024 : même texte et mêmes pages que l'édition 2025, vérifié le 22.12.2026.
export const URL_FLS = 'https://uma.edu-vd.ch/wp-content/uploads/2024/10/DGEO_Brochure_A4_Ref_Fr_langue_seconde_2024_WEB.pdf';
export const URL_ALLOPHONES = 'https://www.vd.ch/formation/enseignement-obligatoire-et-pedagogie-specialisee/les-eleves-qui-parlent-une-autre-langue-allophones';

const VERSION = 'PER, version 3.0, août 2024';
export const CAHIERS = {
  'langues-1': `Cahier « Langues », cycle 1 (${VERSION})`,
  'langues-2': `Cahier « Langues », cycle 2 (${VERSION})`,
  'msn-shs-1': `Cahier « Mathématiques et Sciences de la nature - Sciences humaines et sociales », cycle 1 (${VERSION})`,
  'msn-shs-2': `Cahier « Mathématiques et Sciences de la nature - Sciences humaines et sociales », cycle 2 (${VERSION})`,
  'arts-corps-1': `Cahier « Arts - Corps et mouvement », cycle 1 (${VERSION})`,
  'arts-corps-2': `Cahier « Arts - Corps et mouvement », cycle 2 (${VERSION})`,
  'capacites-1': `Cahier « Capacités transversales - Formation générale », cycle 1 (${VERSION})`,
  'capacites-2': `Cahier « Capacités transversales - Formation générale », cycle 2 (${VERSION})`,
  numerique: `Cahier « Éducation numérique », cycles 1 à 3 (${VERSION})`,
  fls: 'Référentiel français langue seconde (DGEO, 2024 ou 2025)',
};

/**
 * Balises du PER (DGEO, octobre 2020) : le minimum attendu, année par année. Deux années par
 * fichier. Seules les pages sont notées ici : les fichiers ne disent rien de leur réutilisation,
 * leur texte n'est donc pas repris. Aucun lien public trouvé au 22.12.2026.
 */
export const BALISES = {
  'Français': { '3-4': { 'L1 11-12': 4, 'L1 13-14': 5 }, '5-6': { 'L1 21': 4, 'L1 22': 4, 'L1 23': 5, 'L1 24': 5 }, '7-8': { 'L1 21': 4, 'L1 22': 4, 'L1 23': 5, 'L1 24': 5 } },
  'Mathématiques': {
    '3-4': { 'MSN 11': 4, 'MSN 12': 4, 'MSN 13': 4, 'MSN 14': 4 },
    '5-6': { 'MSN 21': 4, 'MSN 22': 4, 'MSN 23': 4, 'MSN 24': 4 },
    '7-8': { 'MSN 21': 4, 'MSN 22': 4, 'MSN 23': 5, 'MSN 24': 5 },
  },
  'Sciences de la nature': { '3-4': { 'MSN 16': 4, 'MSN 17': 4, 'MSN 18': 4 }, '5-6': { 'MSN 26': 4, 'MSN 27': 4, 'MSN 28': 4 }, '7-8': { 'MSN 26': 4, 'MSN 27': 4, 'MSN 28': 4 } },
  'Allemand': { '5-6': { 'L2 21': 4, 'L2 22': 4, 'L2 23': 4, 'L2 24': 4 }, '7-8': { 'L2 21': 4, 'L2 22': 4, 'L2 23': 4, 'L2 24': 4 } },
};

/** Fichiers de Balises utiles : celui de l'année, ou tous ceux du cycle en classe multi-âges. */
function balisesPour(module, niveau, discipline, codes) {
  const annee = parseInt(niveau, 10);
  const cycle = cycleDuNiveau(niveau);
  return Object.entries(BALISES[discipline] || {}).flatMap(([annees, pagesParCode]) => {
    const [a, b] = annees.split('-').map(Number);
    if (Number.isNaN(annee) ? cycle !== (a < 5 ? 1 : 2) : annee < a || annee > b) return [];
    const pages = Object.entries(pagesParCode).filter(([c]) => !codes.length || codes.includes(c)).map(([, p]) => [p, p]);
    if (!pages.length) return [];
    return [{
      titre: `Balises du PER, ${discipline.toLowerCase()} ${a}P-${b}P (DGEO, octobre 2020)`,
      // À joindre seulement là où le minimum attendu guide le travail, et non dans chaque module.
      ...(module === 'differencier' || module === 'amenager-evaluation' ? { nom: `Balises du PER, ${discipline.toLowerCase()} ${a}P-${b}P` } : {}),
      pages: formatPages(pages),
      pourquoi: 'Le minimum attendu cette année-là, pour repérer qui a besoin de plus d’appui. Un plancher, pas le but de l’enseignement.',
      priorite: module === 'differencier' || module === 'amenager-evaluation',
      balises: true,
      url: '',
      ou: 'de la DGEO, sans lien public trouvé',
    }];
  });
}

/**
 * Aides à la planification du moyen romand de mathématiques (DGEO, juin 2026) : répartition sur
 * l'année et activités du moyen. À ne pas confondre avec les Balises : ce n'est pas un minimum
 * attendu. Valables une année scolaire : à remplacer quand la DGEO publie les suivantes.
 * Pages 1 et 2 : légende et vue de l'année ; puis les pages de l'axe, par numéro d'objectif MSN
 * (1 à 5 : MSN 11 à 15 ou MSN 21 à 25). Le 5 renvoie à l'axe consacré à la résolution de problèmes.
 */
const PORTAIL = 'https://pedagogie.edu-vd.ch/';
export const URL_PLANIFICATION = PORTAIL + 'moyens-enseignements/mathematiques-1-2';
const COULEURS = 'L’IA peut mal lire les couleurs du tableau : indiquer la période en toutes lettres évite l’erreur.';
export const PLANIFICATIONS = [
  { annees: '1P-2P', niveaux: ['1P', '2P'], cycle: 1, url: URL_PLANIFICATION, axes: { 1: [3, 3], 2: [4, 4], 3: [4, 4], 4: [5, 5], 5: [5, 5] } },
  { annees: '3P', niveaux: ['3P'], cycle: 1, url: PORTAIL + 'moyens-enseignements/mathematiques-3e', axes: { 1: [3, 3], 2: [4, 4], 3: [5, 5], 4: [6, 6], 5: [7, 7] } },
  { annees: '4P', niveaux: ['4P'], cycle: 1, url: PORTAIL + 'moyens-enseignements/mathematiques-4e', axes: { 1: [3, 3], 2: [4, 4], 3: [5, 5], 4: [6, 6], 5: [6, 6] } },
  // Adresse de la page 5P relevée sur le portail : l'édition elle-même ne l'indique pas.
  { annees: '5P', niveaux: ['5P'], cycle: 2, url: PORTAIL + 'node/6042', axes: { 1: [3, 4], 2: [5, 6], 3: [7, 8], 4: [9, 9], 5: [10, 11] } },
];
/** Document d'une page, mathématiques : activités de fin de 2P et de début de 3P. */
export const URL_TRANSITION = PORTAIL + 'node/5217';

function planificationPour(module, niveau, discipline, codes) {
  if (module === 'amenager-evaluation' || discipline !== 'Mathématiques') return [];
  const multi = /^Classe multi/.test(niveau) ? cycleDuNiveau(niveau) : 0;
  const out = PLANIFICATIONS.filter((p) => p.niveaux.includes(niveau) || p.cycle === multi).map((p) => {
    const axes = Object.entries(p.axes).filter(([n]) => !codes.length || codes.includes(`MSN ${p.cycle}${n}`)).map(([, x]) => x);
    return {
      titre: `Aide à la planification ${p.annees} (mathématiques, DGEO, année scolaire 2026-2027)`,
      pages: formatPages([[1, 2], ...axes]),
      pourquoi: `Ce qui se travaille à chaque période de l’année, et les activités du moyen romand. Ce n’est pas un minimum attendu. ${COULEURS}`,
      priorite: module === 'concevoir-seance' || module === 'relire-seance',
      planification: true,
      url: p.url,
      ou: 'portail pédagogique vaudois',
    };
  });
  if (niveau === '2P' || niveau === '3P') {
    out.push({
      titre: 'Transition 2P-3P, mathématiques (DGEO, juin 2026)',
      pages: 'une page',
      pourquoi: 'Utile de mai à juin en 2P et d’août à septembre en 3P : les mêmes apprentissages, vus des deux côtés, avec une ou deux activités pour chacun.',
      priorite: false,
      url: URL_TRANSITION,
      ou: 'portail pédagogique vaudois',
    });
  }
  return out;
}

/** « pages 24 à 33 » : pages voisines réunies, dans l'ordre. */
export function formatPages(plages) {
  const triees = plages.map((p) => [...p]).sort((a, b) => a[0] - b[0]);
  const unies = [];
  for (const p of triees) {
    const d = unies[unies.length - 1];
    if (d && p[0] <= d[1] + 1) d[1] = Math.max(d[1], p[1]);
    else unies.push(p);
  }
  return (unies.length === 1 && unies[0][0] === unies[0][1] ? 'page ' : 'pages ') + unies.map(([a, b]) => (a === b ? `${a}` : `${a} à ${b}`)).join(', ');
}

const lien = (cle) => (cle === 'fls'
  ? { url: URL_FLS, ou: 'PDF, site de l’Unité migration accueil' }
  : { url: URL_CAHIERS, ou: 'zone de téléchargement du PER' });

const nomCourt = (titre) => titre.replace(/ \([^)]*\)$/, '');

/**
 * Documents utiles à une demande. Ceux qui portent un `nom` apportent ce que le prompt ne contient
 * pas : la page du prompt propose de les joindre. Les autres sont seulement cités.
 *
 * @param {{ module: string, niveau: string, discipline: string, codes: string[] }} demande
 * @returns {{ titre: string, nom?: string, pages: string, pourquoi: string, url: string, ou: string, priorite: boolean }[]}
 */
export function documentsAJoindre({ module, niveau, discipline, codes = [] }) {
  const out = [];
  const d = trouverDiscipline(niveau, discipline);
  if (d) {
    const choisis = d.objectifs.filter((o) => codes.includes(o.code));
    const liste = choisis.length ? choisis : d.objectifs;
    out.push({
      titre: CAHIERS[d.cahier],
      nom: nomCourt(CAHIERS[d.cahier]),
      pages: formatPages(liste.map((o) => o.pages)),
      pourquoi: d.cahier === 'fls'
        ? 'Apprentissages prioritaires par niveau et pistes pédagogiques.'
        : 'Progression des apprentissages, attentes fondamentales et indications pédagogiques.',
      priorite: true,
      ...lien(d.cahier),
    });
    out.push(...balisesPour(module, niveau, discipline, codes));
    out.push(...planificationPour(module, niveau, discipline, codes));
  }
  if (module === 'allophone' && discipline !== FLS) {
    const f = trouverDiscipline(niveau, FLS);
    if (f) {
      out.push({
        titre: CAHIERS.fls,
        nom: nomCourt(CAHIERS.fls),
        pages: cycleDuNiveau(niveau) === 1 ? 'pages 13 à 25' : 'pages 27 à 51',
        pourquoi: 'Ce que l’on peut attendre à chaque niveau de français, à l’oral et à l’écrit.',
        priorite: true,
        ...lien('fls'),
      });
    }
  }
  if (module === 'amenager-evaluation') {
    out.push({
      titre: "Cadre général de l'évaluation (DGEO, 6e édition, 2022)",
      pages: 'page 23 (points 2.5.1 et 2.6.1)',
      pourquoi: 'Les conditions qui séparent un aménagement d’une adaptation, et l’annonce d’une épreuve.',
      priorite: true,
      url: URL_CGE,
      ou: 'vd.ch',
    }, {
      titre: 'Concept 360° (DGEO, décembre 2019)',
      pages: 'pages 40 à 41',
      pourquoi: 'Chapitre III, points 1.1 et 1.2 : qui a droit à un aménagement, qui décide, quels outils.',
      priorite: false,
      url: URL_360,
      ou: 'vd.ch',
    });
  }
  if (module === 'concevoir-seance' || module === 'relire-seance') {
    out.push({
      titre: 'Concept 360° (DGEO, décembre 2019)',
      pages: 'pages 15 à 17',
      pourquoi: 'Socle universel : différenciation pour tous et gestion de classe.',
      priorite: false,
      url: URL_360,
      ou: 'vd.ch',
    }, {
      titre: 'Directives de la conception universelle, version 3.0 (CAST, 2024)',
      pages: 'une page',
      pourquoi: 'Les neuf directives en français, avec leurs points de contrôle. L’essentiel est déjà dans le prompt.',
      priorite: false,
      url: URL_CUA,
      ou: 'site du CAST',
    });
  }
  return out;
}

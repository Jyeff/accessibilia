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

/** « pages 24 à 33 » : pages voisines réunies, dans l'ordre. */
export function formatPages(plages) {
  const triees = plages.map((p) => [...p]).sort((a, b) => a[0] - b[0]);
  const unies = [];
  for (const p of triees) {
    const d = unies[unies.length - 1];
    if (d && p[0] <= d[1] + 1) d[1] = Math.max(d[1], p[1]);
    else unies.push(p);
  }
  return 'pages ' + unies.map(([a, b]) => (a === b ? `${a}` : `${a} à ${b}`)).join(', ');
}

const lien = (cle) => (cle === 'fls'
  ? { url: URL_FLS, ou: 'PDF, site de l’Unité migration accueil' }
  : { url: URL_CAHIERS, ou: 'zone de téléchargement du PER' });

/**
 * @param {{ module: string, niveau: string, discipline: string, codes: string[] }} demande
 * @returns {{ titre: string, pages: string, pourquoi: string, url: string, ou: string, priorite: boolean }[]}
 */
export function documentsAJoindre({ module, niveau, discipline, codes = [] }) {
  const out = [];
  const d = trouverDiscipline(niveau, discipline);
  if (d) {
    const choisis = d.objectifs.filter((o) => codes.includes(o.code));
    const liste = choisis.length ? choisis : d.objectifs;
    out.push({
      titre: CAHIERS[d.cahier],
      pages: formatPages(liste.map((o) => o.pages)),
      pourquoi: d.cahier === 'fls'
        ? 'Apprentissages prioritaires par niveau et pistes pédagogiques.'
        : 'Progression des apprentissages, attentes fondamentales et indications pédagogiques.',
      priorite: true,
      ...lien(d.cahier),
    });
  }
  if (module === 'allophone' && discipline !== FLS) {
    const f = trouverDiscipline(niveau, FLS);
    if (f) {
      out.push({
        titre: CAHIERS.fls,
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
      pourquoi: 'Les neuf directives en français, avec leurs points de contrôle. L’essentiel est déjà dans les instructions.',
      priorite: false,
      url: URL_CUA,
      ou: 'site du CAST',
    });
  }
  return out;
}

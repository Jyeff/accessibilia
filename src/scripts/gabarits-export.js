/**
 * Gabarits de mise en page des documents téléchargés (.doc, .odt, et PDF tiré de l'.odt).
 *
 * Demandé en novembre 2026 : « de beaux documents, bien mis en forme », accessibles,
 * avec un choix de gabarits qui ne prenne pas de temps. Trois gabarits, un seul réglage :
 *   - Classique : corps 14, le minimum à l'impression selon les critères du CPHV ;
 *   - Aéré : lisibilité renforcée, aux valeurs d'espacement du critère WCAG 1.4.12
 *     (interligne 1,5 au moins, interlettrage 0,12 em, espace entre les mots 0,16 em,
 *     espace après un paragraphe de 2 fois le corps) - pour un élève qui lit avec peine ;
 *   - Gros caractères : corps 18, pour un élève malvoyant qui lit sur papier agrandi.
 *
 * Règles communes, celles que les exports appliquaient déjà (CUA, charte de rédaction) :
 * police sans empattement installée partout, aucun italique, alignement à gauche, texte
 * presque noir sur blanc. Les titres sont colorés ET plus grands ET en gras : la couleur
 * n'y porte jamais seule l'information (WCAG 1.4.1).
 *
 * Police : Arial pour les trois. Un traitement de texte n'affiche que les polices du poste,
 * et le PDF est rendu par LibreOffice côté serveur. Arial y est remplacée, s'il le faut, par
 * son équivalent métrique (Liberation Sans). Verdana, essayée pour « Aéré », est sortie en
 * police à empattements dans le LibreOffice d'un Mac qui ne la trouvait pas (relevé du
 * 2026-11-05) : l'inverse de l'effet cherché. Une police téléchargeable (Luciole,
 * OpenDyslexic) ne serait vue que par qui l'a installée. La lisibilité renforcée passe donc
 * par le corps et les espacements, pas par la police.
 *
 * Module pur : aucune dépendance au DOM, testé sous node (`tests/gabarits-export.test.js`).
 */

export const GABARITS = {
  classique: {
    id: 'classique',
    nom: 'Classique',
    aide: 'Corps 14, pour la classe et les élèves',
    police: 'Arial',
    corps: 14,
    interligne: 1.5,
    titres: [20, 17, 15],
    // Espace après un paragraphe, et après un élément de liste, en multiple du corps.
    // Les listes sont plus serrées : à 2 fois le corps après chaque puce, une liste
    // imbriquée s'étirait sur une page et l'œil ne voyait plus ce qui allait ensemble.
    espaceApres: 0.6,
    espaceListe: 0.25,
    interlettrage: 0,
    espaceMots: 0,
    note: 11,
  },
  aere: {
    id: 'aere',
    nom: 'Aéré',
    aide: 'Lisibilité renforcée : grand interligne, lettres et mots espacés',
    police: 'Arial',
    corps: 14,
    interligne: 2,
    titres: [20, 17, 15],
    espaceApres: 2,
    espaceListe: 0.6,
    interlettrage: 0.12,
    espaceMots: 0.16,
    note: 11,
  },
  gros: {
    id: 'gros',
    nom: 'Gros caractères',
    aide: 'Corps 18, pour une lecture sur papier agrandi',
    police: 'Arial',
    corps: 18,
    interligne: 1.5,
    titres: [26, 22, 20],
    espaceApres: 0.8,
    espaceListe: 0.35,
    interlettrage: 0.05,
    espaceMots: 0.1,
    note: 14,
  },
};

export const GABARIT_PAR_DEFAUT = 'classique';
export const LISTE_GABARITS = Object.keys(GABARITS).map((id) => GABARITS[id]);

/** Couleur des titres : bleu nuit, 11,6:1 sur blanc. Le texte courant reste presque noir. */
export const COULEUR_TITRES = '#1F3A6B';
export const COULEUR_TEXTE = '#1A1A1A';
export const COULEUR_NOTE = '#4A4A4A';

/** Le gabarit demandé, ou le gabarit par défaut si l'identifiant est inconnu. */
export function gabarit(id) {
  return GABARITS[id] || GABARITS[GABARIT_PAR_DEFAUT];
}

function echapper(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** « 5 novembre 2026 », sans dépendre de la locale du poste (node n'a pas toujours fr-FR). */
export function dateEnClair(d) {
  const mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
    'septembre', 'octobre', 'novembre', 'décembre'];
  const date = d instanceof Date ? d : new Date();
  return date.getDate() + (date.getDate() === 1 ? 'er' : '') + ' ' + mois[date.getMonth()] + ' ' + date.getFullYear();
}

/**
 * Habille le contenu : une ligne d'en-tête (le module, la date), puis le contenu, puis une
 * note de fin.
 *
 * La note de fin dit d'où vient le texte. Le site ne doit jamais faire passer le travail
 * d'une IA pour une opération sûre (CLAUDE.md, « L'IA doit rester visible et faillible ») :
 * un document imprimé circule sans l'écran qui l'accompagnait. Elle reste discrète, et le
 * document est modifiable : l'enseignant la retire d'un geste sur une fiche d'élève.
 *
 * L'export .odt ignore les feuilles CSS : corps, couleur et graisse sont donc portés en
 * ligne, et les classes `doc-entete` / `doc-fin` sont reconnues une à une par
 * `odt-export.js`, qui leur donne leur filet.
 *
 * @param {string} contenuHtml
 * @param {{ gabarit?: string, titre?: string, date?: Date }} opts
 */
export function habiller(contenuHtml, opts) {
  const g = gabarit(opts && opts.gabarit);
  const titre = (opts && opts.titre ? String(opts.titre).trim() : '') || "InclusIA Vaud";
  const date = dateEnClair(opts && opts.date);
  const enTete = '<p class="doc-entete" style="font-size:' + g.note + 'pt;color:' + COULEUR_NOTE + ';font-weight:bold">'
    + echapper(titre) + ' · ' + echapper(date) + '</p>';
  const fin = '<p class="doc-fin" style="font-size:' + g.note + 'pt;color:' + COULEUR_NOTE + '">'
    + "Document préparé avec InclusIA Vaud, à partir d'instructions confiées à une IA. "
    + "À relire et à adapter avant de l'utiliser avec un élève.</p>";
  return enTete + (contenuHtml || '') + fin;
}

/** Feuille de style du .doc (HTML lu par Word ou LibreOffice) pour ce gabarit. */
export function cssGabarit(id) {
  const g = gabarit(id);
  // Espacements en points, et dans une règle à part : le lecteur HTML de LibreOffice
  // ignorait toute la règle `body` quand elle portait `word-spacing` en em - le corps 14
  // du gabarit « Aéré » retombait alors à 10 pt (relevé du 2026-11-05). Le corps est aussi
  // posé sur p, li et les cellules : Word et LibreOffice ne l'héritent pas toujours du body.
  const pt = (v) => (v ? (v * g.corps).toFixed(2) + 'pt' : 'normal');
  return [
    'body, p, li, td, th { font-family: ' + g.police + ', Arial, sans-serif; font-size: ' + g.corps + 'pt; color: ' + COULEUR_TEXTE + '; }',
    'body { line-height: ' + g.interligne + '; }',
    'body, p, li, td, th { letter-spacing: ' + pt(g.interlettrage) + '; }',
    'body, p, li, td, th { word-spacing: ' + pt(g.espaceMots) + '; }',
    'p { line-height: ' + g.interligne + '; margin: 0 0 ' + Math.round(g.corps * g.espaceApres) + 'pt; }',
    'li { line-height: ' + g.interligne + '; margin: 0 0 ' + Math.round(g.corps * g.espaceListe) + 'pt; }',
    'li p { margin: 0; }',
    'h1, h2, h3 { font-family: ' + g.police + ', Arial, sans-serif; color: ' + COULEUR_TITRES + '; line-height: 1.3; }',
    'h1 { font-size: ' + g.titres[0] + 'pt; margin: ' + Math.round(g.corps * 1.2) + 'pt 0 ' + Math.round(g.corps * 0.5) + 'pt; }',
    'h2 { font-size: ' + g.titres[1] + 'pt; margin: ' + Math.round(g.corps * 1.4) + 'pt 0 ' + Math.round(g.corps * 0.5)
      + 'pt; padding-bottom: 3pt; border-bottom: 1.5pt solid ' + COULEUR_TITRES + '; }',
    'h3 { font-size: ' + g.titres[2] + 'pt; margin: ' + Math.round(g.corps * 1.1) + 'pt 0 ' + Math.round(g.corps * 0.4) + 'pt; }',
    // Tableaux : interligne et espaces resserrés dans les cases, trait gris foncé (4,8:1),
    // en-têtes bleu pâle en gras, pas de ligne coupée entre deux pages.
    'table { margin: 3pt 0 ' + Math.round(g.corps * 0.9) + 'pt; }',
    'td, th { line-height: 1.3; border: 0.75pt solid #6B7280; padding: 4pt 5pt; }',
    'td p, th p { margin: 0; }',
    'th { background: #E8EDF5; color: ' + COULEUR_TEXTE + '; font-weight: bold; }',
    'tr { page-break-inside: avoid; }',
    // Une consigne reste avec sa donnée, l'en-tête d'un long tableau se répète (critère 8 du CPHV).
    'h1, h2, h3 { page-break-after: avoid; }',
    'thead { display: table-header-group; }',
    '.doc-entete { line-height: 1.3; margin: 0 0 14pt; padding-bottom: 4pt; border-bottom: 0.75pt solid #9AA5B8; }',
    '.doc-fin { line-height: 1.3; margin: 18pt 0 0; padding-top: 4pt; border-top: 0.75pt solid #9AA5B8; }',
  ].join('\n');
}

/** Clé du navigateur qui garde le gabarit choisi : on ne le redemande pas à chaque fois. */
export const CLE_GABARIT = 'inclusia-vaud-gabarit-export';

/**
 * Le gabarit retenu par l'enseignant, lu dans le stockage du navigateur. Une valeur
 * inconnue (gabarit retiré, stockage bloqué en navigation privée) rend le défaut.
 * @param {{ getItem(k: string): string | null } | null} stockage
 */
export function gabaritChoisi(stockage) {
  let id = null;
  try { id = stockage ? stockage.getItem(CLE_GABARIT) : null; } catch (e) { id = null; }
  return GABARITS[id] ? id : GABARIT_PAR_DEFAUT;
}

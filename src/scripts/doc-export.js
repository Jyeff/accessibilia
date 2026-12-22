/**
 * Export de documents .doc accessibles (CUA / CAST 2018).
 *
 * Tous les documents générés par InclusIA Vaud sont destinés aux élèves : on applique
 * « à la lettre » les règles de lisibilité de la Conception Universelle de
 * l'Apprentissage - police sans empattement Arial, corps 14, interligne 1,5,
 * AUCUN italique (l'emphase passe en gras), alignement à gauche, contraste fort.
 *
 * `buildDocHtml` est une fonction pure (testable) ; `downloadDoc` ajoute la
 * couche navigateur (Blob + téléchargement).
 */

import { nomHorodate } from './export-filename.js';

import { demathHtml } from './latex-to-text.js';
import { habiller, cssGabarit } from './gabarits-export.js';

/**
 * Construit un document HTML complet, prêt à être ouvert dans un traitement de
 * texte (Word, LibreOffice), avec une feuille de style CUA en ligne.
 * @param {string} bodyHtml - contenu HTML (résultat rendu en Markdown)
 * @param {string} [title]
 * @param {{ gabarit?: string, titre?: string, date?: Date }} [opts] - sans `gabarit`, la
 *   présentation d'origine (planches de pictogrammes) ; avec, celle du gabarit choisi,
 *   dont les règles viennent APRÈS les règles d'origine et l'emportent donc.
 * @returns {string}
 */
export function buildDocHtml(bodyHtml, title, opts) {
  var avecGabarit = !!(opts && opts.gabarit);
  if (avecGabarit) bodyHtml = habiller(bodyHtml, opts);
  bodyHtml = demathHtml(bodyHtml || '');   // LaTeX → texte lisible dans l'export
  var safeTitle = title || "InclusIA Vaud - Document";
  var css = [
    '@page { margin: 2cm; }',
    'body { font-family: Arial, Verdana, Tahoma, sans-serif; font-size: 14pt; line-height: 1.5; text-align: left; color: #1A1A1A; }',
    /* Pas d'italique nulle part - l'italique gêne les lecteurs dys */
    '* { font-style: normal !important; }',
    'em, i { font-weight: bold; }',
    'h1 { font-size: 20pt; } h2 { font-size: 17pt; } h3 { font-size: 15pt; }',
    'h1, h2, h3 { font-family: Arial, sans-serif; line-height: 1.3; margin: 0.6em 0 0.3em; }',
    'p, li { line-height: 1.5; margin: 0.4em 0; }',
    'ul, ol { margin: 0.4em 0; padding-left: 1.5em; }',
    'table { border-collapse: collapse; width: 100%; margin: 0.6em 0; }',
    'td, th { border: 1px solid #000000; padding: 6pt; text-align: left; vertical-align: top; }',
    'th { background: #EFEFEF; }',
    'a { color: #1A1A1A; text-decoration: underline; }',
    'img { max-width: 100%; height: auto; }',
    'figure { margin: 0 0 0.6em; } figcaption { font-size: 11pt; color: #333333; }',
    '.page-break { page-break-before: always; }',
    /* Verbe d'action : en gras + interlettrage (jamais en capitales) */
    '.qcm-verbe { font-weight: bold; letter-spacing: 0.05em; }',
    /* QCM généré */
    '.qcm-intro { border: 1px solid #000000; padding: 8pt 10pt; margin: 6pt 0 12pt; }',
    '.qcm-intro h2 { margin-top: 0; }',
    /* Word ignore le plus souvent les marges des <div> (les questions se retrouvent collées) :
       l'espace AVANT chaque question est donc porté par son titre <h3>, un paragraphe dont
       Word respecte les marges. 20pt ≈ une ligne vide nette entre deux questions. */
    '.qcm-question { margin: 0; }',
    '.qcm-question h3 { margin: 20pt 0 6pt; }',
    '.qcm-consigne { margin: 6pt 0 4pt; }',
    '.qcm-amorce { font-weight: bold; margin: 8pt 0 6pt; }',
    /* Encadré « Pour répondre » : fond pâle (Word lit l\'attribut bgcolor de la cellule ; on
       double avec un background CSS). On retire la bordure de cellule héritée. */
    'table.qcm-consigne-bloc { width: 100%; margin: 6pt 0 8pt; }',
    'table.qcm-consigne-bloc td { border: none; background: #EAF3FC; padding: 6pt 9pt; }',
    'table.qcm-consigne-bloc .qcm-consigne { margin: 0 0 2pt; }',
    'table.qcm-consigne-bloc .qcm-consigne-etapes { margin: 2pt 0 0; }',
    '.bloom-tag { border: 1px solid; border-radius: 10pt; padding: 0 6pt; font-size: 11pt; }',
    /* Propositions : retrait à gauche + suspension (hanging indent) - comme une liste.
       margin-left décale tout le bloc, text-indent négatif ramène la 1re ligne (la case ☐)
       à gauche : les lignes suivantes s'alignent sous le texte, pas sous la case. */
    '.qcm-prop { margin: 5pt 0 5pt 2.4em; text-indent: -1.2em; }',
    '.qcm-corrige-prop { margin: 5pt 0 5pt 2.4em; text-indent: -1.2em; }',
    /* Feedbacks du corrigé (Si cochée / Indice / Si non cochée) : sous l\'énoncé, en retrait, label en gras. */
    '.qcm-corrige-fb { margin: 2pt 0 2pt 2.4em; padding-left: 1.2em; text-indent: -1.2em; }',
    'table.qcm-props { margin: 4pt 0 4pt 1.2em; }',
    'table.qcm-props td { border: none; padding: 2pt 10pt 2pt 0; }',
    '.qcm-props-col { list-style: none; padding-left: 0; }',
    '.qcm-note { font-size: 11pt; }',
    /* Pied de page d\'une feuille (mode sommatif : « Version A · QCM … ») */
    '.qcm-pied { margin: 14pt 0 0; padding-top: 4pt; border-top: 0.5pt solid #999999; font-size: 11pt; text-align: center; }',
    /* ------------------------- Documents illustrés (ARASAAC) -------------------------
       Toutes les mises en page sont des TABLEAUX : le format ODT ignore les <div>
       et les classes CSS, et n'en rendrait ni bordure ni disposition. Les règles
       ci-dessous ne servent donc qu'au .doc ; l'ODT tire tout du balisage. */
    'h1 { margin-bottom: 4pt; }',
    '.picto-sous-titre { font-size: 13pt; color: #333333; margin: 0 0 10pt; }',

    /* Bande de communication et cartes : cases séparées, découpables */
    'table.picto-strip, table.picto-cartes { border-collapse: separate; border-spacing: 5pt; width: auto; margin: 0 0 10pt; }',
    'table.picto-strip td, table.picto-cartes td { border: 1.5pt solid #4A4A4A; padding: 5pt 4pt; text-align: center; vertical-align: top; page-break-inside: avoid; }',
    'td.picto-vide { border: none !important; background: none !important; }',
    '.picto-strip-img { width: 140px; height: 140px; }',
    '.picto-carte-img { width: 190px; height: 190px; }',
    /* Le mot d'abord : c'est lui que l'élève et l'adulte lisent */
    '.picto-mot { font-size: 18pt; font-weight: bold; margin: 4pt 0 0; }',
    '.picto-carte-mot { font-size: 22pt; font-weight: bold; margin: 5pt 0 0; }',
    '.picto-carte-trad { font-size: 14pt; margin: 2pt 0 0; }',
    /* Famille Fitzgerald : écrite (la couleur ne suffit pas), mais discrète */
    '.picto-fam { font-size: 9pt; margin: 0 0 3pt; }',
    '.picto-flexion { font-size: 10pt; color: #333333; margin: 1pt 0 0; }',

    /* Séquentiel : une étape par ligne, numéro bien lisible */
    'table.picto-seq { border-collapse: collapse; width: 100%; margin: 0 0 10pt; }',
    'table.picto-seq td { border: 1pt solid #4A4A4A; padding: 6pt; vertical-align: middle; page-break-inside: avoid; }',
    '.picto-seq-num { text-align: center; font-size: 26pt; font-weight: bold; }',
    '.picto-seq-cell { text-align: center; }',
    '.picto-seq-img { width: 130px; height: 130px; }',
    '.picto-seq-mot { font-size: 18pt; font-weight: bold; margin: 0; }',

    /* Lexique illustré */
    '.picto-lex-table img.picto-img { width: 110px; height: 110px; }',
    '.picto-lex-table td { vertical-align: middle; }',
    '.picto-cell { text-align: center; }',
    '.picto-mot-lex { font-size: 15pt; margin: 0; }',
    '.picto-nature { font-size: 11pt; color: #333333; margin: 1pt 0 0; }',

    /* Légende du code couleur et crédit */
    '.picto-legende-titre { font-size: 11pt; margin: 10pt 0 3pt; }',
    'table.picto-legende { border-collapse: separate; border-spacing: 3pt; width: auto; margin: 0 0 6pt; }',
    'table.picto-legende td { border: 1pt solid #4A4A4A; padding: 3pt 6pt; }',
    '.picto-legende-mot { font-size: 10pt; margin: 0; }',
    '.picto-credit { font-size: 9pt; color: #333333; margin-top: 8pt; }'
  ].join('\n') + (avecGabarit ? '\n' + cssGabarit(opts.gabarit) : '');

  return '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">'
    + '<title>' + safeTitle + '</title>'
    + '<style>' + css + '</style>'
    + '</head><body>' + (bodyHtml || '') + '</body></html>';
}

/**
 * Télécharge le contenu HTML fourni sous forme de fichier .doc accessible.
 * @param {string} bodyHtml
 * @param {string} [filename]
 */
export function downloadDoc(bodyHtml, filename, opts) {
  var html = buildDocHtml(bodyHtml, (opts && opts.titre) || "InclusIA Vaud", opts);
  var blob = new Blob([html], { type: 'application/msword' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nomHorodate(filename || 'inclusia-vaud-document.doc');
  a.click();
  URL.revokeObjectURL(a.href);
}

/**
 * Résultat modifié à l'écran par l'enseignant : retour au HTML des exports.
 *
 * Demandé en novembre 2026 : « quand quelque chose a été généré par l'IA, on ne peut pas
 * modifier directement ce qu'on a à l'écran ». Il fallait passer par Word ou LibreOffice
 * pour corriger un mot. La zone de résultat devient donc modifiable, et ce que l'enseignant
 * y écrit remplace `renderedResult`, que lisent le téléchargement (.doc, .odt, PDF),
 * l'impression et l'écoute.
 *
 * Mais la zone affichée n'est pas le HTML des exports : l'affichage a décalé les titres
 * d'un cran (nestResultHeadings, pour ne pas créer un second h1 dans la page), et le
 * navigateur, pendant la saisie, glisse ses propres balises : <div> à la place des
 * paragraphes (que l'export ODF ignore), <span style> en fusionnant deux blocs, <b> et <i>
 * au clavier, paragraphes vides terminés par <br>. On les retire ici, avant d'enregistrer.
 *
 * Les formules rendues par KaTeX sont remises en LaTeX par le composant, qui a besoin du
 * DOM pour lire leur source ; cette fonction ne traite que la chaîne : elle reste testable
 * sous node.
 *
 * @param {string} html - innerHTML de la zone de résultat, formules déjà remises en LaTeX
 * @returns {string} HTML au format des exports
 */
export function htmlDepuisEcran(html) {
  let s = String(html == null ? '' : html);

  // Titres : retour au niveau d'origine, noté dans data-niveau par nestResultHeadings.
  s = s.replace(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (tout, n, attrs, contenu) => {
    const m = /\sdata-niveau="([1-6])"/.exec(attrs);
    if (!m) return tout;
    const reste = attrs.replace(m[0], '');
    return `<h${m[1]}${reste}>${contenu}</h${m[1]}>`;
  });

  // Balises du navigateur pendant la saisie.
  s = s.replace(/<div\b[^>]*>/gi, '<p>').replace(/<\/div>/gi, '</p>');
  s = s.replace(/<b>/gi, '<strong>').replace(/<\/b>/gi, '</strong>');
  s = s.replace(/<i>/gi, '<em>').replace(/<\/i>/gi, '</em>');
  s = s.replace(/\scontenteditable="[^"]*"/gi, '');
  // Une <span> sans classe ni autre attribut que style vient du navigateur : celles du site
  // portent une classe (qcm-pictogramme) et sont gardées. De l'intérieur vers l'extérieur.
  const SPAN_NUE = /<span(?:\s+style="[^"]*")?\s*>((?:(?!<span\b)[\s\S])*?)<\/span>/gi;
  for (let avant = ''; avant !== s;) { avant = s; s = s.replace(SPAN_NUE, '$1'); }

  // <br> laissé en fin de bloc, puis paragraphes restés vides.
  s = s.replace(/(?:<br\s*\/?>\s*)+(<\/(?:p|li|td|th|h[1-6])>)/gi, '$1');
  s = s.replace(/<p>(?:\s|&nbsp;| )*<\/p>/gi, '');
  return s.trim();
}

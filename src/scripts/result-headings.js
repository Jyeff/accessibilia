// Le document exporté conserve ses titres ; l'aperçu est une sous-section de
// « Résultat généré » (h2), et ne doit pas créer un second h1 dans la page.
// Le niveau d'origine reste noté dans data-niveau : la feuille de style met en
// forme les titres du résultat par leur niveau Markdown. Sans lui, le titre d'une
// fiche devenu h3 perdait sa taille, et un ### devenu h5 s'affichait plus petit
// que le texte courant.
export function nestResultHeadings(html) {
  const src = String(html);
  const levels = [...new Set(Array.from(src.matchAll(/<h([1-6])\b/gi), m => Number(m[1])))].sort((a, b) => a - b);
  return src.replace(/<(\/?)h([1-6])\b/gi, (_, closing, level) => {
    const n = Math.min(6, 3 + levels.indexOf(Number(level)));
    return closing ? `</h${n}` : `<h${n} data-niveau="${level}"`;
  });
}

// Tableaux du résultat, à l'écran seulement - les exports gardent leur HTML.
// Audit RGAA du 28 septembre 2026 :
// - les en-têtes produits par marked (<th> sans scope) ne disaient pas à quelles
//   cellules ils s'appliquent (critère 5.7) : scope="col" dans l'en-tête du
//   tableau, scope="row" pour une cellule d'en-tête en début de ligne ;
// - le QCM porte sa mise en page par des tableaux (consigne, propositions en
//   colonnes), faute de mieux dans Word et LibreOffice : à l'écran, ce sont des
//   tableaux de mise en forme, que les lecteurs d'écran annonçaient comme des
//   tableaux de données (critères 5.3 et 5.8) ;
// - bgcolor est un attribut de présentation (critère 10.1.2) ; la feuille de
//   style donne déjà le même fond.
// `feuille-bloc` : encadrés de la feuille d'élève (feuille-eleve.js), eux aussi de mise en forme.
const MISE_EN_FORME = /\bclass="[^"]*\b(qcm-consigne-bloc|qcm-props|feuille-bloc)\b/;

export function adapterTableauxEcran(html) {
  let s = String(html);
  s = s.replace(/<table\b([^>]*)>/gi, (tout, attrs) =>
    (MISE_EN_FORME.test(attrs) && !/\brole=/.test(attrs) ? `<table${attrs} role="presentation">` : tout));
  s = s.replace(/<thead\b[^>]*>[\s\S]*?<\/thead>/gi, (bloc) =>
    bloc.replace(/<th\b(?![^>]*\bscope=)([^>]*)>/gi, '<th scope="col"$1>'));
  s = s.replace(/<tr\b([^>]*)>(\s*)<th\b(?![^>]*\bscope=)([^>]*)>/gi, '<tr$1>$2<th scope="row"$3>');
  s = s.replace(/\sbgcolor="[^"]*"/gi, '');
  // Pictogramme de consigne du QCM (« 👉 », ou celui proposé par l'IA) : repère visuel
  // de la feuille imprimée ; à l'écran, les lecteurs d'écran l'énonçaient « main avec
  // index pointant vers la droite » avant chaque consigne (RGAA 13.5).
  s = s.replace(/<span class="qcm-pictogramme"(?![^>]*aria-hidden)/g, '<span class="qcm-pictogramme" aria-hidden="true"');
  return s;
}

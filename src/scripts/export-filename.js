/**
 * Horodatage des fichiers exportés.
 *
 * Motif : tous les exports s'appelaient pareil - `inclusia-resultat.odt` pour douze
 * modules différents. Deux générations d'affilée, et le navigateur empile
 * « inclusia-resultat (1).odt », « (2) »… : l'enseignant ne sait plus lequel est
 * lequel, ni lequel est le plus récent, au moment d'imprimer pour sa classe.
 *
 * Posé dans la COUCHE TÉLÉCHARGEMENT (`downloadDoc`, `downloadOdt`, `downloadPdf`)
 * et non aux 42 endroits qui demandent un export : un seul point de passage, aucun
 * appelant à modifier, et impossible d'en oublier un.
 *
 * Format `AAAA-MM-JJ-HHhMM` : trié correctement par ordre alphabétique dans le
 * dossier de téléchargement, et lisible tel quel. Les secondes sont omises - deux
 * exports dans la même minute restent départagés par le navigateur, et un nom court
 * reste manipulable.
 */

/** @param {Date} [date] - injectable pour les tests ; l'heure LOCALE, celle de l'enseignant. */
export function horodatage(date) {
  var d = date instanceof Date && !isNaN(date) ? date : new Date();
  var p = function (n) { return String(n).padStart(2, '0'); };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
    + '-' + p(d.getHours()) + 'h' + p(d.getMinutes());
}

/**
 * Insère l'horodatage avant l'extension.
 *   « inclusia-resultat.odt »  → « inclusia-resultat-2026-08-17-22h30.odt »
 *   « inclusia-bande »         → « inclusia-bande-2026-08-17-22h30 »
 *
 * @param {string} nom - nom de fichier, avec ou sans extension
 * @param {Date} [date]
 * @returns {string}
 */
export function nomHorodate(nom, date) {
  var base = String(nom == null ? '' : nom).trim();
  if (!base) base = 'inclusia-vaud-document';
  // Seules les extensions que le site produit : un point dans « v1.2 » n'en est pas une.
  var m = /\.(doc|docx|odt|pdf|xml|md)$/i.exec(base);
  var ext = m ? m[0] : '';
  var sansExt = ext ? base.slice(0, -ext.length) : base;
  // Déjà horodaté (double appel) : ne pas empiler deux tampons.
  if (/-\d{4}-\d{2}-\d{2}-\d{2}h\d{2}$/.test(sansExt)) return base;
  return sansExt + '-' + horodatage(date) + ext;
}

export default nomHorodate;

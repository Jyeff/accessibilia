/**
 * Choix de la voix de lecture audio (« Écouter » du résultat).
 *
 * Constaté sous Windows le 27 septembre 2026 : Edge propose plus de 300 voix
 * « Online (Natural) », et Chrome ses voix « Google ». Ces voix ne sont pas
 * installées sur le poste : le texte lu part chez Microsoft ou chez Google pour
 * y être synthétisé. Le site se contentait de `lang = 'fr-FR'` et laissait le
 * navigateur choisir ; sur un Windows sans voix française installée, c'était
 * une voix en ligne qui lisait le document de l'élève.
 *
 * On ne retient donc que les voix locales (`localService`). S'il n'y en a pas,
 * la fonction rend null et l'interface le dit, plutôt que d'envoyer le texte.
 *
 * @param {Array<{lang: string, localService: boolean, default?: boolean}>} voix
 *   Liste rendue par speechSynthesis.getVoices().
 * @param {string} [langue='fr'] Langue voulue, sous-balise principale.
 * @returns {object|null}
 */
export function choisirVoixLocale(voix, langue = 'fr') {
  if (!Array.isArray(voix)) return null;
  const principale = String(langue).toLowerCase().split(/[-_]/)[0];
  const candidates = voix.filter((v) => v && v.localService === true
    && String(v.lang || '').toLowerCase().split(/[-_]/)[0] === principale);
  if (!candidates.length) return null;
  // fr-FR avant fr-CA ou fr-BE : le site s'adresse à l'école française.
  const regionale = candidates.filter((v) => /^[a-z]+[-_]fr$/i.test(v.lang || ''));
  const pool = regionale.length ? regionale : candidates;
  return pool.find((v) => v.default) || pool[0];
}

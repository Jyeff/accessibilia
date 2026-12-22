/**
 * Code de langue et sens d'écriture des langues proposées par le module
 * Allophone (fr.json → languages).
 *
 * Audit RGAA du 28 septembre 2026 (critères 8.7 et 8.10) : la traduction d'un mot
 * dans la langue de l'élève - « منظر » pour « paysage » - s'affichait dans une page
 * déclarée en français, sans lang ni dir. Un lecteur d'écran la lisait avec la
 * voix française, ou pas du tout ; l'arabe s'affichait sans son sens d'écriture.
 *
 * Codes ISO 639 (deux lettres si elles existent, trois sinon). « Kurde » reste
 * sans sens imposé : le kurmandji s'écrit en latin, le sorani en arabe.
 */
const LANGUES = {
  'albanais': ['sq'], 'allemand': ['de'], 'amharique': ['am'], 'anglais': ['en'], 'arabe': ['ar', 'rtl'],
  'arménien': ['hy'], 'bambara': ['bm'], 'bengali': ['bn'], 'berbère': ['ber'],
  'bosniaque': ['bs'], 'bulgare': ['bg'], 'croate': ['hr'], 'chinois (mandarin)': ['zh'], 'chinois': ['zh'], 'mandarin': ['zh'],
  'coréen': ['ko'], 'créole haïtien': ['ht'], 'dari': ['prs', 'rtl'], 'espagnol': ['es'],
  'géorgien': ['ka'], 'grec': ['el'], 'hindi': ['hi'], 'italien': ['it'], 'japonais': ['ja'],
  'khmer': ['km'], 'kurde': ['ku'], 'lingala': ['ln'], 'malgache': ['mg'], 'néerlandais': ['nl'],
  'ourdou': ['ur', 'rtl'], 'pachto': ['ps', 'rtl'], 'persan (iran)': ['fa', 'rtl'], 'persan': ['fa', 'rtl'], 'peul': ['ff'], 'polonais': ['pl'],
  'portugais': ['pt'], 'roumain': ['ro'], 'russe': ['ru'], 'serbe': ['sr'], 'somali': ['so'],
  'soninké': ['snk'], 'swahili': ['sw'], 'tamoul': ['ta'], 'tchétchène': ['ce'], 'thaï': ['th'],
  'tigrigna': ['ti'], 'turc': ['tr'], 'ukrainien': ['uk'], 'vietnamien': ['vi'], 'wolof': ['wo'],
};

/** { lang, dir } pour un nom de langue en français, ou null si inconnu. */
export function attributsLangue(nom) {
  const cle = String(nom || '').trim().toLowerCase();
  const v = LANGUES[cle];
  if (!v) return null;
  return { lang: v[0], dir: v[1] || 'ltr' };
}

/**
 * Tableaux du résultat : une colonne dont l'en-tête nomme une langue
 * (« Traduction (arabe) », « Arabe ») reçoit lang et dir sur chacune de ses cellules.
 */
export function marquerColonnesDeLangue(html) {
  return String(html).replace(/<table\b[\s\S]*?<\/table>/gi, (table) => {
    const entete = (table.match(/<tr\b[\s\S]*?<\/tr>/i) || [''])[0];
    const titres = [...entete.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
    const colonnes = titres.map((t) => {
      const entre = t.match(/\(([^)]+)\)\s*$/) || t.match(/^Traduction en (.+)$/i);
      return attributsLangue(entre ? entre[1] : t);
    });
    if (!colonnes.some(Boolean)) return table;
    return table.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (ligne) => {
      if (/<th\b/i.test(ligne)) return ligne;
      let i = -1;
      return ligne.replace(/<td\b([^>]*)>/gi, (tout, attrs) => {
        i++;
        const a = colonnes[i];
        return a && !/\blang=/.test(attrs) ? `<td${attrs} lang="${a.lang}" dir="${a.dir}">` : tout;
      });
    });
  });
}

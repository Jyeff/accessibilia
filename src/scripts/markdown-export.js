/**
 * Export Markdown (.md) du résultat, dans la fenêtre « Télécharger ».
 *
 * Demandé le 2026-11-08 : le bouton « Copier » copiait le Markdown de l'IA, ce que rien ne
 * disait ; collé dans Word ou une messagerie, il laissait des # et des **. Le Markdown devient un
 * format à télécharger, à côté de Word, LibreOffice et PDF, et le bouton « Copier » disparaît.
 *
 * On part du HTML du résultat (`renderedResult`), pas de la réponse brute de l'IA : c'est lui que
 * l'enseignant corrige à l'écran, et le QCM n'a pas de Markdown d'origine. Le HTML vient de
 * marked et de htmlDepuisEcran : peu de balises, bien fermées. Un petit analyseur suffit, sans
 * DOM, ce qui garde la fonction testable sous node.
 */
import { dateEnClair } from './gabarits-export.js';
import { sansTiretLong } from './markdown-math.js';
import { nomHorodate } from './export-filename.js';

const VIDES = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'wbr', 'col']);
const BLOCS = new Set(['p', 'div', 'section', 'article', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'blockquote', 'pre', 'hr', 'figure', 'figcaption', 'details', 'summary']);

function decoder(t) {
  return t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (tout, e) => {
    if (e[0] === '#') {
      const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : tout;
    }
    return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }[e.toLowerCase()] ?? tout;
  });
}

function attribut(attrs, nom) {
  const m = new RegExp(`\\s${nom}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(attrs || '');
  return m ? decoder(m[1] ?? m[2] ?? '') : '';
}

/** Arbre minimal : { tag, attrs, enfants } ou chaîne de texte. */
function analyser(html) {
  const racine = { tag: '#racine', attrs: '', enfants: [] };
  const pile = [racine];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+|<)/g;
  let m;
  while ((m = re.exec(html))) {
    const haut = pile[pile.length - 1];
    if (m[4] !== undefined) { haut.enfants.push(decoder(m[4])); continue; }
    if (!m[2]) continue; // commentaire
    const tag = m[2].toLowerCase();
    if (m[1]) {
      // Balise fermante : on remonte jusqu'à l'ouvrante, en ignorant une fermante orpheline.
      const i = pile.map((n) => n.tag).lastIndexOf(tag);
      if (i > 0) pile.length = i;
      continue;
    }
    const noeud = { tag, attrs: m[3], enfants: [] };
    haut.enfants.push(noeud);
    if (!VIDES.has(tag) && !/\/\s*$/.test(m[3])) pile.push(noeud);
  }
  return racine;
}

const texteBrut = (n) => (typeof n === 'string' ? n : n.enfants.map(texteBrut).join(''));

/** Le contenu en ligne d'un nœud, sur une seule ligne. */
function enLigne(n) {
  if (typeof n === 'string') return n.replace(/\s+/g, ' ');
  const dedans = () => n.enfants.map(enLigne).join('');
  const entoure = (marque) => {
    const t = dedans();
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t);
    return m[2] ? `${m[1]}${marque}${m[2]}${marque}${m[3]}` : t;
  };
  switch (n.tag) {
    case 'strong': case 'b': return entoure('**');
    case 'em': case 'i': return entoure('*');
    case 'del': case 's': return entoure('~~');
    case 'code': return '`' + texteBrut(n) + '`';
    case 'br': return '\n';
    case 'img': {
      const alt = attribut(n.attrs, 'alt');
      const src = attribut(n.attrs, 'src');
      // Une image en data: ferait des dizaines de Ko illisibles : on garde sa description.
      return src && !/^data:/i.test(src) ? `![${alt}](${src})` : alt ? `[${alt}]` : '';
    }
    case 'a': {
      const href = attribut(n.attrs, 'href');
      const t = dedans();
      return href && !/^javascript:/i.test(href) && href !== t.trim() ? `[${t}](${href})` : t;
    }
    default: return dedans();
  }
}

const propre = (t) => t.replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/[ \t]{2,}/g, ' ').trim();
// Retour à la ligne forcé (<br>) : deux espaces en fin de ligne, la règle du Markdown.
const ligneForcee = (t) => propre(t).replace(/\n/g, '  \n');

function liste(n, profondeur) {
  const ordonnee = n.tag === 'ol';
  const debut = parseInt(attribut(n.attrs, 'start'), 10) || 1;
  const retrait = '   '.repeat(profondeur);
  const lignes = [];
  n.enfants.filter((e) => typeof e !== 'string' && e.tag === 'li').forEach((li, k) => {
    const puce = ordonnee ? `${debut + k}. ` : '- ';
    const texte = [];
    const sous = [];
    li.enfants.forEach((e) => {
      if (typeof e !== 'string' && (e.tag === 'ul' || e.tag === 'ol')) sous.push(liste(e, profondeur + 1));
      else if (typeof e !== 'string' && e.tag === 'p') texte.push(enLigne(e), '\n');
      else texte.push(enLigne(e));
    });
    const corps = propre(texte.join('')).split('\n').filter(Boolean).join('  \n' + retrait + '   ');
    lignes.push(retrait + puce + corps);
    sous.forEach((s) => lignes.push(s));
  });
  return lignes.join('\n');
}

function tableau(n) {
  const lignes = [];
  const parcourir = (x) => x.enfants.forEach((e) => {
    if (typeof e === 'string') return;
    if (e.tag === 'tr') lignes.push(e);
    else if (['thead', 'tbody', 'tfoot'].includes(e.tag)) parcourir(e);
  });
  parcourir(n);
  if (!lignes.length) return '';
  const cellules = lignes.map((tr) => tr.enfants.filter((e) => typeof e !== 'string' && (e.tag === 'td' || e.tag === 'th'))
    .map((c) => propre(enLigne(c)).replace(/\n/g, '<br>').replace(/\|/g, '\\|')));
  const largeur = Math.max(...cellules.map((c) => c.length));
  const ligne = (c) => '| ' + Array.from({ length: largeur }, (_, i) => c[i] ?? '').join(' | ') + ' |';
  const [entete, ...reste] = cellules;
  return [ligne(entete), '| ' + Array(largeur).fill('---').join(' | ') + ' |', ...reste.map(ligne)].join('\n');
}

/** Les blocs d'un nœud, séparés par une ligne vide. */
function blocs(n) {
  const sortie = [];
  let enCours = [];
  const vider = () => {
    const t = ligneForcee(enCours.join(''));
    if (t) sortie.push(t);
    enCours = [];
  };
  n.enfants.forEach((e) => {
    if (typeof e === 'string' || !BLOCS.has(e.tag)) { enCours.push(enLigne(e)); return; }
    vider();
    const t = e.tag;
    if (/^h[1-6]$/.test(t)) sortie.push('#'.repeat(+t[1]) + ' ' + propre(enLigne(e)).replace(/\n/g, ' '));
    else if (t === 'p' || t === 'summary' || t === 'figcaption') { const x = ligneForcee(enLigne(e)); if (x) sortie.push(x); }
    else if (t === 'ul' || t === 'ol') sortie.push(liste(e, 0));
    else if (t === 'table') sortie.push(tableau(e));
    else if (t === 'hr') sortie.push('---');
    else if (t === 'pre') sortie.push('```\n' + texteBrut(e).replace(/\n+$/, '') + '\n```');
    else if (t === 'blockquote') sortie.push(blocs(e).split('\n').map((l) => (l ? '> ' + l : '>')).join('\n'));
    else sortie.push(blocs(e));
  });
  vider();
  return sortie.filter(Boolean).join('\n\n');
}

/**
 * Le HTML d'un résultat en Markdown.
 * @param {string} html
 * @returns {string}
 */
export function htmlVersMarkdown(html) {
  return blocs(analyser(String(html == null ? '' : html))).replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Le fichier .md complet : même en-tête et même rappel de fin que les autres formats
 * (gabarits-export.js), pour qu'un fichier sorti du site dise toujours d'où il vient.
 * @param {string} html - renderedResult
 * @param {{titre?: string, date?: Date}} [opts]
 * @returns {string}
 */
export function documentMarkdown(html, opts) {
  const titre = (opts && opts.titre ? String(opts.titre).trim() : '') || "InclusIA Vaud";
  const corps = sansTiretLong(htmlVersMarkdown(html));
  return `*${titre} · ${dateEnClair(opts && opts.date)}*\n\n${corps}\n\n---\n\n`
    + "*Document préparé avec InclusIA Vaud, à partir d'instructions confiées à une IA. "
    + "À relire et à adapter avant de l'utiliser avec un élève.*\n";
}

/**
 * Télécharge le .md (navigateur seulement, comme downloadDoc).
 * @param {string} html
 * @param {string} [filename]
 * @param {{titre?: string}} [opts]
 */
export function downloadMarkdown(html, filename, opts) {
  const blob = new Blob([documentMarkdown(html, opts)], { type: 'text/markdown;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nomHorodate(filename || 'inclusia-vaud-resultat.md');
  a.click();
  URL.revokeObjectURL(a.href);
}

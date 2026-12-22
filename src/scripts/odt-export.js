/**
 * Export de documents .odt accessibles (OpenDocument Text / ODF 1.2).
 *
 * Contrairement au .doc (qui n'est que du HTML lu par Word), un .odt est un paquet ZIP
 * d'XML ODF. On le construit ici SANS dépendance : un mini-constructeur ZIP (méthode
 * « stored », CRC32 maison) + une conversion HTML → ODF du contenu généré. Le fichier
 * produit s'ouvre partout : LibreOffice, Word, Google Docs, Pages…
 *
 * Mêmes règles CUA que l'export .doc : Arial, corps 14, interligne 1,5, AUCUN italique
 * (l'emphase passe en gras), encadré « Pour répondre » à fond pâle, propositions indentées.
 *
 * Fonctions pures (testables sous node) : buildOdtContentXml, buildOdt.
 * downloadOdt ajoute la couche navigateur (Blob + téléchargement).
 */

import { demathHtml } from './latex-to-text.js';
import { nomHorodate } from './export-filename.js';
import { gabarit, habiller, COULEUR_TITRES, COULEUR_TEXTE } from './gabarits-export.js';

/* ------------------------------- ZIP (stored) ------------------------------ */

var _crcTable = null;
export function crc32(bytes) {
  if (!_crcTable) {
    _crcTable = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      _crcTable[n] = c >>> 0;
    }
  }
  var crc = 0xFFFFFFFF;
  for (var i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ _crcTable[(crc ^ bytes[i]) & 0xFF];
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function _u16(n) { return [n & 0xFF, (n >>> 8) & 0xFF]; }
function _u32(n) { return [n & 0xFF, (n >>> 8) & 0xFF, (n >>> 16) & 0xFF, (n >>> 24) & 0xFF]; }

/** Décode une chaîne base64 en octets (navigateur : atob ; node : Buffer). */
function b64ToBytes(b64) {
  var bin = (typeof atob === 'function') ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) & 0xFF;
  return bytes;
}

/**
 * Construit une archive ZIP (toutes entrées « stored », non compressées) à partir de
 * [{ name, bytes:Uint8Array }]. La 1re entrée doit être `mimetype` (exigence ODF).
 * @returns {Uint8Array}
 */
function zipStore(entries) {
  var enc = new TextEncoder();
  var chunks = [];
  var central = [];
  var offset = 0;

  entries.forEach(function (e) {
    var nameBytes = enc.encode(e.name);
    var data = e.bytes;
    var crc = crc32(data);
    var lfh = [].concat(
      _u32(0x04034b50), _u16(20), _u16(0), _u16(0),      // sig, version, flags, method=0 (stored)
      _u16(0), _u16(0),                                   // mod time, mod date
      _u32(crc), _u32(data.length), _u32(data.length),    // crc, comp size, uncomp size
      _u16(nameBytes.length), _u16(0)                     // name len, extra len
    );
    chunks.push(new Uint8Array(lfh), nameBytes, data);

    var cdh = [].concat(
      _u32(0x02014b50), _u16(20), _u16(20), _u16(0), _u16(0),
      _u16(0), _u16(0),
      _u32(crc), _u32(data.length), _u32(data.length),
      _u16(nameBytes.length), _u16(0), _u16(0),           // name, extra, comment len
      _u16(0), _u16(0), _u32(0),                          // disk, internal/external attrs
      _u32(offset)                                        // local header offset
    );
    central.push(new Uint8Array(cdh), nameBytes);

    offset += lfh.length + nameBytes.length + data.length;
  });

  var cdStart = offset;
  var cdSize = 0;
  central.forEach(function (c) { chunks.push(c); cdSize += c.length; });

  chunks.push(new Uint8Array([].concat(
    _u32(0x06054b50), _u16(0), _u16(0),
    _u16(central.length / 2), _u16(central.length / 2),   // 2 morceaux par entrée
    _u32(cdSize), _u32(cdStart), _u16(0)
  )));

  var total = chunks.reduce(function (s, c) { return s + c.length; }, 0);
  var out = new Uint8Array(total);
  var p = 0;
  chunks.forEach(function (c) { out.set(c, p); p += c.length; });
  return out;
}

/* ----------------------------- HTML → ODF --------------------------------- */

function xmlEsc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function decodeEntities(s) {
  return String(s == null ? '' : s)
    .replace(/&#(\d+);/g, function (_, n) { try { return String.fromCodePoint(parseInt(n, 10)); } catch (e) { return ''; } })
    .replace(/&#x([0-9a-fA-F]+);/g, function (_, n) { try { return String.fromCodePoint(parseInt(n, 16)); } catch (e) { return ''; } })
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}

var VOID_TAGS = { br: 1, hr: 1, img: 1, meta: 1, input: 1, col: 1 };
var INLINE_TAGS = { strong: 1, b: 1, em: 1, i: 1, span: 1, a: 1, code: 1, u: 1, sup: 1, sub: 1, mark: 1, small: 1, br: 1 };

function parseAttrs(s) {
  var attrs = {};
  var re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g;
  var m;
  while ((m = re.exec(s))) {
    var val = m[3] != null ? m[3] : (m[4] != null ? m[4] : (m[5] || ''));
    attrs[m[1].toLowerCase()] = decodeEntities(val);
  }
  return attrs;
}

/** Parse un fragment HTML en arbre léger : { type:'el', tag, attrs, children } | { type:'text', text }. */
function parseHtml(html) {
  var re = /<\/?([a-zA-Z][a-zA-Z0-9]*)((?:[^>"']|"[^"]*"|'[^']*')*)\/?>/g;
  var root = { tag: '#root', attrs: {}, children: [] };
  var stack = [root];
  var last = 0, m;
  function pushText(t) {
    if (!t) return;
    var top = stack[stack.length - 1];
    top.children.push({ type: 'text', text: decodeEntities(t) });
  }
  while ((m = re.exec(html))) {
    if (m.index > last) pushText(html.slice(last, m.index));
    var full = m[0];
    var tag = m[1].toLowerCase();
    var isClose = full.charAt(1) === '/';
    var selfClose = /\/>\s*$/.test(full) || VOID_TAGS[tag];
    if (isClose) {
      for (var i = stack.length - 1; i > 0; i--) { if (stack[i].tag === tag) { stack.length = i; break; } }
    } else {
      var node = { type: 'el', tag: tag, attrs: parseAttrs(m[2] || ''), children: [] };
      stack[stack.length - 1].children.push(node);
      if (!selfClose) stack.push(node);
    }
    last = re.lastIndex;
  }
  if (last < html.length) pushText(html.slice(last));
  return root.children;
}

function attr(n, name) { return (n.attrs && n.attrs[name]) || ''; }
function hasClass(n, c) { return (' ' + attr(n, 'class') + ' ').indexOf(' ' + c + ' ') !== -1; }
function collapse(t) { return String(t).replace(/\s+/g, ' '); }
function colorFromStyle(s) { var m = /(?:^|;)\s*color\s*:\s*(#[0-9a-fA-F]{3,6})/.exec(s || ''); return m ? m[1] : null; }
function bgFromStyle(s) { var m = /background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,6})/.exec(s || ''); return m ? m[1] : null; }
function hasLetterSpacing(s) { return /letter-spacing\s*:/.test(s || ''); }
/** Alignement demandé par un `style="text-align:…"`, ramené aux valeurs ODF. */
function alignFromStyle(s) {
  var m = /text-align\s*:\s*(center|right|justify|left)/.exec(s || '');
  if (!m) return null;
  return { center: 'center', right: 'end', justify: 'justify', left: 'start' }[m[1]];
}
/** Corps de police demandé par un `style="font-size:Npt"`. */
function fontSizeFromStyle(s) {
  var m = /font-size\s*:\s*(\d+(?:\.\d+)?)\s*pt/.exec(s || '');
  return m ? m[1] + 'pt' : null;
}
/** Graisse demandée par un `style="font-weight:bold"`. */
function boldFromStyle(s) { return /font-weight\s*:\s*(bold|[7-9]00)/.test(s || ''); }
function safeName(s) { return s.replace(/[^A-Za-z0-9]/g, '_'); }

/** Construit le corps ODF (office:text) + les styles automatiques nécessaires. */
function makeOdfBody(html, g) {
  var styles = {};
  function add(name, xml) { if (!styles[name]) styles[name] = xml; return name; }

  // Images embarquées : chaque data-URI devient un fichier du paquet (Pictures/…) + un draw:frame.
  var images = [];
  function addImage(src, w, h) {
    var m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/.exec(src || '');
    if (!m) return null;
    var mime = m[1];
    var ext = /png/i.test(mime) ? 'png' : (/jpe?g/i.test(mime) ? 'jpg' : (/gif/i.test(mime) ? 'gif' : (/webp/i.test(mime) ? 'webp' : 'png')));
    var name = 'Pictures/img' + (images.length + 1) + '.' + ext;
    images.push({ name: name, mime: mime, bytes: b64ToBytes(m[2].replace(/\s+/g, '')) });
    return { name: name, w: w, h: h };
  }
  // 96 dpi : conversion des dimensions déclarées en pixels vers les centimètres d'ODF.
  var PX_TO_CM = 2.54 / 96;

  function imageFrame(n) {
    var info = addImage(attr(n, 'src'), parseInt(attr(n, 'width'), 10) || 0, parseInt(attr(n, 'height'), 10) || 0);
    if (!info) return '';
    var maxW = 15; // largeur max en cm (une image seule ne déborde pas de la page)
    // On respecte la largeur déclarée quand il y en a une : sans cela, les
    // pictogrammes d'une bande de communication sortiraient tous à 15 cm et la
    // mise en page serait inutilisable. Les grandes images restent bridées à 15 cm.
    var wCm = info.w ? Math.min(+(info.w * PX_TO_CM).toFixed(2), maxW) : maxW;
    var hCm = (info.w && info.h) ? +(wCm * (info.h / info.w)).toFixed(2) : (info.w ? wCm : 10);
    maxW = wCm;
    // Alternative textuelle (accessibilité) : svg:title = alt court, lu par les lecteurs d'écran.
    var alt = collapse(attr(n, 'alt') || attr(n, 'title') || '').trim();
    var altXml = alt ? '<svg:title>' + xmlEsc(alt) + '</svg:title><svg:desc>' + xmlEsc(alt) + '</svg:desc>' : '';
    return '<draw:frame draw:name="' + safeName(info.name) + '" text:anchor-type="as-char" svg:width="' + maxW + 'cm" svg:height="' + hCm + 'cm">'
      + '<draw:image xlink:href="' + info.name + '" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/>' + altXml + '</draw:frame>';
  }

  add('Tbold', '<style:style style:name="Tbold" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style>');
  // Verbe d'action : gras + interlettrage léger (≈ 0.05em à 14pt). Jamais en capitales.
  add('Tverbe', '<style:style style:name="Tverbe" style:family="text"><style:text-properties fo:font-weight="bold" fo:letter-spacing="0.025cm"/></style:style>');
  add('Tmono', '<style:style style:name="Tmono" style:family="text"><style:text-properties style:font-name="Courier New"/></style:style>');
  add('Tunderline', '<style:style style:name="Tunderline" style:family="text"><style:text-properties style:text-underline-style="solid" style:text-underline-width="auto" style:text-underline-color="font-color"/></style:style>');
  add('Pamorce', '<style:style style:name="Pamorce" style:family="paragraph" style:parent-style-name="Standard"><style:text-properties fo:font-weight="bold"/></style:style>');
  add('Pprop', '<style:style style:name="Pprop" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-left="1.2cm" fo:text-indent="-0.6cm"/></style:style>');
  add('Pnote', '<style:style style:name="Pnote" style:family="paragraph" style:parent-style-name="Standard"><style:text-properties fo:font-size="11pt"/></style:style>');
  add('Pfb', '<style:style style:name="Pfb" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-left="1.2cm" fo:text-indent="-0.6cm" fo:margin-top="0.05cm" fo:margin-bottom="0.05cm"/></style:style>');
  add('Ppied', '<style:style style:name="Ppied" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:text-align="center" fo:border-top="0.5pt solid #999999" fo:padding-top="0.1cm" fo:margin-top="0.35cm"/><style:text-properties fo:font-size="11pt"/></style:style>');
  add('L_ordered', listStyle('L_ordered', true, g));
  add('L_bullet', listStyle('L_bullet', false, g));

  function spanStyle(col, bg) {
    var key = 'Ts' + (col ? safeName(col) : '0') + (bg ? safeName(bg) : '0');
    var props = 'fo:font-weight="bold"';
    if (col) props += ' fo:color="' + col + '"';
    if (bg) props += ' fo:background-color="' + bg + '"';
    return add(key, '<style:style style:name="' + key + '" style:family="text"><style:text-properties ' + props + '/></style:style>');
  }
  function cellStyle(bg, border, valign) {
    var key = 'Ce' + (bg ? safeName(bg) : '0') + (border ? 'b' : 'n') + (valign ? safeName(valign) : '');
    var props = g ? 'fo:padding="0.15cm"' : 'fo:padding="0.12cm"';
    // Avec un gabarit, un trait gris foncé (4,8:1, au-dessus des 3:1 de la WCAG 1.4.11)
    // plutôt que noir : les tableaux du banc, en traits noirs, écrasaient le texte.
    if (border) props += g ? ' fo:border="0.75pt solid #6B7280"' : ' fo:border="0.5pt solid #000000"';
    if (bg) props += ' fo:background-color="' + bg + '"';
    // ODF aligne en haut par défaut : sans cela, le texte d'un séquentiel
    // flottait en haut de sa cellule, loin du pictogramme qu'il légende.
    if (valign) props += ' style:vertical-align="' + valign + '"';
    return add(key, '<style:style style:name="' + key + '" style:family="table-cell"><style:table-cell-properties ' + props + '/></style:style>');
  }
  function breakHeadingStyle(parent, lvl) {
    var key = 'Pbrk' + lvl;
    return add(key, '<style:style style:name="' + key + '" style:family="paragraph" style:parent-style-name="' + parent + '"><style:paragraph-properties fo:break-before="page"/></style:style>');
  }

  function emitInline(children) {
    var out = '';
    (children || []).forEach(function (c) {
      if (c.type === 'text') { out += xmlEsc(collapse(c.text)); return; }
      var tag = c.tag;
      if (tag === 'br') { out += '<text:line-break/>'; return; }
      if (tag === 'strong' || tag === 'b' || tag === 'em' || tag === 'i') {
        var st = hasLetterSpacing(attr(c, 'style')) ? 'Tverbe' : 'Tbold';
        out += '<text:span text:style-name="' + st + '">' + emitInline(c.children) + '</text:span>'; return;
      }
      if (tag === 'u') { out += '<text:span text:style-name="Tunderline">' + emitInline(c.children) + '</text:span>'; return; }
      if (tag === 'code') { out += '<text:span text:style-name="Tmono">' + emitInline(c.children) + '</text:span>'; return; }
      if (tag === 'a') { out += '<text:a xlink:type="simple" xlink:href="' + xmlEsc(attr(c, 'href')) + '">' + emitInline(c.children) + '</text:a>'; return; }
      if (tag === 'span') {
        var col = colorFromStyle(attr(c, 'style'));
        var bg = bgFromStyle(attr(c, 'style'));
        out += (col || bg) ? '<text:span text:style-name="' + spanStyle(col, bg) + '">' + emitInline(c.children) + '</text:span>' : emitInline(c.children);
        return;
      }
      if (tag === 'img') { out += imageFrame(c); return; }
      out += emitInline(c.children); // inconnu / bloc imbriqué → on aplatit
    });
    return out;
  }

  function emitHeading(n) {
    var lvl = n.tag.charCodeAt(1) - 48;
    var olvl = lvl > 3 ? 3 : lvl;
    var parent = 'Heading_20_' + olvl;
    var brk = hasClass(n, 'page-break') || /page-break-before\s*:\s*always/i.test(attr(n, 'style'));
    var style = brk ? breakHeadingStyle(parent, lvl) : parent;
    return '<text:h text:style-name="' + style + '" text:outline-level="' + olvl + '">' + emitInline(n.children) + '</text:h>';
  }

  /**
   * Style de paragraphe dérivé d'un style de base, portant l'alignement, le
   * corps, la graisse et la couleur demandés en ligne.
   *
   * ODF ne lit pas la feuille CSS du `.doc` : sans cela, un mot annoncé à 22 pt
   * sous un pictogramme sortait au corps standard, illisible face à l'image.
   */
  function inlineStyled(base, opts) {
    var align = opts.align, size = opts.size, bold = opts.bold, color = opts.color;
    if (!align && !size && !bold && !color) return base;
    var key = 'Pin' + safeName(base + (align || '') + (size || '') + (bold ? 'b' : '') + (color || ''));
    var para = align ? '<style:paragraph-properties fo:text-align="' + align + '"/>' : '';
    var texte = '';
    if (size || bold || color) {
      texte = '<style:text-properties'
        + (size ? ' fo:font-size="' + size + '"' : '')
        + (bold ? ' fo:font-weight="bold"' : '')
        + (color ? ' fo:color="' + color + '"' : '')
        + '/>';
    }
    return add(key, '<style:style style:name="' + key + '" style:family="paragraph" style:parent-style-name="'
      + base + '">' + para + texte + '</style:style>');
  }

  /** Lit les attributs de présentation portés en ligne par un nœud. */
  function inlineOpts(n) {
    var st = attr(n, 'style');
    return { align: alignFromStyle(st), size: fontSizeFromStyle(st), bold: boldFromStyle(st), color: colorFromStyle(st) };
  }

  // Profondeur d'encadrés de feuille d'élève en cours (tableaux de classe `feuille-…`).
  // Leurs paragraphes prennent le style « Feuille » : avec « Standard », l'interligne et
  // l'espace après paragraphe du gabarit donnaient trois pages pour 350 mots (mesuré).
  var dansFeuille = 0;

  function emitPara(n) {
    var cls = attr(n, 'class');
    var style = (g && dansFeuille > 0) ? 'Feuille' : 'Standard';
    if (/qcm-amorce/.test(cls)) style = 'Pamorce';
    else if (/qcm-corrige-fb/.test(cls)) style = 'Pfb';
    else if (/qcm-prop|qcm-corrige-prop/.test(cls)) style = 'Pprop';
    else if (/qcm-pied/.test(cls)) style = 'Ppied';
    else if (/qcm-note/.test(cls)) style = 'Pnote';
    // En-tête et note de fin des gabarits (gabarits-export.js) : le filet appartient au
    // paragraphe lui-même. Un <hr> à part ajoutait un paragraphe vide et son espace. Les
    // deux styles vivent dans styles.xml : LibreOffice n'accepte pas pour parent le style
    // automatique que `inlineStyled` dérive ensuite (le filet disparaissait).
    else if (g && /doc-entete/.test(cls)) style = 'En-tete_20_document';
    else if (g && /doc-fin/.test(cls)) style = 'Note_20_de_20_fin';
    // Présentation portée en ligne (alignement, corps, graisse, couleur) :
    // indispensable pour le mot sous un pictogramme, la feuille CSS du .doc
    // n'étant pas lue par ODF.
    style = inlineStyled(style, inlineOpts(n));
    var inner = emitInline(n.children);
    if (!inner.replace(/<[^>]*>/g, '').trim() && !/line-break/.test(inner)) {
      if (!inner) return '';
    }
    return '<text:p text:style-name="' + style + '">' + inner + '</text:p>';
  }

  function emitList(n, ordered) {
    var out = '<text:list text:style-name="' + (ordered ? 'L_ordered' : 'L_bullet') + '">';
    // Liste reprise après un tableau ou un paragraphe (<ol start="3">) : sans le numéro de
    // départ, la troisième consigne d'une feuille s'imprimait « 1. ».
    var depart = ordered ? parseInt(attr(n, 'start'), 10) : 0;
    n.children.forEach(function (li) {
      if (li.type !== 'el' || li.tag !== 'li') return;
      var debutItem = depart > 1 ? '<text:list-item text:start-value="' + depart + '">' : '<text:list-item>';
      depart = 0;
      var inlineKids = [], nested = [];
      li.children.forEach(function (c) {
        if (c.type === 'el' && (c.tag === 'ol' || c.tag === 'ul')) nested.push(c); else inlineKids.push(c);
      });
      // Style « Liste » (styles.xml) : l'espace après une puce est plus serré qu'après un
      // paragraphe. Sans gabarit, il vaut celui de « Standard ».
      out += debutItem + '<text:p text:style-name="' + ((g && dansFeuille > 0) ? 'Feuille' : 'Liste') + '">' + emitInline(inlineKids) + '</text:p>';
      nested.forEach(function (nl) { out += emitList(nl, nl.tag === 'ol'); });
      out += '</text:list-item>';
    });
    return out + '</text:list>';
  }

  function emitTable(n) {
    var cls = attr(n, 'class');
    var bordered = !/qcm-props|qcm-consigne-bloc/.test(cls);
    var rows = [];
    (function collect(node) {
      node.children.forEach(function (c) {
        if (c.type !== 'el') return;
        if (c.tag === 'tr') rows.push(c);
        else if (c.tag === 'tbody' || c.tag === 'thead' || c.tag === 'tfoot') collect(c);
      });
    })(n);
    function rowCells(r) { return r.children.filter(function (c) { return c.type === 'el' && (c.tag === 'td' || c.tag === 'th'); }); }
    // Une cellule peut couvrir plusieurs colonnes (`colspan`) : l'énoncé d'un exercice au-dessus
    // de ses deux aides, côte à côte. Sans le compter, la ligne recevait une cellule vide de plus.
    function span(cell) { var k = parseInt(attr(cell, 'colspan'), 10); return k > 1 ? k : 1; }
    function largeurLigne(r) { return rowCells(r).reduce(function (s, c) { return s + span(c); }, 0); }
    var maxCols = rows.reduce(function (mx, r) { return Math.max(mx, largeurLigne(r)); }, 0) || 1;
    var feuille = /feuille-/.test(cls);
    var tableName = add('Tbl', '<style:style style:name="Tbl" style:family="table"><style:table-properties style:rel-width="100%" table:align="margins"'
      + (g ? ' fo:margin-top="0.15cm" fo:margin-bottom="' + (g.corps * 0.9).toFixed(1) + 'pt"' : '') + '/></style:style>');
    // Encadrés d'une feuille d'élève : huit à dix par feuille. Avec l'espace ordinaire sous
    // un tableau (0,9 fois le corps), ils perdaient trois centimètres par page.
    if (feuille && g) tableName = add('TblF', '<style:style style:name="TblF" style:family="table"><style:table-properties style:rel-width="100%" table:align="margins" fo:margin-top="0.05cm" fo:margin-bottom="0.2cm"/></style:style>');
    var colName = add('Tcol', '<style:style style:name="Tcol" style:family="table-column"/>');

    /**
     * Largeurs de colonnes, lues sur la première ligne complète (`width` ou `style:width`) :
     * celle qui compte autant de cellules que de colonnes, sans cellule étendue.
     * Sans elles, ODF répartit tout à parts égales : la colonne du numéro d'un
     * séquentiel occupait autant de place que le pictogramme. On les exprime en
     * relatif (`rel-column-width`), ce qui reste juste quelle que soit la marge.
     */
    function columnWidths() {
      var pleine = rows.filter(function (r) { return rowCells(r).length === maxCols; })[0];
      if (!pleine) return null;
      var cells = rowCells(pleine);
      var vals = cells.map(function (c) {
        var w = parseInt(attr(c, 'width'), 10);
        if (!w) {
          var m = /(?:^|;)\s*width\s*:\s*(\d+)\s*px/.exec(attr(c, 'style') || '');
          w = m ? parseInt(m[1], 10) : 0;
        }
        return w;
      });
      return vals.every(function (v) { return v > 0; }) ? vals : null;
    }
    function isHeaderRow(r) { var cs = rowCells(r); return cs.length > 0 && cs.every(function (c) { return c.tag === 'th'; }); }
    // Nombre de lignes d'en-tête consécutives en tête de tableau (pour <table:table-header-rows>,
    // que les lecteurs d'écran annoncent comme en-têtes de colonnes).
    var nHeader = 0;
    while (nHeader < rows.length && isHeaderRow(rows[nHeader])) nHeader++;

    // Avec un gabarit, une ligne de tableau ne se coupe pas entre deux pages.
    var rowStyle = g ? add('Trow', '<style:style style:name="Trow" style:family="table-row"><style:table-row-properties fo:keep-together="always"/></style:style>') : '';
    function emitRow(r) {
      // Un encadré de feuille peut se poursuivre sur la page suivante : tenu d'un seul bloc, il
      // laissait un tiers de page blanc derrière lui, et la feuille prenait une page de plus
      // (mesuré : trois feuilles sur quatre débordaient sur une troisième page).
      var s = (rowStyle && !feuille) ? '<table:table-row table:style-name="' + rowStyle + '">' : '<table:table-row>';
      var cells = rowCells(r);
      cells.forEach(function (cell) {
        var bg = attr(cell, 'bgcolor') || bgFromStyle(attr(cell, 'style')) || (cell.tag === 'th' ? (g ? '#E8EDF5' : '#EFEFEF') : null);
        var va = attr(cell, 'valign');
        var cstyle = cellStyle(bg, bordered, (va === 'middle' || va === 'bottom') ? va : null);
        var hasBlock = cell.children.some(function (c) {
          return c.type === 'el' && (c.tag === 'p' || c.tag === 'ol' || c.tag === 'ul' || c.tag === 'table' || /^h[1-6]$/.test(c.tag));
        });
        // Avec un gabarit, le texte d'une cellule a son propre style (« Cellule ») : sans
        // lui, l'interligne 2 et l'espace après paragraphe du gabarit « Aéré » faisaient
        // d'une ligne de tableau un quart de page.
        var pCell = g ? (cell.tag === 'th' ? 'Cellule_20_titre' : 'Cellule') : 'Standard';
        var content = hasBlock ? emitBlocks(cell.children) : '<text:p text:style-name="' + pCell + '">' + emitInline(cell.children) + '</text:p>';
        var k = span(cell);
        s += '<table:table-cell table:style-name="' + cstyle + '"' + (k > 1 ? ' table:number-columns-spanned="' + k + '"' : '') + ' office:value-type="string">' + (content || '<text:p/>') + '</table:table-cell>';
        for (var c2 = 1; c2 < k; c2++) s += '<table:covered-table-cell/>';
      });
      for (var k2 = largeurLigne(r); k2 < maxCols; k2++) s += '<table:table-cell/>';
      return s + '</table:table-row>';
    }

    var largeurs = columnWidths();
    var colonnes = largeurs
      ? largeurs.map(function (w) {
          var key = 'Tcol' + w;
          add(key, '<style:style style:name="' + key + '" style:family="table-column"><style:table-column-properties style:rel-column-width="' + w + '*"/></style:style>');
          return '<table:table-column table:style-name="' + key + '"/>';
        }).join('')
      : '<table:table-column table:style-name="' + colName + '" table:number-columns-repeated="' + maxCols + '"/>';

    var out = '<table:table table:style-name="' + tableName + '">' + colonnes;
    if (feuille) dansFeuille++;
    if (nHeader > 0) {
      out += '<table:table-header-rows>';
      for (var h = 0; h < nHeader; h++) out += emitRow(rows[h]);
      out += '</table:table-header-rows>';
    }
    for (var b = nHeader; b < rows.length; b++) out += emitRow(rows[b]);
    if (feuille) dansFeuille--;
    return out + '</table:table>';
  }

  function emitPre(n) {
    var txt = '';
    (function walk(node) {
      node.children.forEach(function (c) { if (c.type === 'text') txt += c.text; else walk(c); });
    })(n);
    var lines = txt.replace(/\n$/, '').split('\n').map(xmlEsc).join('<text:line-break/>');
    return '<text:p text:style-name="Pnote"><text:span text:style-name="Tmono">' + lines + '</text:span></text:p>';
  }

  function emitBlocks(nodes) {
    var out = '';
    (nodes || []).forEach(function (n) {
      if (n.type === 'text') { if (n.text && n.text.trim()) out += '<text:p text:style-name="Standard">' + xmlEsc(collapse(n.text)) + '</text:p>'; return; }
      var tag = n.tag;
      if (/^h[1-6]$/.test(tag)) out += emitHeading(n);
      else if (tag === 'p') out += emitPara(n);
      else if (tag === 'ol' || tag === 'ul') out += emitList(n, tag === 'ol');
      else if (tag === 'table') out += emitTable(n);
      else if (tag === 'pre') out += emitPre(n);
      else if (tag === 'img') {
        var _fr = imageFrame(n);
        if (_fr) out += '<text:p text:style-name="' + inlineStyled('Standard', inlineOpts(n)) + '">' + _fr + '</text:p>';
      }
      else if (tag === 'hr') out += '<text:p text:style-name="' + add('Phr', '<style:style style:name="Phr" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:border-bottom="0.5pt solid #999999" fo:padding-bottom="0.1cm"/></style:style>') + '"/>';
      else if (tag === 'br') out += '<text:p text:style-name="Standard"/>';
      else if (INLINE_TAGS[tag]) out += '<text:p text:style-name="Standard">' + emitInline([n]) + '</text:p>';
      else out += emitBlocks(n.children); // div, blockquote, section… → transparent
    });
    return out;
  }

  var body = emitBlocks(parseHtml(html));
  return { body: body, styles: Object.keys(styles).map(function (k) { return styles[k]; }).join(''), images: images };
}

function listStyle(name, ordered, g) {
  var levels = '';
  // Retrait proportionnel au corps du gabarit. À 1 cm fixe, le numéro « 1. » en corps 18
  // (ou en 14 interlettré) dépassait le taquet : le texte sautait au taquet suivant, loin à
  // droite, et la deuxième ligne revenait à la marge (relevé sur le PDF du 2026-11-05).
  var pas = g ? Math.max(1, g.corps * 0.075) : 1;
  for (var i = 1; i <= 8; i++) {
    var ml = (i * pas).toFixed(2) + 'cm';
    var indent = g ? '-' + (pas * 0.8).toFixed(2) + 'cm' : '-0.5cm';
    var label = '<style:list-level-properties text:list-level-position-and-space-mode="label-alignment"><style:list-level-label-alignment text:label-followed-by="listtab" text:list-tab-stop-position="' + ml + '" fo:text-indent="' + indent + '" fo:margin-left="' + ml + '"/></style:list-level-properties>';
    levels += ordered
      ? '<text:list-level-style-number text:level="' + i + '" style:num-suffix="." style:num-format="1">' + label + '</text:list-level-style-number>'
      : '<text:list-level-style-bullet text:level="' + i + '" text:bullet-char="•">' + label + '</text:list-level-style-bullet>';
  }
  return '<text:list-style style:name="' + name + '">' + levels + '</text:list-style>';
}

/* ------------------------------ Paquet ODF -------------------------------- */

var ODF_NS = 'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" '
  + 'xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" '
  + 'xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" '
  + 'xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" '
  + 'xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" '
  + 'xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" '
  + 'xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" '
  + 'xmlns:xlink="http://www.w3.org/1999/xlink"';

/** Document content.xml complet (exporté pour les tests). */
export function buildOdtContentXml(bodyHtml) {
  var r = makeOdfBody(demathHtml(bodyHtml || ''));   // LaTeX → texte lisible dans l'export
  return '<?xml version="1.0" encoding="UTF-8"?>'
    + '<office:document-content ' + ODF_NS + ' office:version="1.2">'
    + '<office:automatic-styles>' + r.styles + '</office:automatic-styles>'
    + '<office:body><office:text>' + r.body + '</office:text></office:body>'
    + '</office:document-content>';
}

function headingStyle(name, disp, size, g, niveau) {
  // Sans gabarit : les titres d'origine, noirs. Avec gabarit : bleu nuit, et le titre de
  // niveau 2 souligné d'un filet - la couleur double la taille et la graisse, sans jamais
  // porter seule l'information.
  var police = g ? g.police : 'Arial';
  var couleur = g ? ' fo:color="' + COULEUR_TITRES + '"' : '';
  var filet = (g && niveau === 2) ? ' fo:border-bottom="1.5pt solid ' + COULEUR_TITRES + '" fo:padding-bottom="0.08cm"' : '';
  var avant = g ? (g.corps * (niveau === 2 ? 1.4 : 1.15)).toFixed(1) + 'pt' : '0.45cm';
  var apres = g ? (g.corps * 0.5).toFixed(1) + 'pt' : '0.15cm';
  return '<style:style style:name="' + name + '" style:display-name="' + disp + '" style:family="paragraph" style:parent-style-name="Standard" style:next-style-name="Standard">'
    + '<style:paragraph-properties fo:margin-top="' + avant + '" fo:margin-bottom="' + apres + '" fo:line-height="130%" fo:keep-with-next="always" style:keep-together="always"' + filet + '/>'
    + '<style:text-properties style:font-name="' + police + '" fo:font-size="' + size + '" fo:font-weight="bold"' + couleur + '/></style:style>';
}

/**
 * styles.xml. Sans gabarit : la présentation d'origine (Arial 14, interligne 1,5). Avec
 * gabarit (`gabarits-export.js`) : sa police, son corps, son interligne, son interlettrage
 * et l'espace après chaque paragraphe. ODF n'a pas d'espacement des mots : le .doc le porte,
 * l'.odt et le PDF s'en tiennent à l'interlettrage.
 */
function buildOdtStylesXml(idGabarit, marge) {
  var g = idGabarit ? gabarit(idGabarit) : null;
  var police = g ? g.police : 'Arial';
  var corps = g ? g.corps + 'pt' : '14pt';
  var interligne = g ? Math.round(g.interligne * 100) + '%' : '150%';
  var lettres = (g && g.interlettrage) ? ' fo:letter-spacing="' + (g.interlettrage * g.corps).toFixed(2) + 'pt"' : '';
  var apres = g ? (g.corps * g.espaceApres).toFixed(1) + 'pt' : '0.12cm';
  var titres = g ? g.titres.map(function (t) { return t + 'pt'; }) : ['20pt', '17pt', '15pt'];
  var polices = '<style:font-face style:name="Arial" svg:font-family="Arial" style:font-family-generic="swiss"/>'
    + (police !== 'Arial' ? '<style:font-face style:name="' + police + '" svg:font-family="' + police + '" style:font-family-generic="swiss"/>' : '');
  return '<?xml version="1.0" encoding="UTF-8"?>'
    + '<office:document-styles ' + ODF_NS + ' office:version="1.2">'
    + '<office:font-face-decls>' + polices + '</office:font-face-decls>'
    + '<office:styles>'
    + '<style:default-style style:family="paragraph"><style:paragraph-properties fo:line-height="' + interligne + '" fo:text-align="start"/>'
    + '<style:text-properties style:font-name="' + police + '" fo:font-size="' + corps + '" fo:font-style="normal" fo:color="' + COULEUR_TEXTE + '"' + lettres + ' fo:language="fr" fo:country="FR"/></style:default-style>'
    + '<style:style style:name="Standard" style:family="paragraph" style:class="text"><style:paragraph-properties fo:margin-top="' + (g ? '0cm' : '0.12cm') + '" fo:margin-bottom="' + apres + '"/></style:style>'
    + '<style:style style:name="Liste" style:display-name="Liste" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-top="0cm" fo:margin-bottom="' + (g ? (g.corps * g.espaceListe).toFixed(1) + 'pt' : '0.12cm') + '"/></style:style>'
    + (g ? '<style:style style:name="En-tete_20_document" style:display-name="En-tête du document" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-top="0cm" fo:margin-bottom="0.5cm" fo:padding-bottom="0.12cm" fo:border-bottom="0.75pt solid #9AA5B8" fo:line-height="130%"/></style:style>'
      + '<style:style style:name="Note_20_de_20_fin" style:display-name="Note de fin" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-top="0.6cm" fo:padding-top="0.12cm" fo:border-top="0.75pt solid #9AA5B8" fo:line-height="130%"/></style:style>' : '')
    + (g ? '<style:style style:name="Cellule" style:display-name="Cellule" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-top="0cm" fo:margin-bottom="0cm" fo:line-height="130%"/></style:style>'
      + '<style:style style:name="Cellule_20_titre" style:display-name="Cellule titre" style:family="paragraph" style:parent-style-name="Cellule"><style:text-properties fo:font-weight="bold"/></style:style>'
      // Paragraphe d'un encadré de feuille d'élève (tableaux `feuille-…`) : serré, mais avec un
      // filet d'air entre deux consignes, que « Cellule » (0 cm) ne laisse pas.
      + '<style:style style:name="Feuille" style:display-name="Feuille" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:margin-top="0cm" fo:margin-bottom="0.1cm" fo:line-height="130%"/></style:style>' : '')
    + headingStyle('Heading_20_1', 'Heading 1', titres[0], g, 1)
    + headingStyle('Heading_20_2', 'Heading 2', titres[1], g, 2)
    + headingStyle('Heading_20_3', 'Heading 3', titres[2], g, 3)
    + '</office:styles>'
    + '<office:automatic-styles><style:page-layout style:name="pm1"><style:page-layout-properties fo:margin="' + (marge || '2cm') + '" style:writing-mode="lr-tb"/>' + (g ? '<style:footer-style><style:header-footer-properties fo:min-height="0.8cm" fo:margin-top="0.4cm"/></style:footer-style>' : '') + '</style:page-layout></office:automatic-styles>'
    + '<office:master-styles><style:master-page style:name="Standard" style:page-layout-name="pm1">' + (g ? '<style:footer><text:p text:style-name="Standard">Page <text:page-number text:select-page="current">1</text:page-number></text:p></style:footer>' : '') + '</style:master-page></office:master-styles>'
    + '</office:document-styles>';
}

function odtManifest(images) {
  var pics = (images || []).map(function (im) {
    return '<manifest:file-entry manifest:full-path="' + im.name + '" manifest:media-type="' + im.mime + '"/>';
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8"?>'
    + '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">'
    + '<manifest:file-entry manifest:full-path="/" manifest:version="1.2" manifest:media-type="application/vnd.oasis.opendocument.text"/>'
    + '<manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>'
    + '<manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>'
    + '<manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>'
    + pics
    + '</manifest:manifest>';
}

/**
 * Métadonnées du document : titre et langue. Audit RGAA du 28 septembre 2026
 * (critère 13.3, version accessible des documents) : le paquet n'avait pas de
 * meta.xml. Le document s'ouvrait sans titre - c'est la première alerte du
 * vérificateur d'accessibilité de LibreOffice, et un PDF tiré de ce fichier
 * n'avait pas de titre à annoncer. Titre : le premier titre du document.
 */
export function titreDocument(bodyHtml) {
  var m = String(bodyHtml || '').match(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i);
  var t = m ? m[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim() : '';
  return t || "Document InclusIA Vaud";
}

export function buildOdtMetaXml(bodyHtml, titreDeRepli, proprietes) {
  var titre = titreDocument(bodyHtml);
  // Sans titre dans le contenu, le nom du module (passé par le gabarit) vaut mieux que
  // le titre générique.
  if (titre === "Document InclusIA Vaud" && titreDeRepli) titre = titreDeRepli;
  return '<?xml version="1.0" encoding="UTF-8"?>'
    + '<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" '
    + 'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" office:version="1.2">'
    + '<office:meta><dc:title>' + xmlEsc(titre) + '</dc:title><dc:language>fr-FR</dc:language>'
    + "<meta:generator>InclusIA Vaud</meta:generator>"
    + (proprietes || []).map(function (p) {
      return '<meta:user-defined meta:name="' + xmlEsc(p.nom) + '">' + xmlEsc(p.valeur) + '</meta:user-defined>';
    }).join('')
    + '</office:meta></office:document-meta>';
}

/**
 * Données de reprise d'un document rangé dans le Nuage (« Reprendre ici », novembre 2026) : la
 * saisie du formulaire et la réponse de l'IA, en propriétés personnalisées de meta.xml, que
 * LibreOffice et le Nuage conservent quand ils réenregistrent le fichier. L'empreinte du contenu
 * dit ensuite si le document a été modifié ailleurs depuis : la reprise rouvrirait alors la
 * version d'InclusIA Vaud, et l'enseignant doit le savoir avant. Lecture : nuage-document.js.
 */
export const PROPRIETE_REPRISE = 'inclusia-reprise';
export const PROPRIETE_EMPREINTE = 'inclusia-empreinte';
function proprietesReprise(reprise, contentXml) {
  if (!reprise) return [];
  return [
    { nom: PROPRIETE_REPRISE, valeur: JSON.stringify(reprise) },
    { nom: PROPRIETE_EMPREINTE, valeur: crc32(new TextEncoder().encode(contentXml)).toString(16) },
  ];
}

/**
 * Construit le paquet .odt (Uint8Array) à partir du contenu HTML généré.
 * @param {string} bodyHtml
 * @param {{ gabarit?: string, titre?: string, date?: Date, reprise?: object }} [opts] - sans `gabarit`, la
 *   présentation d'origine : les planches de pictogrammes ont leur propre mise en page.
 * @returns {Uint8Array}
 */
export function buildOdt(bodyHtml, opts) {
  var enc = new TextEncoder();
  var avecGabarit = !!(opts && opts.gabarit);
  var html = avecGabarit ? habiller(bodyHtml, opts) : (bodyHtml || '');
  var r = makeOdfBody(demathHtml(html), avecGabarit ? gabarit(opts.gabarit) : null);
  var contentXml = '<?xml version="1.0" encoding="UTF-8"?>'
    + '<office:document-content ' + ODF_NS + ' office:version="1.2">'
    + '<office:automatic-styles>' + r.styles + '</office:automatic-styles>'
    + '<office:body><office:text>' + r.body + '</office:text></office:body>'
    + '</office:document-content>';
  var entries = [
    { name: 'mimetype', bytes: enc.encode('application/vnd.oasis.opendocument.text') },
    { name: 'META-INF/manifest.xml', bytes: enc.encode(odtManifest(r.images)) },
    { name: 'content.xml', bytes: enc.encode(contentXml) },
    // Un document composé d'encadrés (feuille d'élève, fiche de séance) se photocopie : marges de
    // 1,5 cm au lieu de 2. Avec 2 cm, deux feuilles sur quatre débordaient sur une troisième page.
    // La marque est lue dans le document lui-même : téléchargement, PDF et Nuage passent tous ici.
    { name: 'styles.xml', bytes: enc.encode(buildOdtStylesXml(avecGabarit ? opts.gabarit : null, (avecGabarit && /class="feuille-bloc"/.test(bodyHtml || '')) ? '1.5cm' : '')) },
    { name: 'meta.xml', bytes: enc.encode(buildOdtMetaXml(bodyHtml, opts && opts.titre, proprietesReprise(opts && opts.reprise, contentXml))) }
  ];
  (r.images || []).forEach(function (im) { entries.push({ name: im.name, bytes: im.bytes }); });
  return zipStore(entries);
}

/**
 * Télécharge le contenu fourni sous forme de fichier .odt accessible.
 * @param {string} bodyHtml
 * @param {string} [filename]
 */
export function downloadOdt(bodyHtml, filename, opts) {
  var blob = new Blob([buildOdt(bodyHtml, opts)], { type: 'application/vnd.oasis.opendocument.text' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nomHorodate(filename || 'inclusia-vaud-document.odt');
  a.click();
  URL.revokeObjectURL(a.href);
}

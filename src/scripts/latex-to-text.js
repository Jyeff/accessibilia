/**
 * Conversion LaTeX → texte lisible (unicode) pour les exports .doc/.odt.
 *
 * À l'écran, KaTeX rend les formules ; mais `renderedResult` conserve la source
 * LaTeX brute, qui ressortait telle quelle (« $\frac{a}{b}$ ») dans les documents
 * exportés. On la convertit ici en texte lisible - couverture pragmatique des maths
 * scolaires (fractions, puissances, racines, symboles, grec), pas un rendu parfait.
 *
 * `demathHtml` cible EXACTEMENT les mêmes délimiteurs que l'affichage
 * (voir MATH_RE dans markdown-math.js) : cohérence écran ↔ export garantie.
 *
 * Fonctions pures → testables sous node.
 */

var GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'µ',
  nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ',
  phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω'
};

var SYMBOLS = {
  times: '×', div: '÷', cdot: '·', pm: '±', mp: '∓',
  leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠',
  approx: '≈', sim: '∼', equiv: '≡', propto: '∝', infty: '∞',
  rightarrow: '→', to: '→', gets: '←', leftarrow: '←', leftrightarrow: '↔',
  Rightarrow: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔', mapsto: '↦',
  ldots: '…', dots: '…', cdots: '…', vdots: '⋮',
  in: '∈', notin: '∉', ni: '∋', subset: '⊂', subseteq: '⊆', supset: '⊃',
  cup: '∪', cap: '∩', emptyset: '∅', varnothing: '∅',
  forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨',
  partial: '∂', nabla: '∇', sum: '∑', prod: '∏', int: '∫',
  angle: '∠', perp: '⊥', parallel: '∥', circ: '∘', deg: '°', degree: '°',
  sqrt: '√', pi: 'π', ell: 'ℓ', Re: 'ℜ', Im: 'ℑ', star: '★', ast: '∗',
  quad: ' ', qquad: '  ', ',': ' ', ';': ' ', ':': ' ', '!': '', ' ': ' '
};

var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ' };
var SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎' };

function mapScript(str, table, wrapper) {
  var conv = latexToText(str);
  var ok = true;
  var out = '';
  for (var i = 0; i < conv.length; i++) {
    var ch = conv[i];
    if (ch === ' ') { continue; }
    if (table[ch] == null) { ok = false; break; }
    out += table[ch];
  }
  return ok ? out : wrapper + '(' + conv + ')';
}

/**
 * Un argument LaTeX : soit un groupe `{…}`, soit UN SEUL caractère ou commande.
 *
 * Mesuré au banc d'essai sur le module Différenciation : devant un énoncé de maths,
 * le modèle écrit `\dfrac34` et `\frac12` - la forme sans accolades, parfaitement
 * valide en LaTeX. Les règles ne connaissaient que `\frac{a}{b}` : `\dfrac34`
 * traversait la conversion et arrivait tel quel dans le .doc, le .odt et le .pdf,
 * sous la forme « dfrac34 ». KaTeX, lui, l'affichait correctement à l'écran - d'où
 * un défaut invisible tant qu'on ne regardait pas le fichier exporté.
 */
var ARG = '(?:\\{([^{}]*)\\}|(\\\\[a-zA-Z]+|[^\\s{}\\\\]))';
/** `\frac`, mais aussi ses variantes d'affichage `\dfrac`, `\tfrac`, `\cfrac`. */
var FRAC_RE = new RegExp('\\\\[dtc]?frac\\s*' + ARG + '\\s*' + ARG, 'g');
var SQRT_RE = new RegExp('\\\\sqrt\\s*' + ARG, 'g');

/**
 * @param {string} src - expression LaTeX (sans délimiteurs)
 * @returns {string} texte lisible
 */
export function latexToText(src) {
  if (src == null) return '';
  var s = String(src);

  s = s.replace(/\\left\s*/g, '').replace(/\\right\s*/g, '');
  s = s.replace(/\\(?:text|mathrm|mathbf|mathit|mathsf|operatorname)\s*\{([^{}]*)\}/g, '$1');

  var prev;
  do {
    prev = s;
    s = s.replace(FRAC_RE, function (_, nAcc, nSeul, dAcc, dSeul) {
      return '(' + (nAcc != null ? nAcc : nSeul) + ')/(' + (dAcc != null ? dAcc : dSeul) + ')';
    });
    s = s.replace(/\\sqrt\s*\[([^\]]*)\]\s*\{([^{}]*)\}/g, function (_, n, x) { return mapScript(n, SUP, '^') + '√(' + x + ')'; });
    s = s.replace(SQRT_RE, function (_, acc, seul) { return '√(' + (acc != null ? acc : seul) + ')'; });
  } while (s !== prev && prev !== undefined);

  s = s.replace(/\^\{([^{}]*)\}/g, function (_, g) { return mapScript(g, SUP, '^'); });
  s = s.replace(/\^(\\[a-zA-Z]+|[A-Za-z0-9+\-])/g, function (_, g) { return mapScript(g, SUP, '^'); });
  s = s.replace(/_\{([^{}]*)\}/g, function (_, g) { return mapScript(g, SUB, '_'); });
  s = s.replace(/_(\\[a-zA-Z]+|[A-Za-z0-9+\-])/g, function (_, g) { return mapScript(g, SUB, '_'); });

  s = s.replace(/\\([a-zA-Z]+)/g, function (_, name) {
    if (GREEK[name] != null) return GREEK[name];
    if (SYMBOLS[name] != null) return SYMBOLS[name];
    return name;
  });
  s = s.replace(/\\([,;:!% ])/g, function (_, c) { return c === '%' ? '%' : ' '; });
  s = s.replace(/[{}]/g, '');
  s = s.replace(/[ \t]+/g, ' ').trim();
  return s;
}

function decodeEnt(s) {
  return String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}
function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Remplace, dans une chaîne HTML, chaque segment LaTeX délimité ($…$, $$…$$,
 * \(…\), \[…\]) par sa version texte lisible (ré-échappée pour rester du texte HTML).
 * @param {string} html
 * @returns {string}
 */
export function demathHtml(html) {
  if (!html) return html;
  var RE = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^\n$]+?)\$/g;
  return String(html).replace(RE, function (m, a, b, c, d) {
    var latex = a != null ? a : (b != null ? b : (c != null ? c : d));
    return escHtml(latexToText(decodeEnt(latex)));
  });
}

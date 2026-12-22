import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { containsMath, renderMarkdownWithMath, normalizeMarkdown, stripDecorations, sansTiretLong } from '../src/scripts/markdown-math.js';

// Faux moteur Markdown qui reproduit les pièges réels : emphase _…_ / *…* et échappement.
function fakeMarkdown(s) {
  return s
    .replace(/_([^_]+)_/g, '<em>$1</em>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

describe('renderMarkdownWithMath — LaTeX préservé du Markdown', () => {
  it('ne laisse pas le Markdown transformer un indice $a_b_c$ en emphase', () => {
    const out = renderMarkdownWithMath('Soit $a_b_c$ la suite.', fakeMarkdown);
    assert.ok(out.includes('$a_b_c$'));
    assert.ok(!out.includes('<em>'));
  });

  it('préserve les formules hors-ligne $$…$$ et \\[…\\]', () => {
    const out = renderMarkdownWithMath('Aire $$\\frac{b \\times h}{2}$$ puis \\[x^2\\] fin', fakeMarkdown);
    assert.ok(out.includes('$$\\frac{b \\times h}{2}$$'));
    assert.ok(out.includes('\\[x^2\\]'));
  });

  it('échappe le HTML dans la formule (un < ne casse pas le DOM)', () => {
    const out = renderMarkdownWithMath('Comparaison $a < b$ ici.', fakeMarkdown);
    assert.ok(out.includes('$a &lt; b$'));
    assert.ok(!out.includes('$a < b$'));
  });

  it('laisse le Markdown hors formule s\'appliquer, MAIS sans italique', () => {
    // Changement assumé : l'emphase perd son balisage et garde son texte. La charte
    // interdit l'italique (gêne de lecture pour les élèves dys) et le modèle en produisait
    // malgré tout dans 7 modules sur 13 — mesuré au banc d'essai. La consigne ne suffisait
    // pas, le filtre la garantit. Le LaTeX, lui, reste intact.
    const out = renderMarkdownWithMath('Texte _important_ et $x_i$.', fakeMarkdown);
    assert.ok(!out.includes('<em>'), 'italique non retirée avant le rendu');
    assert.ok(out.includes('important'), 'le texte de l’emphase doit survivre');
    assert.ok(out.includes('$x_i$'));
  });

  it('ne plante pas sur une entrée vide', () => {
    assert.equal(renderMarkdownWithMath('', fakeMarkdown), '');
    assert.equal(renderMarkdownWithMath(null, fakeMarkdown), '');
  });
});

describe('normalizeMarkdown — nettoyage des séparations parasites', () => {
  it('retire les séparations --- en tête de document', () => {
    assert.equal(normalizeMarkdown('---\n---\n## Titre'), '## Titre');
  });

  it('fusionne des séparations consécutives en une seule', () => {
    assert.equal(normalizeMarkdown('Fin section\n\n---\n---\n\n## Suite'), 'Fin section\n\n---\n\n## Suite');
  });

  it('retire une séparation finale isolée', () => {
    assert.equal(normalizeMarkdown('## Titre\n\nTexte\n\n---'), '## Titre\n\nTexte');
  });

  it('préserve une séparation isolée entre deux sections', () => {
    const s = '## A\n\nTexte\n\n---\n\n## B';
    assert.equal(normalizeMarkdown(s), s);
  });

  it('ne casse pas un titre setext (texte + ---)', () => {
    const s = 'Mon titre\n---\n\nContenu';
    assert.equal(normalizeMarkdown(s), s);
  });

  it('gère l\'entrée vide', () => {
    assert.equal(normalizeMarkdown(''), '');
    assert.equal(normalizeMarkdown(null), '');
  });
});

/**
 * Garde-fou du filtre de décorations.
 *
 * Mesuré au banc d'essai (docs/gen.mjs) avant de l'écrire : la charte de rédaction
 * interdit l'italique et les emoji depuis le départ, et le modèle en produisait quand
 * même — italique dans 7 modules sur 13, visages 😊 😐 😞 dans les grilles de suivi.
 * Une consigne au modèle est une demande ; ce filtre est la garantie.
 */
describe('stripDecorations — ce que la charte interdit, retiré pour de bon', () => {
  it('retire l’italique en gardant son texte, qui porte du contenu', () => {
    assert.equal(stripDecorations('*Signe pour alléger* : ok'), 'Signe pour alléger : ok');
    assert.equal(stripDecorations('_mot_ isolé'), 'mot isolé');
  });

  it('ne touche pas au gras, ni simple ni souligné', () => {
    assert.equal(stripDecorations('**gras** reste'), '**gras** reste');
    assert.equal(stripDecorations('__gras__ aussi'), '__gras__ aussi');
    assert.equal(stripDecorations('***les deux***'), '**les deux**');
  });

  it('retire emoji et symboles décoratifs, avec les espaces qu’ils laissent', () => {
    assert.equal(stripDecorations('- 😊 Content et 😐 moyen'), '- Content et moyen');
    assert.equal(stripDecorations('⚠ attention ✅ fait'), 'attention fait');
  });

  it('garde les flèches, qui portent du sens dans les fiches', () => {
    // « observable → besoin → adaptation » est la logique de plusieurs modules.
    assert.equal(stripDecorations('observable → besoin'), 'observable → besoin');
  });

  it('respecte la typographie française : espace avant : ; ! ?', () => {
    assert.equal(stripDecorations('Titre : suite ; fin ! vrai ?'), 'Titre : suite ; fin ! vrai ?');
  });

  it('ne se déclenche pas sur du texte ordinaire ni sur un identifiant', () => {
    // La sentinelle interne doit être invisible : une lettre isolée entre espaces
    // (« la vitamine E est ») ne doit pas ressortir en gras.
    assert.equal(stripDecorations('la vitamine E est utile'), 'la vitamine E est utile');
    assert.equal(stripDecorations('fichier mon_super_nom.txt'), 'fichier mon_super_nom.txt');
  });

  it('conserve l’indentation, qui porte la structure des listes', () => {
    assert.equal(stripDecorations('  - retrait conservé'), '  - retrait conservé');
  });

  it('ne plante pas sur une entrée vide', () => {
    assert.equal(stripDecorations(''), '');
    assert.equal(stripDecorations(null), '');
  });
});


/**
 * `containsMath` décide si l'on ajoute le point de vigilance « refaites les calculs ».
 *
 * Il est né d'une mesure : sur un énoncé de 3e, le modèle a rendu l'aire d'un disque
 * de rayon 3/4 cm « 9/16 π cm², soit 0,56 cm² » — le π perdu en route, la mise en
 * forme impeccable. Rien à l'écran ne signalait l'erreur.
 *
 * Les deux directions comptent autant : ne pas manquer un résultat qui calcule, et
 * ne pas crier au loup sur une fiche de séance ordinaire — sinon l'alerte devient
 * du décor et personne ne la lit.
 */
describe('containsMath', () => {
  it('reconnaît un résultat qui calcule', () => {
    assert.equal(containsMath('Résous $2x^2 - 8 = 0$'), true);
    assert.equal(containsMath('Le rayon est \\(r=\\dfrac34\\) cm'), true);
    assert.equal(containsMath('Calcule 200 ÷ 4 = 50'), true);
    assert.equal(containsMath('3/4 de litre de lait'), true);
    assert.equal(containsMath('une aire de 12 cm²'), true);
    assert.equal(containsMath('la valeur de π'), true);
  });

  it('ne se déclenche pas sur une fiche de séance ordinaire', () => {
    assert.equal(containsMath('Le travail dure 25 minutes, en binôme.'), false);
    assert.equal(containsMath('Lis le texte puis réponds aux questions.'), false);
    // Dates : le slash ne fait pas la fraction.
    assert.equal(containsMath('Séance du 12/03 en salle 4'), false);
    assert.equal(containsMath('À rendre le 12/03/2026'), false);
    // Écarté volontairement : un indicateur de suivi n'est pas un calcul à vérifier.
    assert.equal(containsMath('80 % des élèves cochent au moins 3 critères'), false);
    assert.equal(containsMath(''), false);
    assert.equal(containsMath(null), false);
  });

  it('ne laisse pas traîner lastIndex entre deux appels', () => {
    // MATH_RE porte le drapeau /g : sans remise à zéro, un appel fausse le suivant.
    const t = 'aire $A = \\pi r^2$ et périmètre $P = 2\\pi r$';
    assert.equal(containsMath(t), true);
    assert.equal(containsMath(t), true);
    assert.equal(containsMath(t), true);
  });
});

// Novembre 2026 : l'auteur ne veut plus de tirets longs. Les gabarits en étaient pleins et le
// modèle les recopiait ; ils sont retirés de tout ce que le site affiche ou envoie, et la
// réponse du modèle est corrigée à l'affichage comme à l'export.
describe('tirets longs ramenés au trait d\'union', () => {
  it('remplace cadratin et demi-cadratin dans le texte', () => {
    assert.equal(sansTiretLong('Lecture \u2014 lire les consignes \u2014 compensation'), 'Lecture - lire les consignes - compensation');
    assert.equal(sansTiretLong('pages 2\u20133'), 'pages 2-3');
  });

  it('s\'applique au rendu, mais épargne le signe moins d\'une formule', () => {
    const html = renderMarkdownWithMath('Étape \u2014 calcul : $a \u2013 b$', (s) => s);
    assert.ok(!html.includes('\u2014'));
    assert.ok(html.includes('$a \u2013 b$'));
  });

  it('ne figure plus dans les gabarits, les traductions ni les références', () => {
    const racine = new URL('../src/', import.meta.url).pathname;
    const fichiers = [];
    const parcourir = (d) => readdirSync(d).forEach((n) => { const p = join(d, n); statSync(p).isDirectory() ? parcourir(p) : fichiers.push(p); });
    parcourir(join(racine, 'data'));
    for (const f of fichiers.filter((p) => /\.(ya?ml|json|js)$/.test(p))) {
      assert.ok(!/[\u2014\u2013]/.test(readFileSync(f, 'utf8')), f.replace(racine, 'src/'));
    }
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GABARITS, LISTE_GABARITS, GABARIT_PAR_DEFAUT, gabarit, habiller, cssGabarit,
  dateEnClair, gabaritChoisi, CLE_GABARIT,
} from '../src/scripts/gabarits-export.js';
import { buildDocHtml } from '../src/scripts/doc-export.js';
import { buildOdt } from '../src/scripts/odt-export.js';

/**
 * Gabarits des documents téléchargés (novembre 2026) : « de beaux documents, accessibles,
 * avec un choix qui ne prenne pas de temps ». Ce que ces tests tiennent :
 *  - chaque gabarit reste lisible (corps, interligne, police installée, jamais d'italique) ;
 *  - le gabarit « Aéré » respecte bien les valeurs du critère WCAG 1.4.12 qu'il annonce ;
 *  - les trois formats appliquent le même gabarit (le PDF est tiré de l'.odt) ;
 *  - sans gabarit, rien ne change : les planches de pictogrammes gardent leur mise en page.
 */

const enTexte = (octets) => new TextDecoder().decode(octets);

describe('gabarits : lisibilité', () => {
  it('propose trois gabarits, Classique par défaut', () => {
    assert.deepEqual(LISTE_GABARITS.map((g) => g.id), ['classique', 'aere', 'gros']);
    assert.equal(GABARIT_PAR_DEFAUT, 'classique');
    assert.equal(gabarit('inconnu').id, 'classique');
  });

  it('.odt : pages numérotées et en-tête collé à la suite', () => {
    const odt = enTexte(buildOdt('<h2>Exercice 1</h2><p>Consigne</p>', { gabarit: 'classique', titre: 'Essai' }));
    assert.match(odt, /<style:footer>[\s\S]*text:page-number/);
    assert.match(odt, /fo:keep-with-next="always"/);
  });
  it('garde partout un corps de 14 pt au moins (critères du CPHV) et un interligne de 1,5 au moins', () => {
    for (const g of LISTE_GABARITS) {
      assert.ok(g.corps >= 14, `${g.id} : corps ${g.corps}`);
      assert.ok(g.interligne >= 1.5, `${g.id} : interligne ${g.interligne}`);
      assert.ok(g.titres.every((t, i, a) => t > g.corps && (i === 0 || t <= a[i - 1])), `${g.id} : titres hiérarchisés`);
    }
  });

  it("n'emploie que des polices sans empattement présentes sur les postes", () => {
    // Une police téléchargeable ne serait vue que par qui l'a installée.
    for (const g of LISTE_GABARITS) assert.ok(['Arial', 'Verdana'].includes(g.police), g.police);
  });

  it('« Aéré » tient les valeurs du critère WCAG 1.4.12 (espacement du texte)', () => {
    const g = GABARITS.aere;
    assert.ok(g.interligne >= 1.5);
    assert.ok(g.interlettrage >= 0.12);
    assert.ok(g.espaceMots >= 0.16);
    assert.ok(g.espaceApres >= 2);
    // Les listes, plus serrées, gardent un espace visible entre deux puces.
    assert.ok(g.espaceListe > 0 && g.espaceListe < g.espaceApres);
  });

  it("ne réintroduit jamais d'italique ni de texte justifié", () => {
    for (const g of LISTE_GABARITS) {
      const css = cssGabarit(g.id);
      assert.ok(!/italic|oblique/.test(css), g.id);
      assert.ok(!/justify/.test(css), g.id);
    }
  });
});

describe('gabarits : habillage du document', () => {
  const html = habiller('<h2>Gestes</h2><p>Texte</p>', { gabarit: 'aere', titre: 'Lire & écrire', date: new Date(2026, 10, 5) });

  it("met en tête le module et la date, échappés", () => {
    assert.match(html, /^<p class="doc-entete" [^>]*>Lire &amp; écrire · 5 novembre 2026<\/p>/);
  });

  it("dit en fin de document d'où vient le texte, et qu'il est à relire", () => {
    // Un document imprimé circule sans l'écran qui l'accompagnait.
    assert.match(html, /préparé avec InclusIA Vaud, à partir d'instructions confiées à une IA/);
    assert.match(html, /À relire et à adapter/);
  });

  it('écrit la date en français, avec « 1er »', () => {
    assert.equal(dateEnClair(new Date(2026, 0, 1)), '1er janvier 2026');
  });

  it("tient les tableaux lisibles dans l'.odt : cases resserrées, lignes insécables", () => {
    const odt = enTexte(buildOdt('<table><tr><th>Mot</th></tr><tr><td>Alliance</td></tr></table>', { gabarit: 'aere' }));
    assert.match(odt, /text:style-name="Cellule_20_titre">Mot/);
    assert.match(odt, /text:style-name="Cellule">Alliance/);
    assert.match(odt, /style:name="Cellule"[^>]*><style:paragraph-properties fo:margin-top="0cm" fo:margin-bottom="0cm" fo:line-height="130%"/);
    assert.match(odt, /fo:keep-together="always"/);
    assert.match(odt, /fo:border="0\.75pt solid #6B7280"/);
  });

  it('sans tiret cadratin', () => {
    assert.ok(!html.includes('—'));
  });
});

describe('gabarits : les trois formats', () => {
  const contenu = '<h2>Gestes prioritaires</h2><p>Un geste.</p>';

  it('.doc : les règles du gabarit viennent après celles d’origine, et l’emportent', () => {
    const doc = buildDocHtml(contenu, 'x', { gabarit: 'gros', titre: 'Voir le support' });
    assert.ok(doc.indexOf('font-size: 18pt') > doc.indexOf('font-size: 14pt'));
    assert.match(doc, /Voir le support · /);
    assert.match(doc, /word-spacing: 1\.80pt/);
  });

  it(".odt : police, corps, interligne, interlettrage et titres du gabarit", () => {
    const odt = enTexte(buildOdt(contenu, { gabarit: 'aere', titre: 'Attention et mémoire' }));
    assert.match(odt, /style:font-name="Arial" fo:font-size="14pt"/);
    assert.match(odt, /style:name="Liste"[^>]*><style:paragraph-properties fo:margin-top="0cm" fo:margin-bottom="8\.4pt"/);
    assert.match(odt, /fo:line-height="200%"/);
    assert.match(odt, /fo:letter-spacing="1\.68pt"/);
    assert.match(odt, /fo:font-size="17pt" fo:font-weight="bold" fo:color="#1F3A6B"/);
    assert.match(odt, /Attention et mémoire · /);
  });

  it('sans gabarit, la présentation d’origine, sans en-tête ni note (planches de pictogrammes)', () => {
    const odt = enTexte(buildOdt(contenu));
    assert.match(odt, /style:font-name="Arial" fo:font-size="14pt"/);
    assert.ok(!odt.includes("préparé avec InclusIA Vaud"));
    assert.ok(!buildDocHtml(contenu, 'x').includes("préparé avec InclusIA Vaud"));
  });

  it("donne au document le nom du module quand le contenu n'a pas de titre", () => {
    const odt = enTexte(buildOdt('<p>Sans titre</p>', { gabarit: 'classique', titre: 'Prendre la parole' }));
    assert.match(odt, /<dc:title>Prendre la parole<\/dc:title>/);
  });
});

describe('gabarits : choix gardé par le navigateur', () => {
  const stockage = (v) => ({ getItem: (k) => (k === CLE_GABARIT ? v : null) });

  it('reprend le gabarit choisi', () => {
    assert.equal(gabaritChoisi(stockage('gros')), 'gros');
  });

  it('retombe sur le défaut si la valeur est inconnue, absente ou illisible', () => {
    assert.equal(gabaritChoisi(stockage('ancien')), 'classique');
    assert.equal(gabaritChoisi(null), 'classique');
    assert.equal(gabaritChoisi({ getItem() { throw new Error('bloqué'); } }), 'classique');
  });
});

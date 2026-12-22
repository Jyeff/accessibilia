import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { htmlDepuisEcran } from '../src/scripts/edition-resultat.js';
import { nestResultHeadings, adapterTableauxEcran } from '../src/scripts/result-headings.js';

/**
 * Le résultat modifié à l'écran remplace le HTML des exports. Ce que ces tests tiennent :
 * un résultat ouvert puis refermé sans rien toucher revient identique, et ce que le
 * navigateur ajoute pendant la saisie ne part pas dans le document téléchargé.
 */
describe('htmlDepuisEcran', () => {
  it('rend le HTML d\'origine quand rien n\'a été modifié', () => {
    const origine = '<h1>Fiche</h1>\n<p>Texte <strong>gras</strong>.</p>\n<h2>Partie</h2>\n<ul>\n<li>un</li>\n</ul>';
    assert.equal(htmlDepuisEcran(nestResultHeadings(origine)), origine);
  });

  it('remet les titres à leur niveau, décalé pour l\'affichage', () => {
    const ecran = nestResultHeadings('<h2>A</h2><h3>B</h3>');
    assert.match(ecran, /<h3 data-niveau="2">/);
    assert.equal(htmlDepuisEcran(ecran), '<h2>A</h2><h3>B</h3>');
  });

  it('garde un tableau adapté pour l\'écran lisible par les exports', () => {
    const ecran = adapterTableauxEcran('<table><thead><tr><th>Type</th></tr></thead><tbody><tr><td>x</td></tr></tbody></table>');
    const html = htmlDepuisEcran(ecran);
    assert.match(html, /<td>x<\/td>/);
    assert.match(html, /<th scope="col">Type<\/th>/);
  });

  it('change les <div> du navigateur en paragraphes, que l\'export ODF sait lire', () => {
    assert.equal(htmlDepuisEcran('<p>un</p><div>deux</div>'), '<p>un</p><p>deux</p>');
  });

  it('retire les <span style> du navigateur, garde celles du site', () => {
    assert.equal(htmlDepuisEcran('<p>a <span style="font-size: 14px;">b <span>c</span></span></p>'), '<p>a b c</p>');
    assert.equal(htmlDepuisEcran('<p><span class="qcm-pictogramme" aria-hidden="true">👉</span> Lis</p>'),
      '<p><span class="qcm-pictogramme" aria-hidden="true">👉</span> Lis</p>');
  });

  it('écrit le gras et l\'italique du clavier comme le reste du document', () => {
    assert.equal(htmlDepuisEcran('<p><b>a</b> <i>b</i></p>'), '<p><strong>a</strong> <em>b</em></p>');
  });

  it('retire les <br> de fin de bloc et les paragraphes vides', () => {
    assert.equal(htmlDepuisEcran('<p>a<br></p><p><br></p><p>&nbsp;</p><li>b<br></li>'), '<p>a</p><li>b</li>');
  });

  it('garde un saut de ligne voulu au milieu d\'un paragraphe', () => {
    assert.equal(htmlDepuisEcran('<p>a<br>b</p>'), '<p>a<br>b</p>');
  });
});

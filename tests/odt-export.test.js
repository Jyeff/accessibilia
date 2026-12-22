import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildOdt, buildOdtContentXml } from '../src/scripts/odt-export.js';

const sampleBody = '<h1>Titre</h1>'
  + '<h2 class="page-break" style="page-break-before:always">Questions</h2>'
  + '<table class="qcm-consigne-bloc"><tbody><tr><td bgcolor="#EAF3FC">'
  + '<p class="qcm-consigne"><span class="qcm-pictogramme">✏️ </span><strong>Pour répondre :</strong></p>'
  + '<ol class="qcm-consigne-etapes"><li>CHOISIS l\'outil</li><li>COCHEZ LA bonne case (une seule réponse).</li></ol>'
  + '</td></tr></tbody></table>'
  + '<p class="qcm-amorce">Quel instrument&nbsp;?</p>'
  + '<p class="qcm-prop">☐ <strong>a.</strong> compas</p>'
  + '<p class="qcm-prop">☐ <strong>b.</strong> rapporteur</p>';

describe('buildOdtContentXml — conversion HTML → ODF', () => {
  const xml = buildOdtContentXml(sampleBody);

  it('produit un content.xml ODF valide en surface', () => {
    assert.ok(xml.startsWith('<?xml'));
    assert.ok(xml.includes('<office:document-content'));
    assert.ok(xml.includes('<office:text>') && xml.includes('</office:text>'));
  });

  it('mappe les titres et le saut de page (intro seule en tête)', () => {
    assert.ok(xml.includes('<text:h'));
    assert.ok(xml.includes('fo:break-before="page"'));
  });

  it('conserve l\'encadré « Pour répondre » à fond pâle (cellule colorée)', () => {
    assert.ok(xml.includes('fo:background-color="#EAF3FC"'));
    assert.ok(xml.includes('Pour répondre'));
    assert.ok(xml.includes('<table:table'));
  });

  it('indente les propositions (retrait suspendu) et met l\'emphase en gras, jamais en italique', () => {
    assert.ok(xml.includes('fo:text-indent="-0.6cm"'));
    assert.ok(xml.includes('fo:font-weight="bold"'));
    assert.ok(!/font-style="italic"/.test(xml));
  });

  it('numérote la consigne via une liste ordonnée', () => {
    assert.ok(xml.includes('<text:list'));
    assert.ok(xml.includes('style:num-format="1"'));
  });

  it('échappe le XML et décode les entités HTML (&nbsp; → espace)', () => {
    assert.ok(!xml.includes('&nbsp;'));
    assert.ok(!xml.includes('<strong>')); // les balises HTML sont converties, pas recopiées
  });
});

describe('buildOdt — paquet ODF (ZIP)', () => {
  const bytes = buildOdt(sampleBody);

  it('renvoie un Uint8Array commençant par la signature ZIP « PK »', () => {
    assert.ok(bytes instanceof Uint8Array);
    assert.equal(bytes[0], 0x50);
    assert.equal(bytes[1], 0x4b);
  });

  it('place « mimetype » en première entrée, non compressée, à l\'offset 38 (exigence ODF)', () => {
    const head = Buffer.from(bytes.slice(30, 38)).toString('latin1');
    assert.equal(head, 'mimetype');
    const mime = Buffer.from(bytes.slice(38, 38 + 39)).toString('latin1');
    assert.equal(mime, 'application/vnd.oasis.opendocument.text');
  });
});

describe('ODT — image embarquée', () => {
  const PNG_1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  it('embarque une image data-URI (Pictures/ + draw:frame + manifeste)', () => {
    const out = buildOdt('<figure><img src="' + PNG_1x1 + '" width="10" height="10"/></figure><p>Description.</p>');
    const s = Buffer.from(out).toString('latin1'); // ZIP « stored » → texte lisible dans les octets
    assert.ok(s.includes('draw:frame'), 'draw:frame présent');
    assert.ok(s.includes('Pictures/img1.png'), 'entrée image nommée');
    assert.ok(s.includes('manifest:media-type="image/png"'), 'manifeste référence l\'image');
  });

  it('sans image : aucun Pictures/ ni draw:frame', () => {
    const s = Buffer.from(buildOdt('<p>Juste du texte.</p>')).toString('latin1');
    assert.ok(!s.includes('draw:frame'));
    assert.ok(!s.includes('Pictures/'));
  });

  it('ajoute l\'alternative textuelle (svg:title/svg:desc) depuis l\'attribut alt', () => {
    // buildOdtContentXml renvoie une chaîne (pas des octets ZIP) → les accents matchent.
    const xml = buildOdtContentXml('<img src="' + PNG_1x1 + '" width="10" height="10" alt="Graphique du taux de chômage"/>');
    assert.ok(xml.includes('<svg:title>Graphique du taux de chômage</svg:title>'), 'svg:title = alt');
    assert.ok(xml.includes('<svg:desc>Graphique du taux de chômage</svg:desc>'), 'svg:desc = alt');
  });
});

describe('ODT — accessibilité des tableaux', () => {
  it('déclare la ligne d\'en-tête (<th>) en table:table-header-rows', () => {
    const html = '<table><thead><tr><th>Original</th><th>Simplifié</th></tr></thead>'
      + '<tbody><tr><td>Puissances</td><td>grands pays</td></tr></tbody></table>';
    const xml = buildOdtContentXml(html);
    assert.ok(xml.includes('<table:table-header-rows>'), 'bloc d\'en-tête présent');
    // La ligne d'en-tête est DANS le bloc header, la ligne de corps est APRÈS.
    const headerBlock = xml.slice(xml.indexOf('<table:table-header-rows>'), xml.indexOf('</table:table-header-rows>'));
    assert.ok(headerBlock.includes('Original') && headerBlock.includes('Simplifié'), 'les th sont dans l\'en-tête');
    assert.ok(!headerBlock.includes('Puissances'), 'les td de corps ne sont pas dans l\'en-tête');
  });

  it('sans ligne d\'en-tête : pas de table:table-header-rows', () => {
    const xml = buildOdtContentXml('<table><tbody><tr><td>a</td><td>b</td></tr></tbody></table>');
    assert.ok(!xml.includes('table:table-header-rows'));
  });
});

describe('ODT — dimensions des images', () => {
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const taille = (xml) => {
    const m = /svg:width="([\d.]+)cm" svg:height="([\d.]+)cm"/.exec(xml);
    return m ? { w: Number(m[1]), h: Number(m[2]) } : null;
  };

  it('respecte la largeur déclarée en pixels (96 dpi)', () => {
    // Sans cela, chaque pictogramme d'une bande sortait à 15 cm de large.
    const t = taille(buildOdtContentXml(`<img src="${PNG}" width="96" height="96"/>`));
    assert.equal(t.w, 2.54, '96 px = 1 pouce = 2,54 cm');
    assert.equal(t.h, 2.54);
  });

  it('conserve le rapport hauteur/largeur', () => {
    const t = taille(buildOdtContentXml(`<img src="${PNG}" width="96" height="48"/>`));
    assert.equal(t.w, 2.54);
    assert.equal(t.h, 1.27);
  });

  it('bride les grandes images à 15 cm (photo importée)', () => {
    // Le module déficience visuelle envoie des images jusqu'à 1400 px : elles
    // doivent rester bornées à la largeur de page, comme avant.
    const t = taille(buildOdtContentXml(`<img src="${PNG}" width="1400" height="700"/>`));
    assert.equal(t.w, 15);
    assert.equal(t.h, 7.5);
  });

  it('retombe sur 15 cm quand aucune dimension n\'est déclarée', () => {
    const t = taille(buildOdtContentXml(`<img src="${PNG}"/>`));
    assert.equal(t.w, 15);
    assert.equal(t.h, 10);
  });
});

describe('ODT — alignement et largeurs de colonnes', () => {
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  it('centre un paragraphe portant text-align:center', () => {
    // La feuille CSS du .doc n'est pas lue par ODF : sans cela, le mot sous un
    // pictogramme restait collé à gauche de sa case.
    const xml = buildOdtContentXml('<p style="text-align:center">chat</p>');
    assert.match(xml, /fo:text-align="center"/);
  });

  it('gère les autres alignements', () => {
    assert.match(buildOdtContentXml('<p style="text-align:right">x</p>'), /fo:text-align="end"/);
    assert.match(buildOdtContentXml('<p style="text-align:justify">x</p>'), /fo:text-align="justify"/);
  });

  it('laisse le paragraphe standard aligné à gauche', () => {
    // On vise le paragraphe : des styles centrés (Ppied…) sont toujours déclarés
    // dans l'en-tête du document, leur présence ne prouve rien.
    const xml = buildOdtContentXml('<p>Texte normal.</p>');
    assert.match(xml, /<text:p text:style-name="Standard">Texte normal\.<\/text:p>/);
  });

  it('centre aussi une image portant text-align:center', () => {
    const xml = buildOdtContentXml(`<img src="${PNG}" width="96" height="96" style="text-align:center"/>`);
    assert.match(xml, /fo:text-align="center"/);
    assert.match(xml, /draw:image/);
  });

  it('répartit les colonnes selon les largeurs déclarées', () => {
    // Sans largeurs, la colonne du numéro d'un séquentiel occupait autant de
    // place que le pictogramme : ODF répartit à parts égales par défaut.
    const html = '<table><tr><td width="40">1</td><td width="130">img</td><td width="300">mot</td></tr></table>';
    const xml = buildOdtContentXml(html);
    assert.match(xml, /style:rel-column-width="40\*"/);
    assert.match(xml, /style:rel-column-width="130\*"/);
    assert.match(xml, /style:rel-column-width="300\*"/);
    assert.ok(!/number-columns-repeated/.test(xml), 'colonnes distinctes, pas répétées');
  });

  it('lit aussi la largeur depuis style="width:Npx"', () => {
    const xml = buildOdtContentXml('<table><tr><td style="width:50px">a</td><td style="width:200px">b</td></tr></table>');
    assert.match(xml, /style:rel-column-width="50\*"/);
    assert.match(xml, /style:rel-column-width="200\*"/);
  });

  it('retombe sur des colonnes égales si une largeur manque', () => {
    const xml = buildOdtContentXml('<table><tr><td width="40">a</td><td>b</td></tr></table>');
    assert.match(xml, /number-columns-repeated="2"/);
  });
});

describe('ODT — alignement vertical des cellules', () => {
  it('centre verticalement une cellule marquée valign="middle"', () => {
    // ODF aligne en haut par défaut : le texte d'un séquentiel flottait loin
    // du pictogramme qu'il légende.
    const xml = buildOdtContentXml('<table><tr><td valign="middle">étape</td></tr></table>');
    assert.match(xml, /style:vertical-align="middle"/);
  });

  it('laisse l\'alignement par défaut sans attribut', () => {
    assert.ok(!/style:vertical-align/.test(buildOdtContentXml('<table><tr><td>x</td></tr></table>')));
  });

  it('ignore une valeur d\'alignement inconnue', () => {
    assert.ok(!/style:vertical-align/.test(buildOdtContentXml('<table><tr><td valign="baseline">x</td></tr></table>')));
  });
});

describe('métadonnées du .odt (RGAA 13.3)', () => {
  it('donne au document le titre de son premier titre, et la langue française', async () => {
    const { buildOdtMetaXml, titreDocument } = await import('../src/scripts/odt-export.js');
    assert.equal(titreDocument('<p>x</p><h2>Le cycle de l&#39;eau <strong>&amp; la pluie</strong></h2>'), "Le cycle de l'eau & la pluie");
    assert.equal(titreDocument('<p>sans titre</p>'), "Document InclusIA Vaud");
    const meta = buildOdtMetaXml('<h1>A &lt; B</h1>');
    assert.match(meta, /<dc:title>A &lt; B<\/dc:title>/);
    assert.match(meta, /<dc:language>fr-FR<\/dc:language>/);
  });
});

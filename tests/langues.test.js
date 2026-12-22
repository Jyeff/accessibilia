import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CHOIX } from '../src/data/formulaires.js';
import { attributsLangue, marquerColonnesDeLangue } from '../src/scripts/langues.js';

describe('langue des traductions (RGAA 8.7 et 8.10)', () => {
  it('donne un code à chaque langue proposée par Allophone', () => {
    assert.deepEqual(CHOIX.langues.filter((l) => !attributsLangue(l)), []);
  });

  it('écrit de droite à gauche l\'arabe, le dari, le pachto et l\'ourdou', () => {
    for (const l of ['Arabe', 'Dari', 'Pachto', 'Ourdou']) assert.equal(attributsLangue(l).dir, 'rtl', l);
    assert.deepEqual(attributsLangue('Tigrigna'), { lang: 'ti', dir: 'ltr' });
    assert.equal(attributsLangue('Klingon'), null);
    assert.match(marquerColonnesDeLangue('<table><tr><th>Mot</th><th>Traduction en arabe</th></tr><tr><td>eau</td><td>ماء</td></tr></table>'), /<td>eau<\/td><td lang="ar" dir="rtl">/);
  });

  it('marque la colonne de traduction d\'un tableau bilingue, et elle seule', () => {
    const html = '<table><thead><tr><th>Mot (français)</th><th>Traduction (arabe)</th></tr></thead><tbody><tr><td>paysage</td><td>منظر</td></tr></tbody></table>';
    const r = marquerColonnesDeLangue(html);
    assert.match(r, /<td>paysage<\/td><td lang="ar" dir="rtl">منظر<\/td>/);
  });

  it('laisse intact un tableau sans colonne de langue', () => {
    const html = '<table><thead><tr><th>Mot</th><th>Sens</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr></tbody></table>';
    assert.equal(marquerColonnesDeLangue(html), html);
  });
});

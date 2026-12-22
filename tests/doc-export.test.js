import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildDocHtml } from '../src/scripts/doc-export.js';

describe('buildDocHtml — formatage CUA de l\'export .doc', () => {
  const html = buildDocHtml('<h1>Titre</h1><p>Contenu</p>', 'Test');

  it('utilise la police Arial', () => {
    assert.match(html, /font-family:\s*Arial/);
  });

  it('impose le corps 14pt', () => {
    assert.match(html, /font-size:\s*14pt/);
  });

  it('impose l\'interligne 1,5', () => {
    assert.match(html, /line-height:\s*1\.5/);
  });

  it('désactive l\'italique', () => {
    assert.match(html, /font-style:\s*normal/);
  });

  it('intègre le contenu fourni dans un document complet', () => {
    assert.ok(html.includes('<h1>Titre</h1>'));
    assert.ok(html.startsWith('<!DOCTYPE html>'));
    assert.ok(html.includes('<title>Test</title>'));
  });

  it('gère un contenu vide sans planter', () => {
    const empty = buildDocHtml('', undefined);
    assert.ok(empty.includes('<body></body>'));
  });

  /* Régression mise en page Word — les questions se retrouvaient « collées » et les
     propositions n'étaient pas indentées (Word écrase les marges des <div>). */
  it('sépare les questions via la marge du titre <h3> (Word ignore les marges de <div>)', () => {
    assert.match(html, /\.qcm-question h3\s*\{[^}]*margin:\s*\d+pt/);
  });

  it('indente les propositions avec une suspension (retrait à gauche + text-indent négatif)', () => {
    assert.match(html, /\.qcm-prop\s*\{[^}]*margin:[^}]*\dem;[^}]*text-indent:\s*-/);
    assert.match(html, /\.qcm-corrige-prop\s*\{[^}]*margin:[^}]*\dem;[^}]*text-indent:\s*-/);
  });
});

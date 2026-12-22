/**
 * Export Markdown (.md) de la fenêtre « Télécharger » : le HTML du résultat, corrections à
 * l'écran comprises, redevient un Markdown lisible, avec l'en-tête et le rappel des autres
 * formats. Et les formats sont dans le même ordre pour tous les modules.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { marked } from 'marked';
import { htmlVersMarkdown, documentMarkdown } from '../src/scripts/markdown-export.js';
import { FORMATS_EXPORT } from '../src/scripts/formats-export.js';
import { nomHorodate } from '../src/scripts/export-filename.js';

const MD = [
  '# Séance', '', 'Un **objectif** et *une* idée.', '', '## Étapes', '',
  '1. Lire le texte', '2. Répondre :', '   - question A', '   - question B', '',
  '| Temps | Activité |', '| --- | --- |', '| 10 min | Lecture à voix haute |', '| 5 min | Bilan & reprise |', '',
  '> Point de vigilance', '', 'Voir [Éduscol](https://eduscol.education.fr).',
].join('\n');

describe('HTML du résultat vers Markdown', () => {
  it('rend le Markdown d’origine, à la forme près', () => {
    const rendu = htmlVersMarkdown(marked.parse(MD));
    assert.equal(rendu, MD);
  });

  it('garde une correction faite à l’écran (HTML de htmlDepuisEcran)', () => {
    const html = '<h2>Consigne</h2><p>Lis le <strong>texte</strong> puis<br>réponds.</p><ul><li><p>un</p></li><li>deux &amp; trois</li></ul>';
    assert.equal(htmlVersMarkdown(html), '## Consigne\n\nLis le **texte** puis  \nréponds.\n\n- un\n- deux & trois');
  });

  it('protège les barres dans un tableau et complète les lignes courtes', () => {
    const html = '<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>x | y</td></tr></tbody></table>';
    assert.equal(htmlVersMarkdown(html), '| A | B |\n| --- | --- |\n| x \\| y |  |');
  });

  it('ne recopie pas une image en data: ni un lien javascript:', () => {
    const html = '<p><img src="data:image/png;base64,AAAA" alt="chat"> <a href="javascript:alert(1)">ici</a></p>';
    assert.equal(htmlVersMarkdown(html), '[chat] ici');
  });

  it('supporte une entrée vide ou absente', () => {
    assert.equal(htmlVersMarkdown(''), '');
    assert.equal(htmlVersMarkdown(null), '');
  });
});

describe('fichier .md', () => {
  const doc = documentMarkdown('<p>Texte — avec un tiret long.</p>', { titre: 'Concevoir une séance', date: new Date(2026, 10, 8) });

  it('porte le module et la date en tête, le rappel de relecture à la fin', () => {
    assert.match(doc, /^\*Concevoir une séance · 8 novembre 2026\*\n/);
    assert.match(doc, /À relire et à adapter avant de l'utiliser avec un élève\.\*\n$/);
  });

  it('ne garde aucun tiret long', () => {
    assert.equal(/[–—]/.test(doc), false);
  });

  it('est horodaté comme les autres fichiers', () => {
    assert.match(nomHorodate('inclusia-resultat.md', new Date(2026, 10, 8, 20, 29)), /^inclusia-resultat-2026-11-08-20h29\.md$/);
  });
});

describe('formats de la fenêtre « Télécharger »', () => {
  it('même ordre pour les résultats et les pictogrammes', () => {
    assert.deepEqual(FORMATS_EXPORT.map((f) => f.id), ['doc', 'odt', 'pdf', 'md']);
  });

  it('aucun composant ne garde sa propre liste de formats', () => {
    for (const f of ['ResultPanel']) {
      const src = readFileSync(new URL(`../src/components/ui/${f}.astro`, import.meta.url), 'utf8');
      assert.equal(/nom: '(?:PDF|Word)/.test(src), false, f);
    }
  });

  it('le bouton « Copier » du résultat a disparu', () => {
    const src = readFileSync(new URL('../src/components/ui/ResultPanel.astro', import.meta.url), 'utf8');
    assert.equal(src.includes('aria-label="Copier le texte"'), false);
  });
});

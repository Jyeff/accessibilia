import { test } from 'node:test';
import assert from 'node:assert/strict';
import { latexToText, demathHtml } from '../src/scripts/latex-to-text.js';

test('fractions → (a)/(b)', () => {
  assert.equal(latexToText('\\frac{a}{b}'), '(a)/(b)');
  assert.equal(latexToText('\\frac{1}{2} + \\frac{3}{4}'), '(1)/(2) + (3)/(4)');
});

/**
 * Constaté au banc d'essai (module Différenciation, énoncé de maths de 3e) : le
 * modèle écrit `\dfrac34` et `\dfrac{9}{16}\pi`. La forme SANS accolades est
 * valide en LaTeX ; elle n'était pas convertie et ressortait « dfrac34 » dans le
 * .doc, le .odt et le .pdf — invisible à l'écran, où KaTeX l'affichait bien.
 */
test('fractions sans accolades et variantes d affichage', () => {
  assert.equal(latexToText('\\frac34'), '(3)/(4)');
  assert.equal(latexToText('\\dfrac34'), '(3)/(4)');
  assert.equal(latexToText('\\tfrac12'), '(1)/(2)');
  assert.equal(latexToText('\\cfrac12'), '(1)/(2)');
  assert.equal(latexToText('\\dfrac{9}{16}\\pi'), '(9)/(16)π');
  // Formes mixtes : une accolade d'un côté, un jeton seul de l'autre.
  assert.equal(latexToText('\\frac{a+b}2'), '(a+b)/(2)');
  assert.equal(latexToText('\\frac a{b+c}'), '(a)/(b+c)');
  // Le cas exact renvoyé par le modèle, unités comprises.
  assert.equal(latexToText('r=\\dfrac34\\;{\\text{cm}}'), 'r=(3)/(4) cm');
});

test('racine sans accolades', () => {
  assert.equal(latexToText('\\sqrt2'), '√(2)');
});

test('puissances en exposant unicode', () => {
  assert.equal(latexToText('x^2'), 'x²');
  assert.equal(latexToText('x^{2}'), 'x²');
  assert.equal(latexToText('10^{-3}'), '10⁻³');
});

test('indices en indice unicode', () => {
  assert.equal(latexToText('x_1'), 'x₁');
  assert.equal(latexToText('a_{12}'), 'a₁₂');
});

test('racines', () => {
  assert.equal(latexToText('\\sqrt{2}'), '√(2)');
  assert.equal(latexToText('\\sqrt[3]{x}'), '³√(x)');
});

test('symboles et grec', () => {
  assert.equal(latexToText('3 \\times 4'), '3 × 4');
  assert.equal(latexToText('a \\leq b'), 'a ≤ b');
  assert.equal(latexToText('\\pi r^2'), 'π r²');
  assert.equal(latexToText('\\Delta'), 'Δ');
});

test('\\left \\right et \\text', () => {
  assert.equal(latexToText('\\left(x+1\\right)'), '(x+1)');
  assert.equal(latexToText('\\text{aire} = L \\times l'), 'aire = L × l');
});

test('exposant non mappable → repli ^( )', () => {
  assert.equal(latexToText('x^{a+b+c}'), 'x^(a+b+c)');
});

test('demathHtml convertit tous les délimiteurs et ré-échappe', () => {
  assert.equal(demathHtml('<p>Aire : $\\frac{b \\times h}{2}$.</p>'), '<p>Aire : (b × h)/(2).</p>');
  assert.equal(demathHtml('Bloc : $$x^2 + y^2 = r^2$$'), 'Bloc : x² + y² = r²');
  assert.equal(demathHtml('En ligne \\(a \\neq b\\) fin'), 'En ligne a ≠ b fin');
});

test('demathHtml : entités HTML décodées puis ré-échappées (a<b)', () => {
  // renderedResult stocke la source échappée : $a&lt;b$
  assert.equal(demathHtml('$a &lt; b$'), 'a &lt; b');
});

test('demathHtml laisse le HTML non-mathématique intact', () => {
  assert.equal(demathHtml('<h2>Titre</h2><p>Sans maths</p>'), '<h2>Titre</h2><p>Sans maths</p>');
});

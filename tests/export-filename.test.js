import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { horodatage, nomHorodate } from '../src/scripts/export-filename.js';

/**
 * Garde-fou de l'horodatage des exports.
 *
 * Tous les exports s'appelaient `inclusia-resultat.odt`, quel que soit le module :
 * deux générations d'affilée et l'enseignant ne savait plus lequel imprimer.
 * Le tampon est posé dans la couche téléchargement — un seul point de passage pour
 * les 42 appels d'export du site.
 */

const REF = new Date(2026, 7, 17, 22, 30); // 17 août 2026, 22 h 30 — heure locale

describe('horodatage des exports', () => {
  it('produit un tampon trié alphabétiquement et lisible', () => {
    assert.equal(horodatage(REF), '2026-08-17-22h30');
  });

  it('complète les nombres à un chiffre', () => {
    assert.equal(horodatage(new Date(2026, 0, 5, 9, 7)), '2026-01-05-09h07');
  });

  it("s'insère AVANT l'extension, pas après", () => {
    // Un tampon après l'extension casserait l'ouverture du fichier.
    assert.equal(nomHorodate('inclusia-resultat.odt', REF), 'inclusia-resultat-2026-08-17-22h30.odt');
    assert.equal(nomHorodate('inclusia-adaptations-tsa.doc', REF), 'inclusia-adaptations-tsa-2026-08-17-22h30.doc');
    assert.equal(nomHorodate('inclusia-qcm.xml', REF), 'inclusia-qcm-2026-08-17-22h30.xml');
  });

  it('accepte un nom sans extension (chemin PDF)', () => {
    assert.equal(nomHorodate('inclusia-bande', REF), 'inclusia-bande-2026-08-17-22h30');
  });

  it('ne prend pas un point quelconque pour une extension', () => {
    assert.equal(nomHorodate('inclusia-v1.2', REF), 'inclusia-v1.2-2026-08-17-22h30');
  });

  it('n’empile pas deux tampons si on l’applique deux fois', () => {
    const une = nomHorodate('inclusia-resultat.odt', REF);
    assert.equal(nomHorodate(une, new Date(2026, 7, 18, 8, 0)), une);
  });

  it('retombe sur un nom par défaut plutôt que de produire un fichier sans nom', () => {
    assert.equal(nomHorodate('', REF), 'inclusia-vaud-document-2026-08-17-22h30');
    assert.equal(nomHorodate(null, REF), 'inclusia-vaud-document-2026-08-17-22h30');
  });

  it('est câblé dans chaque couche de téléchargement', () => {
    // Le tampon vit là et nulle part ailleurs : si une couche l'oublie, ses exports
    // repartent tous avec le même nom, sans que rien ne le signale.
    for (const f of ['doc-export.js', 'odt-export.js', 'markdown-export.js']) {
      const src = readFileSync(`src/scripts/${f}`, 'utf-8');
      assert.match(src, /nomHorodate\(/, `${f} : horodatage absent`);
    }
  });

  it('aucun composant ne contourne la couche en horodatant lui-même', () => {
    // 42 appels d'export : la tentation serait de stamper au cas par cas et d'en
    // oublier. Le tampon doit rester au seul endroit qui les traverse tous.
    const dirs = ['src/components/modules', 'src/components/ui'];
    for (const dir of dirs) {
      for (const f of readdirSync(dir).filter((x) => x.endsWith('.astro'))) {
        assert.ok(!readFileSync(`${dir}/${f}`, 'utf-8').includes('nomHorodate'),
          `${f} : horodate lui-même au lieu de laisser la couche téléchargement le faire`);
      }
    }
  });
});

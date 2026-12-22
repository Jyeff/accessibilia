import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { champVide, champsManquants, libelleNettoye, messageChamp, annonceErreurs } from '../src/scripts/champs-requis.js';

const texte = (libelle, valeur, visible = true) => ({ type: 'texte', libelle, valeur, visible });
const radio = (groupe, coche, visible = true) => ({ type: 'radio', groupe, coche, visible, libelle: groupe });

describe('champs obligatoires', () => {
  it('considère vide un champ fait d\'espaces', () => {
    assert.equal(champVide(texte('a', '   ')), true);
    assert.equal(champVide(texte('a', 'x')), false);
    assert.equal(champVide({ type: 'select', valeur: '' }), true);
  });

  it('rend les champs vides dans l\'ordre du formulaire', () => {
    const r = champsManquants([texte('Texte', ''), texte('Niveau', 'CE1'), { type: 'select', libelle: 'Discipline', valeur: '', visible: true }]);
    assert.deepEqual(r.map((c) => c.libelle), ['Texte', 'Discipline']);
  });

  it('ignore un champ masqué (champ « Autre » replié, autre mode du QCM)', () => {
    assert.deepEqual(champsManquants([texte('Précisez', '', false)]), []);
  });

  it('compte un groupe radio une seule fois, et seulement si rien n\'est coché', () => {
    assert.equal(champsManquants([radio('mode', false), radio('mode', false), radio('mode', false)]).length, 1);
    assert.equal(champsManquants([radio('mode', false), radio('mode', true)]).length, 0);
  });

  it('tient un groupe de cases pour rempli dès qu\'une case est cochée', () => {
    // Émotions et relations : au moins un comportement observé, pas une case précise.
    const cases = (coches, visible = true) => ({ type: 'cases', libelle: 'Comportements observés', coches, visible });
    assert.equal(champVide(cases(0)), true);
    assert.equal(champVide(cases(2)), false);
    assert.equal(champVide({ type: 'cases' }), true, 'un groupe sans compte est vide, pas rempli');
    assert.deepEqual(champsManquants([cases(0), texte('Niveau', 'CE2'), cases(1)]).map((c) => c.coches), [0]);
    assert.deepEqual(champsManquants([cases(0, false)]), [], 'groupe masqué : ignoré');
    assert.match(messageChamp('cases'), /cochez au moins une case/);
  });

  it('nettoie l\'astérisque du libellé', () => {
    assert.equal(libelleNettoye(' Texte source *\n'), 'Texte source');
  });

  it('dit quoi faire selon le type de champ', () => {
    assert.match(messageChamp('select'), /choisissez une valeur/);
    assert.match(messageChamp('radio'), /choisissez une option/);
    assert.match(messageChamp('texte'), /vide/);
  });

  it('annonce le nombre et le nom des champs vides', () => {
    assert.equal(annonceErreurs(['Texte source *']), 'Un champ obligatoire est vide : Texte source.');
    assert.equal(annonceErreurs(['A', 'B', 'C']), '3 champs obligatoires sont vides : A, B et C.');
    assert.equal(annonceErreurs([]), '');
  });
});

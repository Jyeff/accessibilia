import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { verifierDonnees } from '../src/scripts/rgpd-guard.js';
import { EXEMPLES } from '../src/data/exemples.js';

const ids = (t) => verifierDonnees(t).map((a) => a.id);
describe('garde-fou sur les données personnelles', () => {
  const cas = {
    phone: ['021 316 32 32', '+41 79 123 45 67', '0041 21 316 32 32', '079/123.45.67'],
    avs: ['756.1234.5678.97'],
    email: ['parent@exemple.ch'],
    address: ['habite rue du Lac 12', 'chemin des Fleurs 3b, Morges'],
    birth: ['née le 3 mai 2016', 'date de naissance : 2015'],
    diagnosis: ['Il est dyslexique', 'suspicion de TDAH'],
    name: ['Le travail de Jean Dupont'],
  };
  for (const [id, textes] of Object.entries(cas)) {
    for (const t of textes) it(`${id} : ${t}`, () => assert.ok(ids(t).includes(id), ids(t).join()));
  }
  it('laisse passer les exemples du site et un énoncé ordinaire', () => {
    for (const e of Object.values(EXEMPLES).flatMap((x) => Object.values(x))) assert.deepEqual(ids(Object.values(e).filter((v) => typeof v === 'string').join('\n')), []);
    assert.deepEqual(ids('En 1848, 26 cantons. Calcule 021 + 316. Place 12 jetons.'), []);
    assert.deepEqual(ids('Les villes au Moyen Âge et les Temps modernes.'), []);
    assert.deepEqual(ids(''), []);
  });
});

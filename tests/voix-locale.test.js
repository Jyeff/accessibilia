import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { choisirVoixLocale } from '../src/scripts/voix-locale.js';

// Relevé réel d'Edge 154 sous Windows 11 (extrait) : voix installées puis voix en ligne.
const EDGE_WINDOWS = [
  { name: 'Microsoft Hortense - French (France)', lang: 'fr-FR', localService: true, default: true },
  { name: 'Microsoft Julie - French (France)', lang: 'fr-FR', localService: true },
  { name: 'Microsoft Denise Online (Natural) - French (France)', lang: 'fr-FR', localService: false },
  { name: 'Microsoft Sylvie Online (Natural) - French (Canada)', lang: 'fr-CA', localService: false },
  { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', localService: false },
];

describe('choisirVoixLocale', () => {
  it('retient la voix française installée par défaut', () => {
    assert.equal(choisirVoixLocale(EDGE_WINDOWS).name, 'Microsoft Hortense - French (France)');
  });

  it('ne rend jamais une voix en ligne, même française', () => {
    const enLigneSeulement = EDGE_WINDOWS.filter((v) => !v.localService).concat({ name: 'Google français', lang: 'fr-FR', localService: false });
    assert.equal(choisirVoixLocale(enLigneSeulement), null);
  });

  it('ne se rabat pas sur une voix locale d\'une autre langue', () => {
    assert.equal(choisirVoixLocale([{ name: 'Microsoft Zira Desktop', lang: 'en-US', localService: true, default: true }]), null);
  });

  it('préfère fr-FR à une autre variante régionale', () => {
    const voix = [
      { name: 'Amélie', lang: 'fr-CA', localService: true, default: true },
      { name: 'Thomas', lang: 'fr_FR', localService: true },
    ];
    assert.equal(choisirVoixLocale(voix).name, 'Thomas');
  });

  it('accepte une variante régionale si c\'est la seule voix locale', () => {
    assert.equal(choisirVoixLocale([{ name: 'Amélie', lang: 'fr-CA', localService: true }]).name, 'Amélie');
  });

  it('résiste à une liste absente ou vide', () => {
    assert.equal(choisirVoixLocale(undefined), null);
    assert.equal(choisirVoixLocale([]), null);
    assert.equal(choisirVoixLocale([null, {}]), null);
  });
});

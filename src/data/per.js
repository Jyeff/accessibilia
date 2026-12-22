/**
 * Années, cycles et choix du Plan d'études romand : fonctions de lecture de la table
 * `objectifs.js`, sans DOM, donc testables sous node.
 */
import { DISCIPLINES } from './objectifs.js';

export const FLS = 'Français langue seconde';
export const AUTRE = 'Autre ou interdisciplinaire';

export const NIVEAUX = [
  { cycle: 1, label: 'Cycle 1', items: ['1P', '2P', '3P', '4P', 'Classe multi-âges du cycle 1'] },
  { cycle: 2, label: 'Cycle 2', items: ['5P', '6P', '7P', '8P', 'Classe multi-âges du cycle 2'] },
];

export function cycleDuNiveau(niveau) {
  const g = NIVEAUX.find((x) => x.items.includes(niveau));
  return g ? g.cycle : 0;
}

/** Disciplines enseignées cette année-là : l'allemand dès la 5P, l'anglais dès la 7P. */
export function disciplinesDuNiveau(niveau) {
  const cycle = cycleDuNiveau(niveau);
  if (!cycle) return [];
  const annee = parseInt(niveau, 10);
  return DISCIPLINES
    .filter((d) => d.cycle === cycle && (!d.desAnnee || Number.isNaN(annee) || annee >= d.desAnnee))
    .map((d) => d.nom)
    .concat(AUTRE);
}

export function trouverDiscipline(niveau, nom) {
  const cycle = cycleDuNiveau(niveau);
  return DISCIPLINES.find((d) => d.cycle === cycle && d.nom === nom) || null;
}

export function objectifsPour(niveau, nom) {
  const d = trouverDiscipline(niveau, nom);
  return d ? d.objectifs : [];
}

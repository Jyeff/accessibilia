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

/**
 * L'année et l'âge des élèves, pour le rôle donné à l'IA : une IA générale peut confondre « 4P »
 * avec une année d'un autre système, un âge ne laisse pas de doute. Texte vide sans année.
 */
export function classeAvecAge(niveau) {
  const cycle = cycleDuNiveau(niveau);
  if (!cycle) return '';
  const annee = parseInt(niveau, 10);
  if (Number.isNaN(annee)) return `en classe multi-âges (${cycle === 1 ? '4 à 8' : '8 à 12'} ans)`;
  return `en ${annee}P (élèves de ${annee + 3} à ${annee + 4} ans)`;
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

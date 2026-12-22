/**
 * Moyens d'enseignement officiels de la 1P à la 8P, d'après la liste de la DGEO pour l'année
 * scolaire 2026-2027 (juillet 2026). Titres seulement : ni contenu, ni pages. La liste change
 * chaque année : la mettre à jour ici, avec ANNEE_MOYENS.
 * [première année, dernière année, titre]. Une discipline absente n'a pas de moyen dans la liste
 * (arts visuels, activités créatrices : un kit y est annoncé, sans être décrit).
 */
import { cycleDuNiveau } from './per.js';

export const ANNEE_MOYENS = '2026-2027';

const GUIDE = [[1, 2, 'Géographie, Histoire, Sciences de la nature : guide pour l’enseignement 1re-2e'], [3, 4, 'Géographie, Histoire, Sciences de la nature : guide pour l’enseignement 3e-4e']];

export const MOYENS = {
  'Français': [[1, 8, 'moyen d’enseignement romand'], [3, 3, 'Mes premiers pas en lecture']],
  'Mathématiques': [[1, 8, 'moyen d’enseignement romand']],
  'Sciences de la nature': [...GUIDE, [5, 5, 'Séquences valaisannes 5P'], [6, 6, 'Séquences valaisannes 6P'], [7, 7, 'Séquences valaisannes 7P'], [8, 8, 'Séquences valaisannes 8P']],
  'Géographie': [...GUIDE, [5, 5, 'Habiter'], [6, 6, 'Mon canton, un espace…'], [7, 8, 'Une Suisse au pluriel']],
  'Histoire': [...GUIDE, [5, 6, 'L’Atelier de l’histoire 5e-6e'], [7, 8, 'Histoire 7e-8e']],
  'Éthique et cultures religieuses': [[1, 2, 'Un monde en fêtes'], [3, 3, 'Un monde en couleurs 3e'], [4, 4, 'Un monde en couleurs 4e'], [5, 6, 'À la découverte des religions'], [5, 6, 'Les astuces de Baralde et Soélie'], [7, 7, 'Architecture et religions'], [8, 8, 'Merveilles de l’art sacré']],
  'Allemand': [[5, 5, 'Der grüne Max, 5e'], [6, 6, 'Der grüne Max, 6e'], [7, 7, 'Junior 7. Klasse'], [8, 8, 'Junior 8. Klasse']],
  'Anglais': [[7, 7, 'More! 7e'], [8, 8, 'More! 8e']],
  'Musique': [[1, 2, 'Le Jardin des Chansons'], [3, 4, 'La Fête aux chansons'], [5, 6, 'La Foire aux chansons'], [7, 8, 'Le Festival des chansons']],
  'Éducation physique': [[1, 2, 'EPS 4-6 ans, fiches didactiques'], [3, 4, 'EPS 6-8 ans, fiches didactiques'], [5, 6, 'EPS 8-10 ans, fiches didactiques'], [7, 8, 'EPS 10-12 ans, fiches didactiques']],
  'Éducation nutritionnelle': [[1, 4, 'Séquences d’enseignement de la DGEO et de la HEP Vaud']],
  'Éducation numérique': [[1, 4, 'Décodage']],
};

/** Titres pour l'année choisie, ou pour tout le cycle en classe multi-âges. Texte vide sinon. */
export function moyenOfficiel(niveau, discipline) {
  const cycle = cycleDuNiveau(niveau);
  const annee = parseInt(niveau, 10);
  if (!cycle) return '';
  const [min, max] = Number.isNaN(annee) ? (cycle === 1 ? [1, 4] : [5, 8]) : [annee, annee];
  return (MOYENS[discipline] || []).filter(([a, b]) => a <= max && b >= min).map(([, , t]) => t).join(' ; ');
}

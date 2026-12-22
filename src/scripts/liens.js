/** Lien interne : le site est servi sous un sous-chemin (GitHub Pages). */
export const lien = (chemin = '') => import.meta.env.BASE_URL.replace(/\/?$/, '/') + chemin;
export const DEPOT = 'https://github.com/Jyeff/inclusia-vaud';
export const ORIGINE = 'https://forge.apps.education.fr/inclusia/inclusia.forge.apps.education.fr';

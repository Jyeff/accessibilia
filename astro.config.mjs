import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// La version test et la version finale vivent sous deux chemins du même site GitHub Pages :
// scripts/publier.mjs donne le chemin.
export default defineConfig({
  output: 'static',
  site: 'https://jyeff.github.io',
  base: process.env.BASE_SITE || '/inclusia-vaud/test/',
  outDir: process.env.DOSSIER_SORTIE || './dist',
  compressHTML: true,
  vite: { plugins: [tailwindcss()] },
});

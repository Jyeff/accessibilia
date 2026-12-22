/**
 * Construit le site puis le copie dans docs/, le dossier que GitHub Pages publie.
 *   node scripts/publier.mjs test   → docs/test/  (version à essayer)
 *   node scripts/publier.mjs final  → docs/       (version finale, docs/test/ est gardé)
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';

const version = process.argv[2];
if (!['test', 'final'].includes(version)) {
  console.error('Préciser « test » ou « final ».');
  process.exit(1);
}
const sortie = 'dist';
const cible = version === 'test' ? 'docs/test' : 'docs';
const base = version === 'test' ? '/accessibilia/test/' : '/accessibilia/';
rmSync(sortie, { recursive: true, force: true });
execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    BASE_SITE: base,
    DOSSIER_SORTIE: './' + sortie,
    PUBLIC_VERSION_TEST: version === 'test' ? 'oui' : '',
    ASTRO_TELEMETRY_DISABLED: '1',
  },
});
// Liens internes rendus relatifs : le site marche ainsi à n'importe quelle adresse,
// et changer le nom du dépôt ne le casse pas.
for (const nom of readdirSync(sortie, { recursive: true })) {
  if (!/\.(html|css|js)$/.test(nom) || nom.startsWith('vendor')) continue;
  const chemin = join(sortie, nom);
  const texte = readFileSync(chemin, 'utf8');
  const racine = '../'.repeat(nom.split(sep).length - 1) || './';
  let relatif = (nom.endsWith('.js') ? texte.replace(new RegExp('`' + base + '_astro/([^`]+)`', 'g'), 'new URL(`$1`,import.meta.url).href') : texte)
    .replaceAll(`="${base}`, `="${racine}`).replaceAll(`url(${base}`, `url(${racine}`)
    // Chargement à la demande (Vite) : adresse calculée depuis le script lui-même.
    .replaceAll('return`' + base + '`+e', 'return new URL(`../`+e,import.meta.url).href');
  // Espaces insécables avant « : ; ? ! » et dans les guillemets : le signe ne passe pas seul à la ligne.
  // Seulement entre deux balises, hors scripts, styles et textes préformatés.
  if (nom.endsWith('.html')) {
    relatif = relatif.split(/(<(script|style|pre|textarea)\b[\s\S]*?<\/\2>)/).map((m, i) => (i % 3 === 0
      ? m.replace(/>[^<>]+(?=<)/g, (t) => t.replace(/ (?=[:;?!»])/g, '\u00a0').replace(/« /g, '«\u00a0'))
      : i % 3 === 1 ? m : '')).join('');
  }
  if (relatif.replaceAll('https://jyeff.github.io' + base, '').replaceAll('https://github.com/Jyeff' + base, '').includes(base)) throw new Error('Lien absolu restant dans ' + nom);
  if (relatif !== texte) writeFileSync(chemin, relatif);
}
if (existsSync(cible)) {
  for (const nom of readdirSync(cible)) {
    if (version === 'final' && nom === 'test') continue;
    rmSync(join(cible, nom), { recursive: true, force: true });
  }
}
cpSync(sortie, cible, { recursive: true });
writeFileSync('docs/.nojekyll', '');
console.log('Publié dans ' + cible);

/**
 * Construit le site puis le copie dans docs/, le dossier que GitHub Pages publie.
 *   node scripts/publier.mjs test   → docs/test/  (version à essayer)
 *   node scripts/publier.mjs final  → docs/       (version finale, docs/test/ est gardé)
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const version = process.argv[2];
if (!['test', 'final'].includes(version)) {
  console.error('Préciser « test » ou « final ».');
  process.exit(1);
}
const sortie = 'dist';
const cible = version === 'test' ? 'docs/test' : 'docs';
rmSync(sortie, { recursive: true, force: true });
execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    BASE_SITE: version === 'test' ? '/inclusia-vaud/test/' : '/inclusia-vaud/',
    DOSSIER_SORTIE: './' + sortie,
    PUBLIC_VERSION_TEST: version === 'test' ? 'oui' : '',
    ASTRO_TELEMETRY_DISABLED: '1',
  },
});
if (existsSync(cible)) {
  for (const nom of readdirSync(cible)) {
    if (version === 'final' && nom === 'test') continue;
    rmSync(join(cible, nom), { recursive: true, force: true });
  }
}
cpSync(sortie, cible, { recursive: true });
writeFileSync('docs/.nojekyll', '');
console.log('Publié dans ' + cible);

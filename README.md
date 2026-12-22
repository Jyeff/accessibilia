# Accessibilia

Prépare un prompt à copier dans une IA (Copilot, Euria) pour adapter une activité à l'école vaudoise, de la 1P à la 8P, avec le Plan d'études romand (PER). L'application indique aussi quels documents officiels joindre, et à quelles pages. Elle n'envoie rien et ne contient pas d'IA.

Tous les modules partent de la conception universelle de l'apprentissage (CUA) ; la page « Découvrir la démarche » (`src/data/cua.js`) explique les étapes, donne des idées par cycle et cite ses sources.

Cinq modules : concevoir une séance et relire une séance (conception universelle de l'apprentissage), différencier une consigne, accompagner un élève allophone, aménager une évaluation.

Adaptation indépendante, sans caractère officiel.

## Origine et licence

D'après [Inclus'IA](https://forge.apps.education.fr/inclusia/inclusia.forge.apps.education.fr) 3.7.1, d'Emmanuel Gaunard. Modifié en décembre 2026 pour l'école vaudoise : cinq modules, prompts réécrits, table du PER, liste des documents à joindre ; IA intégrée, dictée, lecture d'images et mesure d'audience retirées.

Licence AGPL-3.0-or-later (voir `LICENSE`). Les codes et intitulés du PER sont © CIIP 2024. Les documents officiels ne sont pas publiés ici.

## Travailler sur le projet

```
npm ci
npm test
npm run build:test    # construit docs/test/ (version à essayer)
npm run build:final   # construit docs/ (version finale, garde docs/test/)
```

GitHub Pages publie le dossier `docs/` de la branche `main`.

- `src/data/objectifs.js` : objectifs du PER et pages des cahiers
- `src/data/documents.js` : documents à joindre
- `src/data/instructions.js` : textes donnés à l'IA
- `src/data/formulaires.js` : champs et choix des formulaires
- `src/data/exemples.js` : exemples, un par module et par niveau

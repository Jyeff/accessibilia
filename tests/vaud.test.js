import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { DISCIPLINES } from '../src/data/objectifs.js';
import { NIVEAUX, disciplinesDuNiveau, objectifsPour, cycleDuNiveau } from '../src/data/per.js';
import { documentsAJoindre, formatPages, CAHIERS, BALISES } from '../src/data/documents.js';
import { assembler } from '../src/scripts/assembleur.js';
import { saisieFinale, exempleReconnu, relireSaisie } from '../src/scripts/module-vaud.js';
import { constats, partie } from '../src/scripts/constats.js';
import { CHAMPS, CHOIX } from '../src/data/formulaires.js';
import { EXEMPLES, NIVEAUX_EXEMPLES } from '../src/data/exemples.js';
import { ETAPES, PRINCIPES, CHOISIR, SUPPORT, PIEGES, SOURCES } from '../src/data/cua.js';
import { MOYENS, moyenOfficiel } from '../src/data/moyens.js';
import { MODULES, DEMARCHE } from '../src/data/modules.js';

const slugs = MODULES.map((m) => m.slug);
const HORS_VAUD = /\b(PAP|PPS|AESH|CASNAV|UPE2A|EANA|MDPH|LPI|CE1|CE2|CM1|CM2)\b|Éduscol|Canopé|Cnesco|Éducation nationale|baccalauréat|brevet|soixante-dix|quatre-vingt/;
/** Un exemple par module, pour les tests où le niveau ne compte pas. */
const EX = Object.fromEntries(Object.entries(EXEMPLES).map(([m, e]) => [m, e['5P-6P']]));
const exemple = (m, n = '5P-6P') => assembler(m, saisieFinale(m, { ...CHAMPS[m], ...EXEMPLES[m][n] }));

describe('table du PER', () => {
  it('range chaque objectif dans le bon cycle, avec un titre et des pages', () => {
    for (const d of DISCIPLINES) {
      assert.ok(CAHIERS[d.cahier], d.cahier);
      assert.equal(new Set(d.objectifs.map((o) => o.code)).size, d.objectifs.length);
      for (const o of d.objectifs) {
        if (/\d/.test(o.code)) assert.match(o.code, new RegExp(` ${d.cycle}\\d`), o.code);
        assert.ok(o.titre.length > 10 && o.pages[0] <= o.pages[1], o.code);
      }
    }
  });
  it('propose l’allemand dès la 5P et l’anglais dès la 7P', () => {
    const a = (n) => disciplinesDuNiveau(n);
    assert.ok(!a('4P').includes('Allemand') && a('5P').includes('Allemand'));
    assert.ok(!a('6P').includes('Anglais') && a('7P').includes('Anglais'));
    assert.ok(a('Classe multi-âges du cycle 2').includes('Anglais'));
  });
  it('couvre les années 1P à 8P, et rien d’autre', () => {
    assert.deepEqual(['1P', '4P', '5P', '8P', '9S', ''].map(cycleDuNiveau), [1, 1, 2, 2, 0, 0]);
    assert.equal(objectifsPour('9S', 'Français').length, 0);
  });
});

describe('documents à joindre', () => {
  it('réunit les pages voisines', () => {
    assert.equal(formatPages([[26, 27], [24, 25], [40, 41]]), 'pages 24 à 27, 40 à 41');
  });
  it('nomme le cahier et les pages pour toute discipline, tout module, toute année', () => {
    for (const module of slugs) for (const n of NIVEAUX.flatMap((g) => g.items)) for (const d of disciplinesDuNiveau(n)) {
      const docs = documentsAJoindre({ module, niveau: n, discipline: d });
      if (d === 'Autre ou interdisciplinaire') continue;
      assert.match(docs[0].pages, /^pages \d+ à \d+/, `${module} ${n} ${d}`);
      const c = cycleDuNiveau(n);
      assert.match(docs[0].titre, new RegExp(`cycle ${c}|cycles 1 à 3|Référentiel`));
    }
  });
  it('indique les Balises de l’année et de la discipline, avec la bonne page', () => {
    const b = (niveau, discipline, codes = [], module = 'differencier') => documentsAJoindre({ module, niveau, discipline, codes })
      .filter((x) => x.balises).map((x) => `${x.titre.match(/\dP-\dP/)[0]} ${x.pages}`);
    assert.deepEqual(b('7P', 'Mathématiques', ['MSN 23']), ['7P-8P page 5']);
    assert.deepEqual(b('8P', 'Mathématiques'), ['7P-8P pages 4 à 5']);
    assert.deepEqual(b('3P', 'Français', ['L1 13-14']), ['3P-4P page 5']);
    assert.deepEqual(b('5P', 'Allemand'), ['5P-6P page 4']);
    assert.deepEqual(b('Classe multi-âges du cycle 2', 'Sciences de la nature').length, 2);
    // Pas de Balises pour ces années, ces disciplines ou ces objectifs : rien n'est annoncé.
    for (const r of [b('2P', 'Mathématiques'), b('7P', 'Anglais'), b('6P', 'Histoire'), b('4P', 'Mathématiques', ['MSN 15'])]) assert.deepEqual(r, []);
    for (const [d, parAnnees] of Object.entries(BALISES)) for (const [a, codes] of Object.entries(parAnnees)) {
      const connus = objectifsPour(a[0] + 'P', d).map((o) => o.code);
      for (const c of Object.keys(codes)) assert.ok(connus.includes(c), `${d} ${a} ${c}`);
    }
  });
  it('ajoute l’aide à la planification en mathématiques de la 1P à la 5P, sans la confondre avec les Balises', () => {
    const p = (niveau, discipline, codes = []) => documentsAJoindre({ module: 'concevoir-seance', niveau, discipline, codes }).filter((x) => x.planification).map((x) => x.pages);
    assert.deepEqual(p('1P', 'Mathématiques', ['MSN 12']), ['pages 1 à 2, 4']);
    assert.deepEqual(p('2P', 'Mathématiques', ['MSN 15']), ['pages 1 à 2, 5']);
    assert.deepEqual(p('3P', 'Mathématiques', ['MSN 13']), ['pages 1 à 2, 5']);
    assert.deepEqual(p('4P', 'Mathématiques', ['MSN 14', 'MSN 15']), ['pages 1 à 2, 6']);
    assert.deepEqual(p('5P', 'Mathématiques', ['MSN 23']), ['pages 1 à 2, 7 à 8']);
    assert.deepEqual(p('Classe multi-âges du cycle 1', 'Mathématiques'), ['pages 1 à 5', 'pages 1 à 7', 'pages 1 à 6']);
    assert.deepEqual(p('Classe multi-âges du cycle 2', 'Mathématiques'), ['pages 1 à 11']);
    assert.deepEqual([p('6P', 'Mathématiques'), p('1P', 'Français'), p('5P', 'Sciences de la nature')], [[], [], []]);
    const transition = (niveau) => documentsAJoindre({ module: 'concevoir-seance', niveau, discipline: 'Mathématiques' }).some((x) => /^Transition/.test(x.titre));
    assert.deepEqual(['1P', '2P', '3P', '4P'].map(transition), [false, true, true, false]);
    for (const m of slugs) for (const cadre of m === 'allophone' ? CHOIX.cadres : ['']) for (const niveau of ['1P', '3P', '5P', 'Classe multi-âges du cycle 1']) {
      const t = assembler(m, saisieFinale(m, { ...CHAMPS[m], ...EX[m], cadre, niveau, discipline: 'Mathématiques', codes: [niveau === '5P' ? 'MSN 22' : 'MSN 12'] }));
      assert.equal(/pas le minimum attendu/.test(t), m !== 'amenager-evaluation', m);
      assert.equal(/Balises :/.test(t), niveau !== '1P' && ['differencier', 'amenager-evaluation'].includes(m), m);
      assert.ok(t.length < 8000, `${m} ${cadre} ${niveau} : ${t.length}`);
    }
  });
  it('rappelle le moyen officiel de l’année, et interdit d’en citer le contenu de mémoire', () => {
    assert.equal(moyenOfficiel('6P', 'Géographie'), 'Mon canton, un espace…');
    assert.match(moyenOfficiel('3P', 'Français'), /romand ; Mes premiers pas/);
    assert.match(moyenOfficiel('Classe multi-âges du cycle 2', 'Allemand'), /grüne Max.*Junior 8/);
    for (const [n, d] of [['5P', 'Arts visuels'], ['5P', 'Éducation numérique'], ['', 'Français']]) assert.equal(moyenOfficiel(n, d), '');
    for (const d of Object.keys(MOYENS)) assert.ok(DISCIPLINES.some((x) => x.nom === d), d);
    for (const m of slugs) assert.equal(/Moyen officiel : [^\n]+de mémoire/.test(exemple(m)), m !== 'amenager-evaluation', m);
    // Une discipline n'a jamais le moyen d'une autre année.
    for (const l of Object.values(MOYENS)) for (const [a, b] of l) assert.ok(a <= b && a >= 1 && b <= 8);
  });
  it('les modules présentent les Balises comme un minimum, seulement quand il y en a', () => {
    for (const m of slugs) {
      const t = (niveau, discipline) => assembler(m, saisieFinale(m, { ...CHAMPS[m], niveau, discipline }));
      if (['differencier', 'amenager-evaluation'].includes(m)) assert.match(t('5P', 'Mathématiques'), /Balises : minimum attendu[^\n]*jamais le but/, m);
      else assert.doesNotMatch(t('5P', 'Mathématiques'), /Balises/, m);
      assert.doesNotMatch(t('5P', 'Histoire'), /Balises/, m);
    }
  });
  it('ne mélange pas le titre d’un objectif avec le texte voisin du PER', () => {
    for (const d of DISCIPLINES) for (const o of d.objectifs) assert.doesNotMatch(o.titre, /^(Corps humain|Relation Homme)|,$/, o.code);
  });
  it('propose de joindre un à trois documents, selon le module', () => {
    const n = (module, niveau, discipline) => documentsAJoindre({ module, niveau, discipline }).filter((x) => x.nom).map((x) => x.nom);
    assert.deepEqual(n('concevoir-seance', '5P', 'Français'), ['Cahier « Langues », cycle 2']);
    assert.deepEqual(n('differencier', '5P', 'Français'), ['Cahier « Langues », cycle 2', 'Balises du PER, français 5P-6P']);
    assert.equal(n('amenager-evaluation', '6P', 'Histoire').length, 1);
    assert.equal(n('differencier', 'Classe multi-âges du cycle 2', 'Français').length, 3);
    assert.deepEqual(n('allophone', '6P', 'Français'), ['Cahier « Langues », cycle 2', 'Référentiel français langue seconde']);
    assert.deepEqual(n('allophone', '1P', 'Français langue seconde'), ['Référentiel français langue seconde']);
  });
  it('le prompt ne cite que les documents que la page propose de joindre', () => {
    for (const m of slugs) for (const n of ['2P', '4P', '5P', '8P']) for (const discipline of ['Français', 'Mathématiques']) {
      const t = assembler(m, saisieFinale(m, { ...CHAMPS[m], niveau: n, discipline }));
      const annonce = t.match(/ils priment : ([^\n]+?)\. Suis/)[1].split(' ; ');
      assert.equal(annonce.length, documentsAJoindre({ module: m, niveau: n, discipline }).filter((x) => x.nom).length, `${m} ${n}`);
    }
  });
  it('ajoute le référentiel de langue seconde, une seule fois', () => {
    const t = (d) => documentsAJoindre({ module: 'allophone', niveau: '3P', discipline: d }).filter((x) => /seconde/.test(x.titre)).length;
    assert.equal(t('Mathématiques'), 1);
    assert.equal(t('Français langue seconde'), 1);
  });
  it('ajoute le cadre de l’évaluation au module d’évaluation', () => {
    const docs = documentsAJoindre({ module: 'amenager-evaluation', niveau: '6P', discipline: 'Histoire' });
    assert.ok(docs.some((x) => /Cadre général/.test(x.titre)));
  });
});

describe('instructions', () => {
  it('un exemple par module et par niveau, dans la bonne année', () => {
    for (const m of slugs) {
      assert.deepEqual(Object.keys(EXEMPLES[m]), NIVEAUX_EXEMPLES);
      for (const [n, e] of Object.entries(EXEMPLES[m])) assert.ok(n.split('-').includes(e.niveau), `${m} ${n}`);
    }
  });
  for (const m of slugs) for (const n of NIVEAUX_EXEMPLES) {
    it(`${m} ${n} : complètes, vaudoises, sans champ oublié`, () => {
      const t = exemple(m, n);
      assert.doesNotMatch(t, /\{\w+\}|undefined|\[object/);
      assert.doesNotMatch(t, HORS_VAUD);
      assert.doesNotMatch(t, /[—–]|\p{Extended_Pictographic}/u);
      assert.ok(t.includes(EXEMPLES[m][n].source));
      assert.ok(t.includes(EXEMPLES[m][n].codes[0]));
      assert.match(t, /pages \d+ à \d+/);
      assert.doesNotMatch(t, /[^.]\.\.(\s|$)/);
      assert.ok(t.length < 8000, `${t.length} caractères`);
    });
    it(`${m} ${n} : l’exemple n’emploie que des choix du formulaire`, () => {
      const e = EXEMPLES[m][n];
      assert.deepEqual(Object.keys(e).filter((k) => !(k in CHAMPS[m])), []);
      assert.ok(exemple(m, n).includes((e.attentes || e.but || e.cible).replace(/\.$/, '')));
      assert.ok(disciplinesDuNiveau(e.niveau).includes(e.discipline));
      const codes = objectifsPour(e.niveau, e.discipline).map((o) => o.code);
      assert.ok(e.codes.every((c) => codes.includes(c)));
      const obst = CHOIX.obstacles.flatMap((g) => g.items);
      assert.ok((e.supports || []).every((x) => CHOIX.supports.includes(x)));
      assert.ok((e.options || []).every((x) => CHOIX.options.includes(x)));
      assert.ok((e.obstacles || []).every((x) => obst.includes(x)));
      for (const k of ['besoins', 'universels', 'problemes', 'moyens']) assert.ok((e[k] || []).every((x) => CHOIX[k].includes(x)), k);
      if (e.duree) assert.ok(CHOIX.durees.includes(e.duree) && CHOIX.demarches.includes(e.demarche));
      if (e.temps) assert.ok(CHOIX.temps.includes(e.temps));
    });
  }
  it('allophone : rôle, but et liens suivent le cadre de travail', () => {
    const t = (cadre) => assembler('allophone', saisieFinale('allophone', { ...CHAMPS.allophone, ...EX.allophone, cadre }));
    assert.equal(CHOIX.cadres.length, 4);
    for (const cadre of CHOIX.cadres) {
      assert.doesNotMatch(t(cadre), /\{\w+\}|undefined/);
      assert.ok(t(cadre).includes(`Cadre : ${cadre}.`));
      assert.ok(t(cadre).length < 8000, `${cadre} : ${t(cadre).length}`);
      assert.equal(/tu aides une ou un collègue de classe ordinaire/.test(t(cadre)), cadre === 'Classe ordinaire', cadre);
    }
    assert.match(t('Cours intensif de français (CIF)'), /tu aides .*CIF[\s\S]*objectif langagier/);
  });
  it('CUA : les neuf directives, et des modules qui la citent tous', () => {
    // Tout module, présent ou futur : le socle CUA suit le rôle et précède toute autre règle.
    for (const m of slugs) {
      const titres = [...exemple(m).matchAll(/^# (.+)$/gm)].map((x) => x[1]);
      assert.match(titres[1], /conception universelle/, m);
      assert.match(exemple(m), /toute la classe/);
    }
    for (const m of slugs) for (let n = 1; n <= 9; n++) assert.ok(exemple(m).includes(`(${n}) `), `${m} ${n}`);
    for (const m of slugs) assert.match(exemple(m), /conception universelle/i, m);
  });
  it('CUA : la dernière ligne du socle suit le cycle, dans tous les modules', () => {
    for (const m of slugs) {
      const t = (niveau) => assembler(m, saisieFinale(m, { ...CHAMPS[m], niveau }));
      assert.ok(/Au cycle 1 : montrer/.test(t('2P')) && !/Au cycle 2 : deux/.test(t('2P')), m);
      assert.ok(/Au cycle 2 : deux/.test(t('7P')) && !/Au cycle 1 : montrer/.test(t('7P')), m);
    }
  });
  it('CUA : la page ne cite que des sources connues, et les cite toutes', () => {
    const idees = [...ETAPES, ...PRINCIPES.flatMap((p) => [...p.c1, ...p.c2]), ...CHOISIR, ...SUPPORT, ...PIEGES];
    const cites = new Set(idees.flatMap((i) => i.src || []));
    for (const s of cites) assert.ok(SOURCES[s], s);
    for (const s of Object.keys(SOURCES)) assert.ok(cites.has(s) || s === 'ok', s);
  });
  it('sans document de départ, n’ajoute pas de partie vide', () => {
    const t = assembler('concevoir-seance', { ...CHAMPS['concevoir-seance'], sujet: 'Les plantes' });
    assert.doesNotMatch(t, /documents de départ|-----/);
  });
  it('signale un besoin oublié par l’IA, pas un besoin repris', () => {
    const c = { besoins: ['L’attention est difficile à maintenir'] };
    assert.match(constats('concevoir-seance', '## 1. S\n## 2. F\nx', c).join(), /n’est pas repris/);
    assert.doesNotMatch(constats('concevoir-seance', "## 1. S\nL'attention est difficile à maintenir\n## 2. F\nx", c).join(), /n’est pas repris/);
  });
  it('finit par une vérification, après le texte de départ, et ne garde que les règles de l’année', () => {
    for (const m of slugs) {
      const titres = [...exemple(m).matchAll(/^# (.+)$/gm)].map((x) => x[1]);
      assert.deepEqual(titres.slice(-3), ['Demande', 'Plan de la réponse', 'Avant de répondre, vérifie'], m);
      assert.match(titres.at(-4), /départ|relire|classe/, m);
    }
    const t = (niveau) => assembler('concevoir-seance', saisieFinale('concevoir-seance', { ...CHAMPS['concevoir-seance'], niveau }));
    const petits = (niveau) => /ni lecture ni écriture autonomes/.test(t(niveau));
    assert.deepEqual(['2P', '3P', '6P', 'Classe multi-âges du cycle 1', 'Classe multi-âges du cycle 2', ''].map(petits), [true, false, false, true, false, true]);
  });
  it('évaluation : suit le Cadre général selon l’année', () => {
    const t = (niveau) => assembler('amenager-evaluation', saisieFinale('amenager-evaluation', { ...CHAMPS['amenager-evaluation'], niveau, annonce: true }));
    assert.match(t('1P'), /Type : Évaluation formative[\s\S]*Fiche d'annonce demandée : non[\s\S]*sans épreuve, points/);
    assert.match(t('4P'), /Travail significatif[\s\S]*appréciation, jamais une note/);
    assert.match(t('7P'), /note de 1 à 6/);
    assert.match(t('Classe multi-âges du cycle 1'), /1P-2P[\s\S]*3P-4P/);
  });
  it('garde le texte de l’enseignant tel quel, accolades comprises', () => {
    const source = 'Complète {niveau} et $&. Est-ce que 3 < 5 ?';
    assert.ok(assembler('differencier', { ...CHAMPS.differencier, source }).includes(source));
  });
  it('sans discipline du PER, n’annonce aucun document', () => {
    const t = assembler('differencier', { ...CHAMPS.differencier, niveau: '5P', discipline: 'Autre ou interdisciplinaire' });
    assert.match(t, /Aucun document officiel/);
  });
  it('ne fixe pas de niveau écrit au cycle 1', () => {
    const s = saisieFinale('allophone', { ...CHAMPS.allophone, niveau: '2P', niveau_ecrit: 'Avancé (B1-B2)' });
    assert.match(s.niveau_ecrit, /entrée dans l'écrit/);
  });
});

describe('saisie gardée dans le navigateur', () => {
  it('sans aide cochée, demande à l’IA d’en proposer', () => {
    const m = 'concevoir-seance';
    const t = (universels) => assembler(m, saisieFinale(m, { ...CHAMPS[m], ...EX[m], universels }));
    assert.match(t([]), /Aides pour toute la classe : aucune choisie, propose-en deux ou trois/);
    assert.match(t([CHOIX.universels[0]]), /Aides pour toute la classe : Consigne dite/);
    assert.doesNotMatch(t([CHOIX.universels[0]]), /propose-en deux ou trois/);
  });
  it('annonce l’année et l’âge des élèves dès le rôle', () => {
    for (const m of slugs) {
      const role = (niveau) => assembler(m, saisieFinale(m, { ...CHAMPS[m], niveau })).split('\n')[1];
      assert.match(role('1P'), /école vaudoise, en 1P \(élèves de 4 à 5 ans\)[,.]/, m);
      assert.match(role('8P'), /école vaudoise, en 8P \(élèves de 11 à 12 ans\)[,.]/, m);
      assert.match(role('Classe multi-âges du cycle 2'), /école vaudoise, en classe multi-âges \(8 à 12 ans\)[,.]/, m);
      assert.match(role(''), /école vaudoise,? /, m);
      assert.doesNotMatch(role(''), /élèves de|non précisé/, m);
    }
  });
  it('concevoir : les phases et le total suivent la durée choisie, sous 8000 caractères', () => {
    const m = 'concevoir-seance';
    const t = (duree, plus = {}) => assembler(m, saisieFinale(m, { ...CHAMPS[m], ...EXEMPLES[m]['7P-8P'], ...plus, duree }));
    assert.match(t('20 à 30 minutes'), /Deux ou trois phases en tout[\s\S]*Un seul tableau[\s\S]*entre 20 et 30 minutes/);
    assert.match(t('1 période (45 minutes)'), /Durée : 1 période de 45 minutes\.[\s\S]*Un seul tableau[\s\S]*elle fait 45 minutes\./);
    assert.match(t('2 périodes'), /Durée : 2 périodes de 45 minutes\.[\s\S]*Un tableau par période[\s\S]*45 minutes par période/);
    assert.match(t('Plusieurs moments dans la semaine'), /Un tableau par moment/);
    for (const duree of CHOIX.durees) for (const niveau of ['1P', '3P', '8P', 'Classe multi-âges du cycle 1', 'Classe multi-âges du cycle 2']) {
      const x = t(duree, { niveau });
      assert.match(x, /10 minutes au moins/);
      assert.match(x, /sur un cas nouveau[^\n]*Aucun indice/);
      assert.match(x, /répartis les passages/);
      assert.doesNotMatch(x, /\{\w+\}|undefined/);
      assert.ok(x.length < 8000, `${niveau}, ${duree} : ${x.length}`);
    }
  });
  it('reprend la durée précisée à la main', () => {
    const m = 'concevoir-seance';
    const t = assembler(m, saisieFinale(m, { ...CHAMPS[m], ...EX[m], duree: '__autre__', dureeAutre: ' 3 périodes ' }));
    assert.match(t, /Durée : 3 périodes de 45 minutes\./);
    assert.doesNotMatch(t, /__autre__/);
  });
  it('reconnaît un exemple rechargé, pas une saisie modifiée', () => {
    for (const m of slugs) for (const n of NIVEAUX_EXEMPLES) {
      const s = relireSaisie(m, JSON.stringify({ ...CHAMPS[m], ...EXEMPLES[m][n] }));
      assert.equal(exempleReconnu(m, s), n);
      assert.equal(exempleReconnu(m, { ...s, source: s.source + ' Autre.' }), '');
      assert.equal(exempleReconnu(m, { ...s, contraintes: 'Une page.' }), '');
    }
    assert.equal(exempleReconnu('allophone', CHAMPS.allophone), '');
  });
  it('ignore un contenu abîmé ou inconnu', () => {
    assert.deepEqual(relireSaisie('allophone', '{oups'), CHAMPS.allophone);
    const s = relireSaisie('allophone', '{"codes":"x","niveau":"3P","pirate":1}');
    assert.deepEqual([s.codes, s.niveau, 'pirate' in s], [[], '3P', false]);
  });
});

describe('contrôle de la réponse', () => {
  it('signale les termes d’un autre système', () => {
    assert.match(constats('allophone', '## 1. À remettre\nvoir le CASNAV\n## 2. Notes')[0], /CASNAV/);
  });
  it('signale un barème différent, pas un barème identique', () => {
    const src = 'Ex 1 (4 points). Ex 2 (2 points).';
    const r = (f) => constats('amenager-evaluation', `## 1. X\n## 2. Feuille\n${f}\n## 3. Y`, { source: src }).join();
    assert.match(r('Ex 1 (4 points). Ex 2 (1 point).'), /barème/i);
    assert.doesNotMatch(r(src), /ne sont pas ceux/);
  });
  it('retrouve une partie', () => {
    assert.equal(partie('## 1. A\nun\n## 2. B\ndeux', 1).trim(), 'un');
  });
});

describe('règles du projet', () => {
  const fichiers = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? fichiers(p) : [p]; });
  it('ni emoji, ni service extérieur, ni mesure d’audience dans le code des pages', () => {
    for (const f of fichiers('src').filter((x) => /\.(astro|js)$/.test(x))) {
      const t = readFileSync(f, 'utf8');
      if (f.endsWith('.astro') || f.startsWith('src/data')) assert.doesNotMatch(t, /(?![©↔])\p{Extended_Pictographic}/u, f);
      assert.doesNotMatch(t, /matomo|n8n|\bfetch\(|XMLHttpRequest|sendBeacon/i, f);
    }
  });
});

describe('la CUA se voit dans l’application', () => {
  it('la démarche a trois temps, et chaque module se présente en une phrase', () => {
    assert.equal(DEMARCHE.length, 3);
    for (const m of MODULES) for (const t of [m.description, m.intro]) assert.match(t, /^[^.]+\.$/, m.slug);
  });
  it('chaque module a sa couleur de titre, lisible sur le bandeau et sur l’icône', () => {
    const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((t, c, i) => t + c * [0.2126, 0.7152, 0.0722][i], 0);
    const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    assert.equal(new Set(MODULES.map((m) => m.couleur.titre)).size, MODULES.length);
    for (const { slug, couleur } of MODULES) {
      assert.ok(contraste(couleur.titre, '#1E3A8A') >= 4.5, slug);
      assert.ok(contraste(couleur.trait, couleur.fond) >= 4.5, slug);
    }
  });
  it('les trois principes ont une ancre, un nom court et une idée en résumé', () => {
    assert.deepEqual(PRINCIPES.map((p) => p.id).sort(), ['comprendre', 'engager', 'repondre']);
    for (const p of PRINCIPES) assert.ok(p.court && p.idee, p.id);
  });
});

/**
 * Instructions remises à l'IA par les modules, et règles communes.
 *
 * Réécrites pour l'école vaudoise à partir des gabarits d'Inclus'IA (Emmanuel Gaunard,
 * AGPL-3.0). Elles restent courtes : une IA grand public peut refuser un message trop long
 * (des utilisateurs de Copilot signalent une limite d'environ 8000 caractères sans licence
 * payante), et le texte de l'enseignant·e doit encore y tenir.
 *
 * `{nom}` est remplacé par la valeur du formulaire (assembleur.js).
 */

import { cycleDuNiveau } from './per.js';

/** Contrainte réservée aux années `de` à `a` : inutile de donner à l'IA des règles sans objet. */
const pour = (de, a, texte) => ({ de, a, texte });

/** Vrai si la contrainte concerne l'année choisie ; sans année, on la garde. */
export function concerne({ de, a }, niveau) {
  const annee = parseInt(niveau, 10);
  if (!Number.isNaN(annee)) return annee >= de && annee <= a;
  const cycle = cycleDuNiveau(niveau);
  return !cycle || (cycle === 1 ? de <= 4 : a >= 5);
}

/**
 * Socle de tous les modules : la conception universelle de l'apprentissage (CUA), placée avant
 * toute autre règle par l'assembleur. Trois principes et neuf directives du CAST (version 3.0,
 * 2024), résumés avec nos mots et leur numéro officiel. Tout nouveau module en hérite.
 */
export const SOCLE_CUA = [
  "Applique d'abord la conception universelle de l'apprentissage (CUA, directives du CAST 3.0) à toute la réponse, dans l'ordre : 1. repère ce qui fait obstacle, dans la forme du support ou dans la tâche (consigne, réponse attendue, organisation) ; 2. prévois ce qui sert à toute la classe, avec peu de choix, ouverts à tous, montrés et essayés ensemble ; 3. n'ajoute une aide particulière que pour l'obstacle qui reste.",
  "Engagement : (7) intérêts et identités, choix, climat sûr ; (8) effort et persévérance, but qui a du sens, défi dosé, entraide, retour utile ; (9) capacité émotionnelle, attentes claires, faire le point.",
  "Représentation : (1) perception, même information sous deux formes ; (2) langue et symboles expliqués, autres langues accueillies ; (3) connaissances reliées à ce qui est connu, idées essentielles visibles.",
  "Action et expression : (4) interaction, plusieurs façons de répondre, outils accessibles ; (5) expression et communication, productions variées, soutien qui diminue ; (6) stratégie, étapes, organisation, suivi des progrès.",
  "L'obstacle est dans la situation, pas dans l'élève : aucun diagnostic, rien qui désigne quelqu'un devant la classe. Aux élèves, parle d'« outils », pas d'« aides ». L'objectif ne change jamais.",
];

/** Dernière ligne du socle : ce que la CUA veut dire à l'âge des élèves (voir data/cua.js). */
export function cuaSelonCycle(niveau) {
  const c1 = "Au cycle 1 : montrer, dire et manipuler avant d'écrire ; deux choix au plus, présentés par des objets ou des images ; étapes en images, routines stables.";
  const c2 = "Au cycle 2 : deux ou trois choix, et l'élève dit pourquoi il a choisi ; consigne dite et écrite ; étapes à cocher ; texte aussi écouté si lire n'est pas visé.";
  const c = cycleDuNiveau(niveau);
  return c === 1 ? [c1] : c === 2 ? [c2] : [c1, c2];
}

export const REGLES_COMMUNES = [
  "École vaudoise (Suisse) : Plan d'études romand (PER) et usages romands (septante, huitante, nonante ; francs et centimes). Rien d'un autre pays : ni programme, ni niveau, ni sigle.",
  "Sépare ce qui est visé (l'objectif) de ce que la tâche exige en plus : lire, écrire, copier, tracer. N'allège que ce second groupe. Lire est un moyen en mathématiques, l'objectif en lecture.",
  "Peu d'aides, tenables chaque jour en classe. Deux ou trois choix au plus, tous au service de l'objectif. Jamais deux efforts à la fois (écouter et copier).",
  "Aucune référence, page ou citation de mémoire. Information manquante : écris « à compléter ».",
];

export const REGLES_REDACTION = [
  "Français simple, phrases courtes, titres ## et ###, tableaux en Markdown. Sans emoji ni tiret long.",
  // Critères d'accessibilité des documents du CPHV, résumés (voir cua.js).
  "Support de l'élève : un titre ### par exercice, la consigne juste avant sa donnée. Image seulement si elle sert à apprendre, notée « [Image : description] ».",
];

/** Seuls les documents que la page propose de joindre sont cités : le prompt et l'écran concordent. */
export const REGLE_DOCUMENTS = {
  avec: "Si des documents sont joints à ce message, ils priment : {documents}. Suis les attentes de l'année et cite la page. Si rien n'est joint, écris {debut_notes} « Réponse établie sans les documents officiels ».",
  sans: "Aucun document officiel n'est prévu pour cette demande : n'en cite aucun de mémoire.",
};

/** Ajoutée quand les Balises sont à joindre ; la fin dépend du module. */
export const REGLE_BALISES = "Balises : minimum attendu dans la colonne de l'année, pour repérer qui a besoin d'appui, jamais le but de la séance. Si elles sont jointes, {suite}.";

/** Moyen officiel de l'année (moyens.js) : l'IA connaît parfois son titre, jamais son contenu exact. */
export const REGLE_MOYEN = "Moyen officiel : {moyen}. N'en cite rien de mémoire (activité, page).";

/** Ajoutée en mathématiques, pour les années où une aide à la planification existe (1P à 5P). */
export const REGLE_PLANIFICATION = "Si l'aide à la planification est jointe, elle répartit l'année ; ce n'est pas le minimum attendu.";

export const SUITE_BALISES = {
  differencier: "dis dans les notes laquelle observer ; aucun parcours ne s'y limite",
  'amenager-evaluation': "dis dans les notes quelles questions la vérifient, sans toucher au barème",
};

const AIDES = "Pour les deux aides principales, trois lignes chacune : « Geste : », « Signe observable : » (l'élève réussit sans cette aide), « Retrait de l'aide : » (ce que l'adulte cesse alors de fournir, ou « rien, cet outil reste »).";

/** Trois aides décrites, pour les modules dont les notes portent l'essentiel du conseil. */
const GESTES = "« 3 gestes prioritaires », trois lignes chacun : « Geste : », « Signe observable : » (l'élève réussit sans cette aide), « Retrait de l'aide : » (ce que l'adulte cesse alors de fournir, ou « rien, cet outil reste »).";

/** Dernière partie du prompt : une IA tient davantage compte de ce qui vient à la fin. */
export const VERIFIER = {
  commun: [
    "L'objectif est le même pour tous, et rien ne désigne un élève.",
    "Chaque support cité est écrit en entier et correspond à sa consigne.",
  ],
  fin: "Corrige ce qui doit l'être, puis réponds directement par la partie 1, sans parler de cette vérification.",
};

/**
 * Où l'enseignant·e travaille avec les élèves allophones. Le rôle, le but, les conseils et le
 * lien avec les collègues en dépendent (Concept 360°, LEO art. 102, documents de l'UMA).
 */
export const CADRES = {
  'Classe ordinaire': {
    collegue: "une ou un collègue de classe ordinaire qui accueille des élèves allophones",
    but: "Rends cette activité accessible à des élèves allophones de ce niveau de français, en gardant l'objectif de la discipline et ce que la tâche demande de penser.",
    conseil: "Les élèves allophones travaillent avec le reste de la classe : même activité, mêmes moments collectifs, aides utilisables sans la présence continue de l'adulte.",
    lien: "ce qu'il serait utile de transmettre à la personne qui donne le CIF ou qui tient le groupe d'accueil (mots, structures, thème à venir)",
  },
  'Cours intensif de français (CIF)': {
    collegue: "une ou un collègue qui donne un cours intensif de français (CIF)",
    but: "Transforme cette activité en séance de CIF pour des élèves de ce niveau de français. Le but premier est la langue : formule un objectif langagier précis, au service de l'objectif de la discipline indiqué.",
    conseil: "Le CIF se donne seul ou en petit groupe, sur un temps court, parfois avec des élèves de classes différentes. Beaucoup de parole pour chacun, peu de mots nouveaux mais souvent réemployés. Déroulement : découvrir, s'exercer, réemployer.",
    lien: "ce que l'élève pourra réutiliser dans sa classe ordinaire, et ce qu'il faut demander à l'enseignant titulaire",
  },
  "Groupe d'accueil": {
    collegue: "une ou un collègue qui enseigne dans un groupe d'accueil",
    but: "Adapte cette activité à un groupe d'accueil de ce niveau de français, avec deux buts annoncés : un objectif langagier précis et l'objectif de la discipline indiqué.",
    conseil: "Les élèves sont dans le groupe à temps partiel et suivent le reste dans leur classe ordinaire. Âges et parcours scolaires peuvent différer : prévois une base commune et deux degrés d'aide.",
    lien: "ce qui prépare l'élève aux activités de sa classe ordinaire, à convenir avec l'enseignant titulaire",
  },
  "Classe d'accueil": {
    collegue: "une ou un collègue qui enseigne dans une classe d'accueil",
    but: "Adapte cette activité à une classe d'accueil de ce niveau de français, avec deux buts annoncés : un objectif langagier précis et l'objectif de la discipline indiqué.",
    conseil: "Tous les élèves sont allophones et à plein temps dans cette classe. Âges, langues et parcours scolaires diffèrent, certains ont été peu scolarisés : prévois une base commune et deux degrés d'aide, et fais aussi apprendre les usages de l'école vaudoise.",
    lien: "ce qui prépare le passage en classe ordinaire : consignes, façons de travailler et vocabulaire qui y seront attendus",
  },
};

const NIVEAUX_FLS = {
  Grand: "Grand débutant à l'écrit (A1.1-A1.2, peu ou pas scolarisé, ou lisant une autre écriture) : lettres, mots, copie courte, textes déjà connus à l'oral.",
  Débutant: "Débutant (A1-A2) : phrases très simples, consigne montrée et dite, réponses par le geste, le dessin, un mot, une phrase à compléter.",
  Intermédiaire: "Intermédiaire (A2-B1) : phrases reliées, amorces, reformulation des consignes.",
  Avancé: "Avancé (B1-B2) : consigne de la classe, lexique et attendus explicités.",
  Niveau: "Niveau inconnu : donne la consigne principale en trois versions, débutant, intermédiaire, avancé.",
};

/** Ce que veulent dire les seuls niveaux de français choisis ; tous, si l'un est inconnu ou vide. */
export function regleNiveauxFls(oral, ecrit) {
  const premiers = [oral, ecrit].map((n) => String(n || 'Niveau').split(' ')[0]).filter((n) => NIVEAUX_FLS[n]);
  const utiles = premiers.length && !premiers.includes('Niveau') ? premiers : Object.keys(NIVEAUX_FLS);
  return Object.keys(NIVEAUX_FLS).filter((n) => utiles.includes(n)).map((n) => NIVEAUX_FLS[n]).join(' ');
}

/** Ce que le Cadre général de l'évaluation prévoit selon l'année (points 2.3, 2.4 et 2.6.2). */
export function regleEvaluation(niveau) {
  const petits = "En 1P-2P, l'évaluation est seulement formative : observation et productions de l'élève, sans épreuve, points, barème ni note. Remplace alors la feuille par ce que l'adulte propose, montre et observe, et n'invente aucun point.";
  const moyens = "En 3P-4P, une épreuve reçoit une appréciation, jamais une note. Sa passation peut être répartie sur plusieurs moments.";
  if (/^[12]P$/.test(niveau)) return petits;
  if (/^[34]P$/.test(niveau)) return moyens;
  if (/cycle 1/.test(niveau)) return petits + ' ' + moyens;
  return "Dès la 5P, une épreuve sommative reçoit une note de 1 à 6 ; le seuil de suffisance est la note 4.";
}

/** Troisième partie du module d'évaluation : décrite seulement si la fiche est demandée. */
export const planAnnonce = (annonce) => (annonce === 'oui'
  ? "Date « à compléter », type, objectifs, critères, façon de se préparer, matériel et aides permises, les mêmes que dans les notes, sans dévoiler les questions."
  : "Écris seulement « Non demandée. »");

/**
 * Durée choisie, traduite en consignes chiffrées : une IA légère ne fait pas le calcul seule.
 * Phases de 10 minutes au moins : règle fixée avec des enseignants (voir concevoir-seance).
 */
export function rythme(duree) {
  const d = String(duree || '').trim();
  const periodes = d.match(/^(\d+)\s*périodes?/i);
  if (periodes) {
    const n = Number(periodes[1]);
    return n === 1
      ? { duree: d.replace(/^1 période \(45 minutes\)$/, '1 période de 45 minutes'), phases: 'Trois ou quatre phases en tout', tableau: 'Un seul tableau', total: '45 minutes' }
      : { duree: /périodes$/i.test(d) ? `${d} de 45 minutes` : `${d} (une période : 45 minutes)`, phases: 'Trois ou quatre phases par période', tableau: 'Un tableau par période', total: '45 minutes par période' };
  }
  if (/^20 à 30 minutes$/.test(d)) {
    return { duree: d, phases: 'Deux ou trois phases en tout (découvrir, travailler, prouver)', tableau: 'Un seul tableau', total: 'entre 20 et 30 minutes' };
  }
  if (/moments/i.test(d)) {
    return { duree: `${d}, de 45 minutes au plus`, phases: 'Deux à quatre phases par moment', tableau: 'Un tableau par moment', total: 'la durée du moment' };
  }
  return { duree: d, phases: 'Trois ou quatre phases par période de 45 minutes, moins si le temps est plus court', tableau: 'Un tableau par période ou par moment', total: 'la durée prévue' };
}

const CUA_USAGE = "Cite une directive par son numéro et son nom, seulement là où elle est vraiment mise en œuvre. Pour tout outil numérique, prévois aussi une solution sans écran.";
const EVALUE = "ce qui est évalué, et ce que la tâche exige en plus sans être évalué";

export const INSTRUCTIONS = {
  // Mis au point par essais comparés sur plusieurs IA, dont une légère et Euria : consignes
  // simples, durées tenables, supports qui contiennent les réponses. `redige` : lignes déjà mises
  // en forme, que l'assembleur n'habille pas de puces.
  'concevoir-seance': {
    redige: true,
    role: "enseignant·e de l'{ecole}, à l'aise avec la conception universelle de l'apprentissage (CUA) et le socle universel du Concept 360° (DGEO, 2019)",
    socle: [
      "Applique la CUA (directives du CAST 3.0) à toute la réponse : 1. repère ce qui fait obstacle dans le support ou la tâche ; 2. prévois ce qui sert à toute la classe, montré et essayé ensemble ; 3. n'ajoute une aide particulière que pour l'obstacle qui reste.",
      ...SOCLE_CUA.slice(1),
    ],
    regles: [
      "École vaudoise (Suisse) : Plan d'études romand (PER), usages romands (septante, huitante, nonante ; francs). Rien d'un autre pays.",
      "N'allège que ce que la tâche exige en plus de l'objectif : lire, écrire, copier, tracer.",
      "Peu d'aides, tenables par un adulte seul. Jamais deux efforts à la fois (écouter et copier).",
      "N'écris que des faits sûrs, refais chaque calcul, marque « à vérifier » ce qui est douteux. Aucune référence de mémoire.",
      "Ne pose pas de question : choisis au plus simple et signale-le dans les notes.",
      "Français simple, phrases courtes, titres ## et ###, tableaux en Markdown. Sans emoji.",
    ],
    debutNotes: 'au début de la partie 3',
    contexte: [
      "Année : {annee}. Discipline : {discipline}. Durée : {duree}.",
      "Sujet : {sujet}.",
      "Objectif du PER : {objectifs}.",
      "Attentes : {attentes}.",
      "Besoins dans la classe : {besoins}.",
      "Démarche souhaitée : {demarche}.",
      "Aides pour toute la classe : {universels}.",
    ],
    tache: "Conçois une séance accessible à toute la classe. Garde les idées, la démarche et les aides de l'enseignant·e. Document cité mais non reçu : écris-en un, noté « à remplacer par votre document ».",
    contraintes: [
      "",
      "Étapes, dans cet ordre (une phase peut en réunir deux) :",
      "1. Découvrir : le but, son utilité, la question de départ, puis un modèle fait devant tous, sur un exemple à part.",
      "2. Essayer ensemble, sans conséquence, sur un petit exemple : l'erreur sert à apprendre.",
      "3. Travailler, seul ou en groupe, avec un point en cours de route. Chaque élève s'entraîne à tout ce que la preuve demandera : en groupe, les rôles tournent.",
      "4. Mettre en commun : un groupe présente, les autres cherchent une information, puis la classe revient à la question de départ.",
      "5. Prouver : chaque élève, seul, dit, montre ou fait tout ce que demande l'objectif, sur un cas nouveau, jamais traité avant. Aucun indice (couleur, repère) n'y donne la réponse.",
      "",
      "Durées tenables en classe :",
      "- {phases}, de 10 minutes au moins. Seuls un lancement ou une mise en commun peuvent durer 5 minutes.",
      "- Chaque phase compte le temps de s'installer, distribuer, expliquer et ranger.",
      "- Écouter un élève seul prend une minute : répartis les passages pendant le travail des autres ou sur plusieurs jours. Les autres ont une tâche et n'entendent pas les réponses.",
      "",
      "- Montre la notion de deux façons (objet, geste, image, mots), avec les mêmes mots partout.",
      "- Pour aller plus loin : une question plus profonde, ouverte à tous.",
      "- Outil numérique : prévois aussi une solution sans écran.",
      pour(1, 2, "- En 1P-2P : jeu, manipulation et oral, ni lecture ni écriture autonomes, étiquettes en images. La preuve peut se faire pendant le jeu."),
      pour(3, 4, "- En 3P-4P : une image avec chaque mot ou consigne à lire."),
      "- {contraintes}",
    ],
    format: [
      "Garde ces titres. Ne raccourcis jamais la partie 2.",
      "## 1. La séance",
      "L'objectif en une phrase, tiré des attentes ou, à défaut, du PER, sans imposer d'écrire si ce n'est pas visé. Puis deux lignes : ce que la tâche exige en plus sans être évalué ; les questions exactes de la preuve.",
      "### Obstacles prévus",
      "Tableau de trois à cinq lignes : Obstacle possible, Réponse prévue pour tous, Directive (numéro et nom). Reprends mot pour mot chaque besoin indiqué. Exemple : « Quatre actions dites d'un coup | Quatre images numérotées | 6, stratégie ».",
      "### Déroulement",
      "{tableau}, une seule ligne par phase, sans minuter l'intérieur : Phase et minutes, Ce que fait l'adulte et dit, Ce que font les élèves, Choix offerts. Dessous, écris l'addition : elle fait {total}.",
      "### Matériel",
      "Trois lignes au plus.",
      "## 2. À remettre aux élèves",
      "Le but en « je », les étapes, deux ou trois critères de réussite. Puis chaque support utilisé, sous son titre ###, écrit en entier avec sa consigne : modèle, textes, exercices, étiquettes, preuve.",
      pour(1, 3, "- Écris surtout ce que l'adulte dit, montre et affiche."),
      pour(5, 8, "- Étapes et choix à cocher : écris les cases (« - [ ] »)."),
      "- Chaque texte d'élève contient au moins une phrase pour chaque question de la preuve. Exemple : où vit l'animal et ce qu'il mange.",
      "- Étiquettes à trier : mélangées, une seule place juste, aucun mot qui trahit la réponse.",
      "- Textes à écouter : marque les [pause].",
      "- Image utile seulement, notée « [Image : description] ».",
      "## 3. Notes pour l'enseignant·e",
      "### Réponses attendues",
      "Pour chaque support, essai et tri compris.",
      "### Observer",
      "Ce qui montre l'objectif atteint. Quand et comment recueillir la preuve de chacun. Une erreur probable, la question qui aide.",
      "### Deux aides principales",
      "Pour un effort que la tâche demande vraiment. Trois lignes chacune : « Geste : » ce que fait l'adulte ; « Signe observable : » ce que l'élève réussit sans cette aide ; « Retrait de l'aide : » ce que l'adulte cesse alors de faire.",
      "### Question aux élèves",
      "Ce qui les a gênés ou aidés.",
    ],
    verifier: [
      "1. Les minutes sont justes, sans phase trop courte.",
      "2. La preuve porte sur un cas nouveau, écrit en partie 2, sans indice.",
      "3. Besoins et aides se voient dans le déroulement ; le matériel est le même partout.",
      "4. Preuve faisable : l'élève y reçoit de quoi trouver seul chaque réponse. Sinon, complète.",
      "5. Chacun a le temps de donner sa preuve, et rien ne désigne un élève.",
    ],
    fin: "Corrige, puis commence par la partie 1, sans parler de cette vérification.",
    source: 'Idées et documents de départ',
  },

  'relire-seance': {
    role: "enseignant·e de l'{ecole}, à l'aise avec la conception universelle de l'apprentissage (CUA) et le socle universel du Concept 360° (DGEO, 2019), et tu relis la séance d'une ou un collègue avec bienveillance et précision",
    contexte: [
      "Année : {niveau}. Discipline : {discipline}.",
      "Objectif du PER : {objectifs}.",
      "Attentes précisées par l'enseignant : {attentes}.",
      "Ce qui a été observé, sans élève désigné : {problemes}.",
      "Limites matérielles : {moyens}.",
    ],
    tache: "Relis cette séance à la lumière de la CUA et propose quelques améliorations réalistes.",
    contraintes: [
      CUA_USAGE,
      "Commence par ce qui fonctionne déjà. Appuie chaque remarque sur un élément précis de la séance. Si la description n'en dit rien, écris « non précisé » : ne conclus pas à un manque.",
      "Présente les causes comme des hypothèses à vérifier.",
      "Trois à cinq améliorations au plus, compatibles avec les limites matérielles, les plus utiles et les plus simples d'abord. Si l'objectif contient un moyen qui n'est pas visé (« par écrit »), signale-le.",
      "Écris réellement les supports que tes améliorations ajoutent, prêts à imprimer ou à dire : consigne récrite, texte découpé, étiquettes, phrases à compléter.",
      "{contraintes}",
    ],
    format: [
      "## 1. Relecture",
      "« Ce qui fonctionne déjà » : trois lignes au plus. « Obstacles repérés » : tableau de trois à six lignes, dans l'ordre de la séance, Moment, Obstacle possible, Ce qui le montre dans la description, Directive. « Observations et pistes » : reprends mot pour mot chaque observation indiquée, avec ce qui peut la produire et la modification proposée.",
      "## 2. Séance revue",
      "Les améliorations classées, avec leur effet attendu et l'effort demandé (faible, moyen, important). Le déroulement revu en tableau : Phase et durée, Ce que fait l'adulte, Ce que font les élèves, Choix offerts. Signale par « Nouveau : » ce qui change. Puis les supports ajoutés, complets.",
      "## 3. Notes pour l'enseignant·e",
      "Quinze lignes au plus : " + EVALUE + ". « Par quoi commencer » : une seule modification à essayer d'abord, ce qu'il faut observer, et une question à poser aux élèves sur ce qui les gêne. " + AIDES,
    ],
    verifier: [
      "Chaque remarque s'appuie sur un élément réellement écrit dans la séance.",
      "Chaque observation indiquée a une modification visible dans le déroulement revu.",
      "Le total des phases correspond à la durée de la séance, si elle est donnée.",
    ],
    source: 'Séance à relire',
  },

  allophone: {
    role: "enseignant·e de français langue seconde et de soutien langagier dans l'{ecole}, et tu aides {collegue}. Tu t'appuies sur le Référentiel français langue seconde de la DGEO et sur le PER",
    contexte: [
      "Année : {niveau}. Discipline : {discipline}.",
      "Objectif du PER : {objectifs}.",
      "Attentes précisées par l'enseignant : {attentes}.",
      "Cadre : {cadre}.",
      "Niveau de français à l'oral : {niveau_oral}. À l'écrit : {niveau_ecrit}.",
      "Langue de traduction du lexique : {langue}.",
      "Aides souhaitées : {supports}.",
    ],
    tache: '{but}',
    contraintes: [
      "{conseil}",
      "Règle la langue sur les niveaux indiqués, l'oral et l'écrit pouvant différer. {regle_niveaux}",
      pour(1, 4, "Travaille surtout l'oral : comptines, jeux, histoires. En 1P-2P, ni lecture ni écriture autonomes."),
      "Débuter en français n'est pas débuter en pensée : supports de son âge, mots de la discipline gardés et expliqués (image, exemple, traduction).",
      "Les langues de l'élève sont un appui : brouillon, échange avec un camarade, comparaison ouverte à toute la classe. N'affirme rien sur son parcours, sa langue ni sa culture.",
      "Garde le texte fourni, raccourci au besoin, lignes numérotées et mots clés en gras ; transforme surtout les questions. Si le texte manque, écris « [coller ici le texte étudié] ».",
      "Écris réellement les supports, prêts à imprimer, à découper ou à dire : consignes, questions, étiquettes, banque de mots, phrases à compléter.",
      "{contraintes}",
    ],
    format: [
      "## 1. À remettre à l'élève",
      "Le but en « je », puis l'activité adaptée, exercice par exercice. Un lexique en tableau de douze mots au plus, noms avec leur déterminant et verbes de consigne compris : Mot, Traduction en {langue}, Exemple (sans traduction si la langue n'est pas précisée). Des phrases modèles à compléter, pour décrire, expliquer ou justifier selon la tâche. S'il y a des traductions, ajoute sous le tableau : « Traductions proposées par une IA, à faire vérifier par une personne qui lit cette langue. »",
      pour(1, 3, "Remplace ce qui se lit par ce que l'adulte dit, montre et fait manipuler."),
      "## 2. Notes pour l'enseignant·e",
      "Ce qui est visé, et ce que la tâche exige en plus. « Pour toute la classe » : deux ou trois aides à offrir d'emblée à tous. « Ce que l'on peut attendre » : tableau Tâche, Production possible à ce niveau, Comment l'observer sans pénaliser le français. « En classe » : images et objets à préparer, durée de chaque étape, travail à deux, temps d'écoute et fatigue, place des langues. " + GESTES + " « Lien avec les collègues » : {lien}. Si un élève suit un programme personnalisé, rappelle de vérifier l'activité.",
    ],
    verifier: [
      "L'élève doit penser autant que les autres : seule la langue est allégée.",
      "Ni le lexique, ni une amorce, ni une banque de mots ne donne la réponse attendue : leurs exemples portent sur un autre sujet.",
      "Si l'écriture n'est pas visée, l'élève peut répondre autrement jusqu'au bout.",
      "Chaque phrase destinée à l'élève correspond à son niveau de français, et chaque mot difficile gardé figure dans le lexique.",
    ],
    source: 'Activité de départ',
  },

  differencier: {
    role: "enseignant·e de l'{ecole}, à l'aise avec la différenciation en classe hétérogène",
    contexte: [
      "Année : {niveau}. Discipline : {discipline}.",
      "Objectif du PER : {objectifs}.",
      "But de cette consigne, dans les mots de l'enseignant : {but}.",
      "Leviers souhaités : {options}.",
    ],
    tache: "Écris trois versions de cette consigne qui visent exactement le même objectif, avec un étayage différent.",
    contraintes: [
      "Les trois versions partagent une base commune, conçue pour tous : même information sous deux formes au moins (écrite, dite, montrée), deux façons de répondre au choix.",
      "Parcours avec repères : étapes numérotées, exemple ou amorce, données inutiles retirées, une seule action par consigne. Il allège la lecture, la copie ou le tracé quand ils ne sont pas visés, jamais ce qui l'est.",
      "Parcours direct : consigne claire et complète. Les outils restent à disposition, sans être imposés.",
      "Parcours avec défi : justification, contrainte, généralisation ou création sur le même objectif. Ni plus d'exercices, ni programme de l'année suivante.",
      "Mêmes mots de la discipline dans les trois parcours, expliqués au besoin. Une aide ne donne jamais la réponse : elle amène l'élève à dire comment il le sait.",
      pour(1, 2, "La consigne est orale : écris ce que l'adulte dit, montre et donne à manipuler."),
      pour(3, 4, "Une ou deux phrases très courtes à lire par consigne."),
      "Écris réellement les supports, prêts à imprimer ou à dire : tableau à remplir, exemple traité, étiquettes, phrases à compléter. Garde les données et toutes les tâches de la consigne de départ dans chaque parcours, avec la place pour répondre.",
      "Changer l'objectif serait une adaptation, qui passe par un programme personnalisé : ne l'écris pas.",
      "{contraintes}",
    ],
    format: [
      "## 1. À remettre aux élèves",
      "Trois sous-titres : « Parcours avec repères », « Parcours direct », « Parcours avec défi ». Pour chacun, la consigne, ses supports complets, puis deux ou trois critères de réussite en « je ». Aucun mot qui désigne un niveau d'élève (soutien, faible, avancé, difficulté).",
      "## 2. Notes pour l'enseignant·e",
      "L'objectif en une phrase, puis une ligne : " + EVALUE + ". « Pour toute la classe » : tableau Obstacle dans la consigne de départ, Réponse prévue pour tous, Directive (numéro et nom). « Matériel à préparer » : tout ce que citent les trois feuilles, avec les mesures ou les données utiles. « Les trois parcours » : ce qui change et pourquoi. « Relances » : quatre questions à poser pendant le travail. « En classe » : mise en route commune, erreur fréquente à anticiper, comment laisser chaque élève choisir un parcours et en changer, ce qu'il faut observer. " + GESTES,
    ],
    verifier: [
      "Les trois parcours visent exactement le même objectif et font travailler la même notion.",
      "Aucune aide ne donne la réponse. Résous chaque exercice : il est réalisable et sa question n'a pas de sens ambigu.",
    ],
    source: 'Consigne de départ',
  },

  'amenager-evaluation': {
    role: "enseignant·e spécialisé·e dans l'{ecole}, et tu aides une ou un collègue à aménager une évaluation",
    contexte: [
      "Année : {niveau}. Discipline : {discipline}. Type : {type}.",
      "Objectif du PER : {objectifs}.",
      "Ce que l'évaluation vérifie : {cible}.",
      "Obstacles observés en classe : {obstacles}.",
      "Aménagements déjà décidés : {decides}.",
      "Temps disponible : {temps}. Fiche d'annonce demandée : {annonce}.",
    ],
    tache: "Classe ce que chaque exercice exige, puis propose la même évaluation, aménagée seulement sur ce qui n'est pas évalué.",
    contraintes: [
      "Ici, la CUA porte sur la clarté et l'accès à l'épreuve. Un choix de réponse n'est ouvert que s'il laisse vérifier la même chose.",
      "Un aménagement change les modalités, jamais la quantité de matière à apprendre, les objectifs ni le barème. Sinon c'est une adaptation (programme personnalisé) : signale-la seulement dans les notes.",
      "Seule réserve : moins de questions, si chaque élément évalué reste vérifié et si le barème est revu en proportion, seuil de suffisance au même pourcentage. Indique le calcul.",
      "{regle_annee}",
      "Aménagements à préférer : consignes lues, reformulées ou découpées ; davantage de temps ; outils de référence ; technologie d'aide (correcteur, synthèse ou dictée vocale, prédicteur de mots, zoom) ; réponse orale ou dictée quand écrire n'est pas évalué ; support déjà tracé quand tracer n'est pas évalué. Pour toute autre idée, écris « à valider avec l'établissement ».",
      "Exclus tout outil qui donne la réponse à ce qui est évalué : texte lu en lecture, correcteur en orthographe, calculatrice en calcul.",
      "Signale un document manquant.",
      "Reprends tous les aménagements déjà décidés. S'ils touchent à ce qui est évalué, pose la question dans les notes.",
      "N'attribue ni note, ni points obtenus, ni appréciation.",
      "{contraintes}",
    ],
    format: [
      "## 1. Ce que l'évaluation exige",
      "Tableau : Exercice et exigence ; Évalué, savoir-faire de la discipline ou simple moyen ; Aménagé, oui ou non.",
      "## 2. Feuille de l'élève",
      "Écrite en entier, prête à imprimer. Même titre que celle de la classe, sans mention d'aménagement. Objectifs en « je », puis chaque exercice : points, consignes une par ligne, données, place suffisante pour répondre. N'ajoute ni choix ni question.",
      "## 3. Fiche d'annonce",
      "{plan_annonce}",
      "## 4. Notes pour l'enseignant·e",
      "« Pour toute la classe » : ce qui rend déjà l'épreuve plus accessible. « Aménagements retenus », pour l'obstacle qui reste : trois à six, pour chacun l'aide, l'exigence allégée, aide provisoire (dis à quel signe la retirer) ou compensation, et son emploi concret dans chaque exercice. « Pendant l'épreuve et à la correction » : ce qu'il faut observer, les réponses acceptables à prévoir, ce que l'épreuve annonce sans le vérifier. « Contrôle du barème ». « À ne pas aménager », et pourquoi. Dernière ligne, mot pour mot : « Aménagements à faire autoriser par le conseil de direction, parents informés ; cette proposition ne remplace ni sa décision ni un programme personnalisé. »",
    ],
    verifier: [
      "Toutes les questions de départ sont là, avec les mêmes points et la même difficulté.",
      "Rien sur la feuille ne donne la réponse, même un exemple ou une amorce.",
    ],
    source: "Évaluation de la classe",
  },
};

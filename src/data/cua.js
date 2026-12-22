/**
 * Page « Découvrir la démarche » : idées pour les cycles 1 et 2, résumées avec nos mots.
 * `src` renvoie à SOURCES. Une idée sans `src` est proposée par l'application.
 * Aucun article n'est copié ici : on cite, et on donne le lien.
 */
const DOI = 'https://doi.org/10.57161/r2024-03-';
const REVUE = 'Revue suisse de pédagogie spécialisée, vol. 14, no 3, 2024';

export const SOURCES = {
  alvarez: { ref: `Alvarez, L. La conception universelle de l’apprentissage : d’une vision partagée aux pratiques plurielles. ${REVUE}, p. 2-9.`, url: DOI + '01' },
  cphv: { ref: `Bertrand, R., Schouwey, M., Caron, V. et Sypowski, F. Concevoir des supports pédagogiques pour favoriser l’école inclusive. ${REVUE}, p. 10-16.`, url: DOI + '02' },
  criteres: { ref: 'CPHV, Centre de compétences romand Vision et Inclusion. Les 10 critères de l’accessibilité des documents. Tous droits réservés.', url: 'https://drive.google.com/file/d/1DP_J2us3PrccwkQxRpem3S7fGW2YfUfx/view' },
  grille: { ref: `Rusconi, L. et Gäng-Pacifico, D. Universal Design for Learning Observation, Measurement Tool. ${REVUE}, p. 17-25.`, url: DOI + '03' },
  bacquele: { ref: `Bacquelé, V. L’insertion des aides numériques dans des démarches d’aménagements pédagogiques. ${REVUE}, p. 26-31.`, url: DOI + '04' },
  ayer: { ref: `Ayer, G. et Morand, R. La conception universelle de l’apprentissage dans le contexte suisse. ${REVUE}, p. 32-43.`, url: DOI + '05' },
  bergeron: { ref: 'Bergeron, L., Rousseau, N. et Leclerc, M. La pédagogie universelle : au cœur de la planification de l’inclusion scolaire. Éducation et francophonie, 39(2), 2011, p. 87-104.', url: 'https://doi.org/10.7202/1007729ar' },
  cast: { ref: 'CAST. Universal Design for Learning Guidelines, version 3.0, 2024.', url: 'https://udlguidelines.cast.org/' },
  csps: { ref: 'Ayer, G. et Salamin, M. Informations sur les fiches du CSPS et de la CIIP à l’attention du corps enseignant. Centre suisse de pédagogie spécialisée, 2021.', url: 'https://edudoc.ch/record/132786' },
  maulini: { ref: 'Maulini, O. La pédagogie différenciée et ses pièges : comment les déjouer ? Université de Genève, 2015.', url: 'https://www.unige.ch/fapse/SSE/teachers/maulini/publ-1502.pdf' },
  forget: { ref: 'Forget, A. et Lehraus, K. La différenciation en classe : qu’en est-il des pratiques réelles des enseignants ? Formation et profession, 23(3), 2015. Enquête dans un établissement vaudois.', url: 'https://formation-profession.org/files/numeros/12/v23_n03_287.pdf' },
  ok: { ref: 'Ok, M. W., Rao, K., Bryant, B. R. et McDougall, D. Universal Design for Learning in Pre-K to Grade 12 Classrooms: A Systematic Review of Research. Exceptionality, 25(2), 2017.', url: 'https://doi.org/10.1080/09362835.2016.1196450' },
};

/** Démarche de planification du CAST, d'après Bergeron et al., p. 97-99. */
export const ETAPES = [
  { t: 'Fixer le but, séparé du moyen. « Expliquer le trajet de l’eau » est un but ; « par écrit » est un moyen, sauf si écrire est visé.', src: ['bergeron'] },
  { t: 'Regarder la situation : ce que la classe sait déjà et ce qu’elle aime, vos méthodes, le matériel. Les obstacles apparaissent en croisant les deux.', src: ['bergeron'] },
  { t: 'Améliorer la séance : ce qui change dans le matériel, la façon d’enseigner et la disposition de la classe. En garder une trace écrite.', src: ['bergeron'] },
  { t: 'Faire vivre la séance, observer les progrès, puis ajuster.', src: ['bergeron'] },
];

/** Trois principes du CAST, avec des idées par cycle. */
export const PRINCIPES = [
  {
    id: 'comprendre',
    court: 'Comprendre',
    idee: 'La consigne est dite, montrée et affichée. Le texte peut aussi être écouté.',
    titre: 'Présenter la notion de plusieurs façons',
    c1: [
      { t: 'Dire la consigne, la montrer, puis l’afficher en trois images au plus. Une consigne à la fois, et un élève la redit.', src: ['csps'] },
      { t: 'Montrer les dizaines et les unités avec des barres et des cubes, puis avec des boîtes de dix à remplir, en gardant les mêmes couleurs.', src: ['ayer'] },
      { t: 'Raconter une histoire avec des objets ou des marionnettes avant d’ouvrir le livre.' },
    ],
    c2: [
      { t: 'Donner le texte et sa version lue à voix haute quand la lecture n’est pas l’objectif.', src: ['cphv', 'cast'] },
      { t: 'Expliquer les mots de la discipline et garder les mêmes mots pour tous, plutôt que de les simplifier pour certains.', src: ['maulini'] },
      { t: 'Varier les représentations sur un ensemble de séances : il n’est pas nécessaire de tout proposer à chaque séance.', src: ['ayer'] },
    ],
  },
  {
    id: 'repondre',
    court: 'Répondre',
    idee: 'On peut montrer, dire, dessiner ou écrire, avec les mêmes critères de réussite.',
    titre: 'Laisser répondre de plusieurs façons',
    c1: [
      { t: 'Répondre en montrant, en triant des images, en dessinant ou en parlant.', src: ['cast'] },
      { t: 'Photographier une construction ou dicter une phrase à l’adulte pour garder une trace, sans visage ni nom d’élève.' },
      { t: 'Laisser essayer une notation provisoire avant la notation habituelle.', src: ['ayer'] },
    ],
    c2: [
      { t: 'Choisir entre une affiche, un schéma légendé ou une explication orale, avec les mêmes critères de réussite.', src: ['ayer'] },
      { t: 'Donner une liste d’étapes à cocher et un exemple réussi à consulter.', src: ['grille'] },
      { t: 'Demander « comment le sais-tu ? » : une bonne réponse peut avoir été copiée.', src: ['maulini'] },
      { t: 'Après un travail sur tablette, faire raconter comment l’élève s’y est pris et comparer avec les autres façons de faire.', src: ['bacquele'] },
    ],
  },
  {
    id: 'engager',
    court: 'S’engager',
    idee: 'Travailler seul ou à deux, pouvoir se tromper, voir les étapes et le temps qui reste.',
    titre: 'Donner envie d’entrer dans la tâche et d’y rester',
    c1: [
      { t: 'Proposer deux ateliers qui visent le même objectif, avec un objet ou une image pour choisir.' },
      { t: 'Laisser essayer et se tromper sans conséquence : matériel qu’on défait et recommence, ardoise qu’on efface.', src: ['bergeron'] },
      { t: 'Afficher l’horaire en images, garder les mêmes rituels et montrer le temps qui passe.', src: ['csps'] },
      { t: 'Faire une place au jeu et à la joie d’apprendre.', src: ['cast'] },
    ],
    c2: [
      { t: 'Ouvrir le coin calme et les casques antibruit à tous, sans demander de raison.', src: ['alvarez'] },
      { t: 'Laisser choisir de travailler seul, à deux ou en petit groupe.', src: ['ayer', 'grille'] },
      { t: 'Demander aux élèves ce qui les gêne dans une tâche, et chercher la solution avec eux.', src: ['bergeron'] },
      { t: 'Finir par un bilan : ce qui était visé, ce que j’ai appris, l’outil qui m’a servi.', src: ['grille'] },
    ],
  },
];

export const CHOISIR = [
  { t: 'Un choix nouveau à la fois. Un environnement trop riche dès le premier jour devient illisible pour les élèves.', src: ['alvarez'] },
  { t: 'Le montrer et l’essayer avec toute la classe avant de laisser choisir.' },
  { t: 'Parler avec les élèves de leur choix. Certains n’y arrivent pas et copient leur voisin : cela s’apprend.', src: ['alvarez'] },
  { t: 'Inviter l’élève à dire pourquoi il a choisi : il apprend à se connaître et à défendre son choix.', src: ['bergeron'] },
  { t: 'Dire « outil » plutôt qu’« outil d’aide » : ce mot peut suffire à en détourner les élèves.', src: ['alvarez'] },
];

export const SUPPORT = [
  { t: 'Un fichier numérique dont le texte peut être sélectionné, modifié et lu par une synthèse vocale, plutôt qu’une photocopie ou une capture d’écran.', src: ['criteres'] },
  { t: 'Un titre, un vrai style de titre pour chaque exercice, et des pages numérotées.', src: ['criteres'] },
  { t: 'Une police sans empattement, 14 points au moins. Le gras pour mettre en évidence, ni italique ni souligné. L’avantage des polices dites « dys » n’est pas prouvé.', src: ['criteres'] },
  { t: 'Un contraste net : le noir sur blanc reste le meilleur.', src: ['criteres'] },
  { t: 'Tout aligné à gauche, dans un seul fil de lecture, sans zone de texte ni image qui flotte.', src: ['criteres'] },
  { t: 'La consigne et sa donnée sur la même page, l’image avec sa légende. Si l’exercice continue, rappeler la consigne.', src: ['criteres'] },
  { t: 'Seulement des images nettes et utiles, chacune avec une courte description. Dans les petits degrés, quelques images décoratives sont tolérées si on les reconnaît sans hésiter.', src: ['criteres'] },
  { t: 'Si la tâche elle-même fait obstacle, améliorer la feuille ne suffit pas : changer la tâche, pas l’objectif.', src: ['ayer'] },
];

export const PIEGES = [
  { t: 'Baisser l’objectif pour certains au lieu de changer le chemin.', src: ['maulini'] },
  { t: 'Donner seulement plus ou moins d’exercices. C’est la forme la plus fréquente dans l’enquête vaudoise.', src: ['forget'] },
  { t: 'Guider au point de donner la réponse.', src: ['maulini'] },
  { t: 'Laisser un outil numérique faire le travail qui est visé.', src: ['bacquele'] },
  { t: 'Remplacer par la CUA un aménagement décidé pour un élève. Elle en réduit le besoin, elle ne le supprime pas toujours.', src: ['alvarez', 'ayer'] },
];

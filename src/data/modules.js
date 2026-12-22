/** La démarche de la CUA, dans l'ordre où toutes les instructions la demandent (voir SOCLE_CUA). */
export const DEMARCHE = ['Repérer l’obstacle', 'Prévoir pour toute la classe', 'Ajouter une aide particulière'];

export const GROUPES = [
  { id: 'cua', titre: 'Pour toute la classe' },
  { id: 'besoin', titre: 'Pour un besoin précis' },
];

/** `carte` : texte court de l'accueil ; `description` : haut de la page du module. */
export const MODULES = [
  {
    slug: 'concevoir-seance',
    groupe: 'cua',
    titre: 'Concevoir une séance',
    sousTitre: 'Conception universelle de l’apprentissage (CUA)',
    carte: 'Anticiper les obstacles dès la préparation.',
    description: 'Préparer une séance accessible à tous dès le départ, avec des choix qui mènent au même objectif du PER.',
    couleur: { fond: '#F0FDFA', trait: '#0F766E' },
    icone: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5h16M4 5v14h16V5M4 10h16M10 10v9"/>',
    cua: [
      'Chercher ce qui peut bloquer dans le support, la consigne ou l’organisation, à partir des besoins que vous cochez.',
      'Prévoir plusieurs façons d’entrer dans la tâche, de comprendre et de répondre, ouvertes à tous.',
      'Garder une aide particulière pour l’obstacle qui reste. L’objectif ne change pas.',
    ],
    ia: "Elle conçoit la séance à partir des trois principes de la conception universelle : plusieurs façons de s'engager, de recevoir l'information et de répondre. Elle ne connaît pas votre classe : les durées et les choix sont des ordres de grandeur.",
  },
  {
    slug: 'relire-seance',
    groupe: 'cua',
    titre: 'Relire une séance',
    sousTitre: 'Avec le regard de la CUA',
    carte: 'Revoir une séance à partir de ce que vous observez en classe.',
    description: 'Faire relire une séance existante, à partir de ce que vous avez observé, et choisir quoi changer en premier.',
    couleur: { fond: '#EEF2FF', trait: '#4338CA' },
    icone: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-5-5m2-6a8 8 0 11-16 0 8 8 0 0116 0z"/>',
    cua: [
      'Relire la séance moment par moment et chercher l’obstacle dans la séance, pas chez les élèves.',
      'Proposer quelques changements utiles à toute la classe, en gardant ce qui marche déjà.',
      'Ajouter une aide particulière seulement si ces changements ne suffisent pas.',
    ],
    ia: "Elle relève ce qui fonctionne déjà, cherche les obstacles dans la séance et non chez les élèves, puis propose quelques changements. Ce sont des hypothèses, à confronter à ce que vous avez vu en classe.",
  },
  {
    slug: 'allophone',
    groupe: 'besoin',
    titre: 'Accompagner un élève allophone',
    sousTitre: 'CUA et français langue seconde',
    carte: 'Adapter une activité au niveau de français de l’élève.',
    description: 'Rendre une activité de la classe accessible selon le niveau de français, avec lexique bilingue et phrases modèles.',
    couleur: { fond: '#ECFDF5', trait: '#047857' },
    icone: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.05 9.5A18 18 0 016.4 9m6.1 9h7M11 21l5-10 5 10M12.75 5C11.8 10.8 8.1 15.6 3 18.1"/>',
    cua: [
      'Distinguer ce qui tient à la langue de ce que l’activité doit faire apprendre.',
      'Rendre l’activité plus claire pour toute la classe : images, gestes, mots expliqués.',
      'Ajouter l’aide de langue qui manque encore : lexique bilingue, phrases modèles.',
    ],
    ia: "Elle adapte l'activité à votre cadre (classe ordinaire, CIF, groupe ou classe d'accueil) et règle la langue sur les niveaux du Référentiel français langue seconde de la DGEO. Ses traductions sont utiles pour démarrer, mais moins sûres dans les langues peu répandues.",
  },
  {
    slug: 'differencier',
    groupe: 'cua',
    titre: 'Différencier une consigne',
    sousTitre: 'CUA : varier les aides, pas l’objectif',
    carte: 'Trois versions d’une consigne, un même objectif.',
    description: 'Obtenir trois versions d’une même consigne, avec des aides différentes et le même objectif du PER.',
    couleur: { fond: '#F5F3FF', trait: '#6D28D9' },
    icone: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 21v-7m0 0C12 9 5 10 5 4m7 10c0-5 7-4 7-10M12 14V4M3 6l2-2 2 2m3 0l2-2 2 2m3 0l2-2 2 2"/>',
    cua: [
      'Repérer ce qui gêne dans la consigne : longueur, mots, présentation.',
      'Clarifier la consigne pour toute la classe, puis ouvrir trois parcours vers le même objectif.',
      'Renforcer les repères d’un parcours, sans désigner personne.',
    ],
    ia: 'Elle propose trois parcours vers le même objectif : avec repères, direct, avec défi. Les trois ne sont pas toujours nécessaires : un seul peut suffire.',
  },
  {
    slug: 'amenager-evaluation',
    groupe: 'besoin',
    titre: 'Aménager une évaluation',
    sousTitre: 'CUA et Cadre général de l’évaluation',
    carte: 'Lever les obstacles sans changer ce qui est évalué.',
    description: 'Alléger ce qui n’est pas évalué, sans changer les objectifs ni le barème, selon le Cadre général de l’évaluation.',
    couleur: { fond: '#FFFBEB', trait: '#B45309' },
    icone: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>',
    cua: [
      'Séparer ce que l’épreuve évalue de ce qui gêne sans être évalué.',
      'Rendre l’épreuve plus lisible pour toute la classe.',
      'Aménager pour l’obstacle qui reste, sans toucher aux objectifs ni au barème.',
    ],
    ia: "Elle classe ce que chaque exercice exige et n'aménage que ce qui n'est pas évalué. Elle ne corrige et ne note aucun travail d'élève.",
  },
];

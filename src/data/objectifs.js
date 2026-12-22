/**
 * Objectifs d'apprentissage du Plan d'études romand (PER, version 3.0, août 2024) des cycles 1
 * et 2, et du Référentiel français langue seconde de la DGEO (2025).
 *
 * Seuls les codes, les intitulés et les pages sont repris ici, pour orienter vers les documents
 * officiels : les contenus restent dans les cahiers (PER : © CIIP 2024), qui ne sont pas
 * publiés dans ce dépôt. `pages` : première et dernière page dans le fichier PDF du cahier.
 * `desAnnee` : première année où la discipline est enseignée, quand ce n'est pas tout le cycle.
 */
export const DISCIPLINES = [
  {
    nom: "Français", cycle: 1, cahier: 'langues-1',
    objectifs: [
      { code: 'L1 11-12', titre: "Lire et écrire des textes d'usage familier et scolaire et s'approprier le système de la langue écrite", pages: [24, 33] },
      { code: 'L1 13-14', titre: "Comprendre et produire des textes oraux d'usage familier et scolaire", pages: [34, 37] },
      { code: 'L1 15', titre: "Apprécier des ouvrages littéraires", pages: [38, 41] },
      { code: 'L1 16', titre: "Observer le fonctionnement de la langue et s'approprier des outils de base pour comprendre et produire des textes", pages: [42, 47] },
      { code: 'L 17', titre: "Identifier l'organisation et le fonctionnement de la langue par l'observation et la manipulation d'autres langues", pages: [48, 49] },
      { code: 'L1 18', titre: "Découvrir et utiliser la technique de l'écriture et les instruments de la communication", pages: [50, 51] },
    ],
  },
  {
    nom: "Mathématiques", cycle: 1, cahier: 'msn-shs-1',
    objectifs: [
      { code: 'MSN 11', titre: "Explorer l'espace", pages: [16, 17] },
      { code: 'MSN 12', titre: "Poser et résoudre des problèmes pour construire et structurer des représentations des nombres naturels", pages: [18, 19] },
      { code: 'MSN 13', titre: "Résoudre des problèmes additifs", pages: [20, 21] },
      { code: 'MSN 14', titre: "Comparer et sérier des grandeurs", pages: [22, 23] },
      { code: 'MSN 15', titre: "Représenter des phénomènes naturels, techniques ou des situations mathématiques", pages: [24, 25] },
    ],
  },
  {
    nom: "Sciences de la nature", cycle: 1, cahier: 'msn-shs-1',
    objectifs: [
      { code: 'MSN 16', titre: "Explorer des phénomènes naturels et des technologies", pages: [26, 31] },
      { code: 'MSN 17', titre: "Corps humain Utiliser les fêtes religieuses, les anniversaires et les événements de la vie de la classe comme marqueurs temporels", pages: [65, 66] },
      { code: 'MSN 18', titre: "Explorer l'unité et la diversité du vivant", pages: [36, 39] },
      { code: 'MSN 15', titre: "Représenter des phénomènes naturels, techniques ou des situations mathématiques", pages: [24, 25] },
    ],
  },
  {
    nom: "Géographie", cycle: 1, cahier: 'msn-shs-1',
    objectifs: [
      { code: 'SHS 11', titre: "Se situer dans son contexte spatial et social", pages: [56, 59] },
      { code: 'SHS 13', titre: "S'approprier, en situation, des outils pertinents pour découvrir et se questionner sur des problématiques de Sciences humaines et sociales", pages: [54, 55] },
    ],
  },
  {
    nom: "Histoire", cycle: 1, cahier: 'msn-shs-1',
    objectifs: [
      { code: 'SHS 12', titre: "Se situer dans son contexte temporel et social", pages: [62, 65] },
      { code: 'SHS 13', titre: "S'approprier, en situation, des outils pertinents pour découvrir et se questionner sur des problématiques de Sciences humaines et sociales", pages: [60, 61] },
    ],
  },
  {
    nom: "Éthique et cultures religieuses", cycle: 1, cahier: 'msn-shs-1',
    objectifs: [
      { code: 'SHS 15', titre: "S'ouvrir à l'altérité et se situer dans son contexte socio-religieux", pages: [72, 73] },
    ],
  },
  {
    nom: "Activités créatrices et manuelles", cycle: 1, cahier: 'arts-corps-1',
    objectifs: [
      { code: 'A 11 AC&M', titre: "Représenter et exprimer une idée, un imaginaire, une émotion par la pratique des différents langages artistiques", pages: [14, 15] },
      { code: 'A 12 AC&M', titre: "Mobiliser ses perceptions sensorielles", pages: [16, 17] },
      { code: 'A 13 AC&M', titre: "Explorer diverses techniques plastiques et artisanales", pages: [18, 19] },
      { code: 'A 14 AC&M', titre: "Rencontrer divers domaines et cultures artistiques", pages: [20, 21] },
    ],
  },
  {
    nom: "Arts visuels", cycle: 1, cahier: 'arts-corps-1',
    objectifs: [
      { code: 'A 11 AV', titre: "Représenter et exprimer une idée, un imaginaire, une émotion par la pratique des différents langages artistiques", pages: [24, 25] },
      { code: 'A 12 AV', titre: "Mobiliser ses perceptions sensorielles", pages: [26, 27] },
      { code: 'A 13 AV', titre: "Explorer diverses techniques plastiques", pages: [28, 31] },
      { code: 'A 14 AV', titre: "Rencontrer divers domaines et cultures artistiques", pages: [32, 33] },
    ],
  },
  {
    nom: "Musique", cycle: 1, cahier: 'arts-corps-1',
    objectifs: [
      { code: 'A 11 Mu', titre: "Représenter et exprimer une idée, un imaginaire, une émotion par la pratique du langage musical", pages: [36, 37] },
      { code: 'A 12 Mu', titre: "Mobiliser ses perceptions sensorielles", pages: [38, 39] },
      { code: 'A 13 Mu', titre: "Explorer diverses techniques musicales", pages: [40, 41] },
      { code: 'A 14 Mu', titre: "Rencontrer divers domaines et cultures artistiques", pages: [42, 43] },
    ],
  },
  {
    nom: "Éducation physique", cycle: 1, cahier: 'arts-corps-1',
    objectifs: [
      { code: 'CM 11', titre: "Expérimenter différentes fonctions et réactions du corps", pages: [56, 57] },
      { code: 'CM 12', titre: "Développer ses capacités psychomotrices et s'exprimer avec son corps", pages: [58, 59] },
      { code: 'CM 13', titre: "Acquérir des habiletés motrices", pages: [60, 61] },
      { code: 'CM 14', titre: "Acquérir des comportements et habiletés élémentaires du jeu", pages: [62, 63] },
    ],
  },
  {
    nom: "Éducation nutritionnelle", cycle: 1, cahier: 'arts-corps-1',
    objectifs: [
      { code: 'CM 15', titre: "Détecter le caractère sensitif des aliments et utiliser un vocabulaire spécifique", pages: [66, 67] },
      { code: 'CM 16', titre: "Percevoir l'importance de l'alimentation", pages: [68, 69] },
    ],
  },
  {
    nom: "Éducation numérique", cycle: 1, cahier: 'numerique',
    objectifs: [
      { code: 'EN 11', titre: "S'initier à un regard sélectif et critique face aux médias", pages: [16, 17] },
      { code: 'EN 12', titre: "Découvrir la science informatique", pages: [24, 27] },
      { code: 'EN 13', titre: "Découvrir et utiliser des outils numériques", pages: [38, 39] },
    ],
  },
  {
    nom: "Formation générale", cycle: 1, cahier: 'capacites-1',
    objectifs: [
      { code: 'FG 12', titre: "Reconnaître ses besoins fondamentaux en matière de santé et ses possibilités d'action pour y répondre", pages: [34, 35] },
      { code: 'FG 13', titre: "Faire des choix dans des situations scolaires variées", pages: [38, 39] },
      { code: 'FG 14-15', titre: "Participer à la construction de règles facilitant la vie et l'intégration à l'école et les appliquer", pages: [42, 43] },
      { code: 'FG 16-17', titre: "Reconnaître l'incidence des comportements humains sur l'environnement", pages: [46, 47] },
      { code: 'FG 18', titre: "Se situer à la fois comme individu et comme membre de différents groupes", pages: [34, 35] },
    ],
  },
  {
    nom: "Français", cycle: 2, cahier: 'langues-2',
    objectifs: [
      { code: 'L1 21', titre: "Lire de manière autonome des textes variés et développer son efficacité en lecture", pages: [24, 35] },
      { code: 'L1 22', titre: "Écrire des textes variés à l'aide de diverses références", pages: [36, 43] },
      { code: 'L1 23', titre: "Comprendre des textes oraux variés propres à des situations de la vie courante", pages: [44, 49] },
      { code: 'L1 24', titre: "Produire des textes oraux variés propres à des situations de la vie courante", pages: [50, 57] },
      { code: 'L1 25', titre: "Conduire et apprécier la lecture d'ouvrages littéraires", pages: [58, 59] },
      { code: 'L1 26', titre: "Construire une représentation de la langue pour comprendre et produire des textes", pages: [60, 73] },
      { code: 'L 27', titre: "Enrichir sa compréhension et sa pratique langagière par l'établissement de liens avec des langues différentes", pages: [74, 75] },
      { code: 'L1 28', titre: "Utiliser l'écriture et les instruments de la communication pour planifier et réaliser des documents", pages: [76, 77] },
    ],
  },
  {
    nom: "Allemand", cycle: 2, desAnnee: 5, cahier: 'langues-2',
    objectifs: [
      { code: 'L2 23', titre: "Comprendre des textes oraux brefs propres à des situations familières de communication", pages: [80, 81] },
      { code: 'L2 21', titre: "Lire des textes propres à des situations familières de communication", pages: [82, 83] },
      { code: 'L2 24', titre: "Produire des énoncés simples propres à des situations familières de communication", pages: [84, 85] },
      { code: 'L2 22', titre: "Écrire des textes simples propres à des situations familières de communication", pages: [86, 87] },
      { code: 'L2 26', titre: "Observer le fonctionnement de la langue et s'approprier des outils de base pour comprendre et produire des textes", pages: [88, 89] },
    ],
  },
  {
    nom: "Anglais", cycle: 2, desAnnee: 7, cahier: 'langues-2',
    objectifs: [
      { code: 'L3 23', titre: "Comprendre des textes oraux brefs propres à des situations familières de communication", pages: [98, 99] },
      { code: 'L3 21', titre: "Lire des textes propres à des situations familières de communication", pages: [100, 101] },
      { code: 'L3 24', titre: "Produire des énoncés simples propres à des situations familières de communication", pages: [102, 105] },
      { code: 'L3 22', titre: "Écrire des textes simples propres à des situations familières de communication", pages: [106, 107] },
      { code: 'L3 26', titre: "Observer le fonctionnement de la langue et s'approprier des outils de base pour comprendre et produire des textes", pages: [108, 109] },
    ],
  },
  {
    nom: "Mathématiques", cycle: 2, cahier: 'msn-shs-2',
    objectifs: [
      { code: 'MSN 21', titre: "Poser et résoudre des problèmes pour structurer le plan et l'espace", pages: [16, 19] },
      { code: 'MSN 22', titre: "Poser et résoudre des problèmes pour construire et structurer des représentations des nombres rationnels", pages: [20, 23] },
      { code: 'MSN 23', titre: "Résoudre des problèmes additifs et multiplicatifs", pages: [24, 27] },
      { code: 'MSN 24', titre: "Utiliser la mesure pour comparer des grandeurs", pages: [28, 31] },
      { code: 'MSN 25', titre: "Représenter des phénomènes naturels, techniques, sociaux ou des situations mathématiques", pages: [32, 33] },
    ],
  },
  {
    nom: "Sciences de la nature", cycle: 2, cahier: 'msn-shs-2',
    objectifs: [
      { code: 'MSN 26', titre: "Explorer des phénomènes naturels et des technologies à l'aide de démarches caractéristiques des sciences expérimentales", pages: [34, 41] },
      { code: 'MSN 27', titre: "Identifier les différentes parties de son corps, en décrire le fonctionnement et en tirer des conséquences pour sa santé", pages: [42, 49] },
      { code: 'MSN 28', titre: "Déterminer des caractéristiques du monde vivant et de divers milieux et en tirer des conséquences pour la pérennité de la vie", pages: [50, 59] },
      { code: 'MSN 25', titre: "Représenter des phénomènes naturels, techniques, sociaux ou des situations mathématiques", pages: [32, 33] },
    ],
  },
  {
    nom: "Géographie", cycle: 2, cahier: 'msn-shs-2',
    objectifs: [
      { code: 'SHS 21', titre: "Relation Homme-espace La pression et la résistance de l'air pourront être abordées par l'expérimentation d'objets gonflés, de mobiles propulsés par l'air,", pages: [39, 40] },
      { code: 'SHS 23', titre: "S'approprier, en situation, des outils pertinents pour traiter des problématiques de Sciences humaines et sociales", pages: [72, 73] },
    ],
  },
  {
    nom: "Histoire", cycle: 2, cahier: 'msn-shs-2',
    objectifs: [
      { code: 'SHS 22', titre: "Identifier la manière dont les Hommes ont organisé leur vie collective à travers le temps, ici et ailleurs", pages: [92, 99] },
      { code: 'SHS 23', titre: "S'approprier, en situation, des outils pertinents pour traiter des problématiques de Sciences humaines et sociales", pages: [88, 89] },
    ],
  },
  {
    nom: "Citoyenneté", cycle: 2, cahier: 'msn-shs-2',
    objectifs: [
      { code: 'SHS 24', titre: "Identifier les formes locales d'organisation politique et sociale", pages: [102, 103] },
    ],
  },
  {
    nom: "Éthique et cultures religieuses", cycle: 2, cahier: 'msn-shs-2',
    objectifs: [
      { code: 'SHS 25', titre: "Éveiller aux sens des valeurs humanistes et religieuses et identifier le fait religieux", pages: [110, 113] },
    ],
  },
  {
    nom: "Activités créatrices et manuelles", cycle: 2, cahier: 'arts-corps-2',
    objectifs: [
      { code: 'A 21 AC&M', titre: "Représenter et exprimer une idée, un imaginaire, une émotion en s'appuyant sur les particularités des différents langages artistiques", pages: [14, 15] },
      { code: 'A 22 AC&M', titre: "Développer et enrichir ses perceptions sensorielles", pages: [16, 17] },
      { code: 'A 23 AC&M', titre: "Expérimenter diverses techniques plastiques et artisanales", pages: [18, 19] },
      { code: 'A 24 AC&M', titre: "S'imprégner de divers domaines et cultures artistiques", pages: [20, 21] },
    ],
  },
  {
    nom: "Arts visuels", cycle: 2, cahier: 'arts-corps-2',
    objectifs: [
      { code: 'A 21 AV', titre: "Représenter et exprimer une idée, un imaginaire, une émotion en s'appuyant sur les particularités des différents langages artistiques", pages: [24, 25] },
      { code: 'A 22 AV', titre: "Développer et enrichir ses perceptions sensorielles", pages: [26, 27] },
      { code: 'A 23 AV', titre: "Expérimenter diverses techniques plastiques", pages: [28, 31] },
      { code: 'A 24 AV', titre: "S'imprégner de divers domaines et cultures artistiques", pages: [32, 33] },
    ],
  },
  {
    nom: "Musique", cycle: 2, cahier: 'arts-corps-2',
    objectifs: [
      { code: 'A 21 Mu', titre: "Représenter et exprimer une idée, un imaginaire, une émotion en s'appuyant sur les particularités du langage musical", pages: [36, 37] },
      { code: 'A 22 Mu', titre: "Développer et enrichir ses perceptions sensorielles", pages: [38, 39] },
      { code: 'A 23 Mu', titre: "Expérimenter diverses techniques musicales", pages: [40, 41] },
      { code: 'A 24 Mu', titre: "S'imprégner de divers domaines et cultures artistiques", pages: [42, 43] },
    ],
  },
  {
    nom: "Éducation physique", cycle: 2, cahier: 'arts-corps-2',
    objectifs: [
      { code: 'CM 21', titre: "Mobiliser ses capacités physiques pour améliorer sa condition physique et se maintenir en santé", pages: [56, 57] },
      { code: 'CM 22', titre: "Développer ses capacités de coordination et son sens créatif", pages: [58, 59] },
      { code: 'CM 23', titre: "Mobiliser des techniques et des habiletés motrices", pages: [60, 61] },
      { code: 'CM 24', titre: "Développer des comportements et mobiliser des habiletés spécifiques au jeu", pages: [62, 63] },
    ],
  },
  {
    nom: "Éducation nutritionnelle", cycle: 2, cahier: 'arts-corps-2',
    objectifs: [
      { code: 'CM 25', titre: "Identifier les besoins nutritionnels de l'organisme", pages: [66, 67] },
      { code: 'CM 26', titre: "Identifier les notions de base d'une alimentation équilibrée", pages: [68, 69] },
    ],
  },
  {
    nom: "Éducation numérique", cycle: 2, cahier: 'numerique',
    objectifs: [
      { code: 'EN 21', titre: "Développer son esprit critique face aux médias", pages: [18, 19] },
      { code: 'EN 22', titre: "S'approprier les concepts de base de la science informatique", pages: [28, 31] },
      { code: 'EN 23', titre: "Utiliser des outils numériques pour réaliser des projets", pages: [40, 43] },
    ],
  },
  {
    nom: "Formation générale", cycle: 2, cahier: 'capacites-2',
    objectifs: [
      { code: 'FG 22', titre: "Agir par rapport à ses besoins fondamentaux en mobilisant les ressources utiles", pages: [36, 37] },
      { code: 'FG 23', titre: "Planifier, réaliser et évaluer un projet personnel dans le cadre scolaire", pages: [40, 41] },
      { code: 'FG 24', titre: "Assumer sa part de responsabilité dans la réalisation de projets collectifs", pages: [44, 47] },
      { code: 'FG 25', titre: "Reconnaître l'altérité et développer le respect mutuel dans la communauté scolaire", pages: [46, 47] },
      { code: 'FG 26-27', titre: "Analyser des formes d'interdépendance entre le milieu et l'activité humaine", pages: [50, 51] },
      { code: 'FG 28', titre: "Développer la connaissance de soi et apprendre au contact des autres", pages: [40, 41] },
    ],
  },
  {
    nom: "Français langue seconde", cycle: 1, cahier: 'fls',
    objectifs: [
      { code: 'FLS 13', titre: "Comprendre des textes oraux d'usage familier et scolaire", pages: [14, 17] },
      { code: 'FLS 14', titre: "Produire des textes oraux d'usage familier et scolaire", pages: [18, 21] },
      { code: 'FLS 11-12', titre: "Entrée dans l'écrit", pages: [22, 23] },
      { code: 'FLS 16', titre: "Observer et s'approprier le fonctionnement de la langue", pages: [24, 25] },
    ],
  },
  {
    nom: "Français langue seconde", cycle: 2, cahier: 'fls',
    objectifs: [
      { code: 'FLS 23', titre: "Comprendre des textes oraux d'usage familier et scolaire", pages: [28, 31] },
      { code: 'FLS 24', titre: "Produire des textes oraux d'usage familier et scolaire", pages: [32, 35] },
      { code: 'FLS Alphabétisation', titre: "Devenir lectrice-scriptrice / lecteur-scripteur en français, alphabétisation en caractères latins", pages: [36, 39] },
      { code: 'FLS 21', titre: "Lire des textes d'usage familier et scolaire", pages: [40, 43] },
      { code: 'FLS 22', titre: "Écrire des textes d'usage familier et scolaire", pages: [44, 47] },
      { code: 'FLS 26', titre: "Observer et s'approprier le fonctionnement de la langue", pages: [48, 51] },
    ],
  },
];

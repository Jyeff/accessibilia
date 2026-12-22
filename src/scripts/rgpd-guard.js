/**
 * Garde-fou : repère dans la saisie des données personnelles possibles avant la copie.
 */

const MEDICAL_KEYWORDS = [
  'autisme', 'autiste', 'trisomie', 'epilepsie', 'epileptique',
  'dyslexie', 'dyslexique', 'dyspraxie', 'dyspraxique',
  'dyscalculie', 'dyscalculique', 'dysorthographie',
  'dysphasie', 'dysphasique', 'asperger', 'tdah',
  'hyperactif', 'hyperactivite', 'haut potentiel',  'schizophrenie',
  'bipolaire', 'depression', 'anxieux', 'psychotique',
  'handicap mental', 'deficience intellectuelle',
  'trouble envahissant', 'spectre autistique',
  'trouble oppositionnel', 'trouble des conduites'
];

// Numéro AVS (756.xxxx.xxxx.xx), téléphone suisse, adresse suisse.
const AVS_PATTERN = /\b756[\s.]?\d{4}[\s.]?\d{4}[\s.]?\d{2}\b/;
const PHONE_PATTERN = /(?:(?:\+|00)41[\s.]?(?:\(0\))?|\b0)[1-9]\d[\s./]*\d{3}[\s.]*\d{2}[\s.]*\d{2}\b/;
const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const ADDRESS_PATTERN = /\b(?:rue|avenue|av\.|boulevard|impasse|chemin|ch\.|allée|route|rte) +[^\n,.]{2,40}? \d{1,3}[a-z]?\b/i;
const BIRTH_PATTERN = /\bnée?\s+(?:le|en)\s+\d|\bdate de naissance\b/i;
// « au Moyen Âge » n'est pas un nom de personne : sans cette exception, chaque séance d'histoire alerte.
const NAME_PATTERN = /(?<=\S[ ,])(?!Moyen[ -]Âge)\p{Lu}\p{Ll}+[ -]\p{Lu}\p{Ll}+/u;

const MESSAGES = {
  diagnosis: "Un terme médical apparaît. Ce que l'on observe en classe renseigne mieux l'IA, et évite de lui confier une donnée de santé.",
  avs: 'Un numéro AVS semble présent. Il partirait avec votre prompt.',
  phone: 'Un numéro de téléphone semble présent. Il partirait avec votre prompt.',
  email: 'Une adresse électronique est présente. Elle partirait avec votre prompt.',
  address: 'Une adresse semble présente. Si elle est réelle, elle partirait avec votre prompt.',
  birth: 'Une date de naissance semble présente. Elle partirait avec votre prompt.',
  name: "Un prénom et un nom semblent présents. Sans importance pour un personnage ou un auteur ; pour une personne de l'école, ils partiraient avec votre prompt.",
};

const sansAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Repère des données personnelles possibles. Avertit sans jamais bloquer : la décision
 * reste à l'enseignant·e, et l'absence d'alerte ne prouve rien.
 * @param {string} text
 * @returns {{ id: string, level: 'warning', message: string }[]}
 */
export function verifierDonnees(text) {
  const t = String(text || '');
  if (!t.trim()) return [];
  const simple = sansAccents(t.toLowerCase());
  const trouve = {
    diagnosis: MEDICAL_KEYWORDS.some((k) => simple.includes(k)),
    avs: AVS_PATTERN.test(t),
    phone: PHONE_PATTERN.test(t),
    email: EMAIL_PATTERN.test(t),
    address: ADDRESS_PATTERN.test(t),
    birth: BIRTH_PATTERN.test(t),
    name: NAME_PATTERN.test(t),
  };
  return Object.keys(trouve).filter((id) => trouve[id])
    .map((id) => ({ id, level: 'warning', message: MESSAGES[id] }));
}

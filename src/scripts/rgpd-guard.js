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
const NAME_PATTERN = /(?<=\S[ ,])\p{Lu}\p{Ll}+[ -]\p{Lu}\p{Ll}+/u;

const MESSAGES = {
  diagnosis: "Un terme médical apparaît. Remplacez-le par ce que l'on observe en classe : aucune donnée de santé ne doit être copiée dans une IA.",
  avs: 'Un numéro AVS semble présent : retirez-le.',
  phone: 'Un numéro de téléphone semble présent : retirez-le.',
  email: 'Une adresse électronique est présente : retirez-la.',
  address: 'Une adresse semble présente : retirez-la si elle concerne une personne réelle.',
  birth: 'Une date de naissance semble présente : retirez-la.',
  name: "Un prénom et un nom semblent présents. Si c'est une personne de l'école, retirez-les ; un personnage ou un auteur ne pose pas de problème.",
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

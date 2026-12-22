/**
 * Champs obligatoires validés par le site, et non par le navigateur.
 *
 * Constaté avec NVDA 2026.1 et Firefox 156 le 27 septembre 2026 : un champ
 * portant l'attribut HTML `required` est annoncé « obligatoire, entrée
 * invalide » dès l'arrivée, avant toute saisie - y compris avec
 * aria-invalid="false", que Firefox ignore dans ce cas. Un enseignant au
 * lecteur d'écran entendait « invalide » sur un formulaire vierge.
 *
 * Les champs portent donc `aria-required="true"` et `data-requis` ; la
 * vérification a lieu à l'envoi. Elle remplace aussi la bulle du navigateur,
 * qui s'effaçait au bout de quelques secondes : le message reste écrit sous le
 * champ jusqu'à ce qu'il soit rempli (RGAA 11.10 et 11.11).
 *
 * Les champs sont décrits par des objets simples - aucun DOM ici :
 *   { type: 'texte' | 'select' | 'radio' | 'cases', valeur, coche, coches, groupe, visible, libelle }
 *
 * `cases` : un groupe de cases à cocher dont au moins une doit l'être. Il est
 * décrit en une fois (le `<fieldset data-requis>` qui l'entoure, `coches` = nombre
 * de cases cochées), parce que chaque case prise seule est facultative. Signalé
 * sur « Émotions et relations » (audit Éduscol de novembre 2026) : la liste des
 * comportements observés s'annonçait obligatoire, et rien ne l'était - un prompt
 * partait sans la moindre observation.
 */

export function champVide(champ) {
  if (!champ) return true;
  if (champ.type === 'radio') return !champ.coche;
  if (champ.type === 'cases') return !(Number(champ.coches) > 0);
  return String(champ.valeur ?? '').trim() === '';
}

/**
 * Champs visibles restés vides, dans l'ordre du formulaire. Un groupe de
 * boutons radio compte une fois, représenté par son premier bouton, et n'est
 * manquant que si aucun de ses boutons n'est coché.
 */
export function champsManquants(champs) {
  if (!Array.isArray(champs)) return [];
  const groupes = new Map();
  for (const c of champs) {
    if (c && c.type === 'radio' && c.visible) {
      const g = groupes.get(c.groupe) || { premier: c, coche: false };
      g.coche = g.coche || !!c.coche;
      groupes.set(c.groupe, g);
    }
  }
  const out = [];
  for (const c of champs) {
    if (!c || !c.visible) continue;
    if (c.type === 'radio') {
      const g = groupes.get(c.groupe);
      if (g.premier === c && !g.coche) out.push(c);
    } else if (champVide(c)) out.push(c);
  }
  return out;
}

/** « Texte source * » → « Texte source ». */
export function libelleNettoye(texte) {
  return String(texte || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
}

/** Message écrit sous le champ. */
export function messageChamp(type) {
  if (type === 'select') return 'Champ obligatoire : choisissez une valeur dans la liste.';
  if (type === 'radio') return 'Champ obligatoire : choisissez une option.';
  if (type === 'cases') return 'Champ obligatoire : cochez au moins une case.';
  return 'Champ obligatoire : ce champ est vide.';
}

/** Annonce globale, lue par les lecteurs d'écran au moment de l'envoi. */
export function annonceErreurs(libelles) {
  const l = (libelles || []).map(libelleNettoye).filter(Boolean);
  if (!l.length) return '';
  if (l.length === 1) return `Un champ obligatoire est vide : ${l[0]}.`;
  const liste = l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
  return `${l.length} champs obligatoires sont vides : ${liste}.`;
}

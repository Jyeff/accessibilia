/**
 * Comportement commun des modules (composant Alpine) : formulaire, instructions, réponse
 * collée. Rien n'est envoyé : tout reste dans le navigateur jusqu'à ce que l'enseignant·e copie.
 */
import { CHAMPS } from '../data/formulaires.js';
import { EXEMPLES } from '../data/exemples.js';
import { cycleDuNiveau, disciplinesDuNiveau, objectifsPour } from '../data/per.js';
import { documentsAJoindre } from '../data/documents.js';
import { moyenOfficiel, ANNEE_MOYENS } from '../data/moyens.js';
import { assembler } from './assembleur.js';
import { constats } from './constats.js';

const copie = (o) => JSON.parse(JSON.stringify(o));
export const MAX_OBJECTIFS = 3;

/** Valeurs prêtes pour l'assembleur, à partir de l'état du formulaire. */
export function saisieFinale(module, f) {
  const s = copie(f);
  if (module === 'allophone') {
    s.langue = (f.langue === '__autre__' ? f.langueAutre.trim() : f.langue).toLowerCase();
    if (cycleDuNiveau(f.niveau) === 1) s.niveau_ecrit = "entrée dans l'écrit, selon l'année";
  }
  const avec = (liste, autre) => [...liste, autre.trim()].filter(Boolean);
  if (module === 'concevoir-seance') {
    if (f.duree === '__autre__') s.duree = f.dureeAutre.trim();
    s.besoins = avec(f.besoins, f.besoinAutre);
    if (!f.universels.length) s.universels = "aucune choisie, propose-en deux ou trois adaptées à l'objectif";
  }
  if (module === 'relire-seance') {
    s.problemes = avec(f.problemes, f.problemeAutre);
    s.moyens = avec(f.moyens, f.moyenAutre);
  }
  if (module === 'amenager-evaluation') {
    // En 1P-2P, le CGE (point 2.3) ne prévoit que l'évaluation formative : ni épreuve, ni annonce.
    const sansEpreuve = /^[12]P$/.test(f.niveau);
    if (sansEpreuve) s.type = 'Évaluation formative';
    s.annonce = f.annonce && !sansEpreuve ? 'oui' : 'non';
    s.obstacles = avec(f.obstacles, f.obstacleAutre);
    s.decides = f.decides.trim() || 'aucun';
  }
  return s;
}

/** Ne garde d'une saisie enregistrée que les champs connus, du bon type. */
export function relireSaisie(module, texte) {
  const base = copie(CHAMPS[module]);
  let lu;
  try { lu = JSON.parse(texte || '{}') || {}; } catch (e) { return base; }
  for (const k of Object.keys(base)) {
    if (typeof lu[k] === typeof base[k] && Array.isArray(lu[k]) === Array.isArray(base[k])) base[k] = lu[k];
  }
  return base;
}

/**
 * Niveau de l'exemple reconnu dans une saisie, ou ''. Sert après un rechargement de la page :
 * une saisie qui diffère d'un seul champ appartient à l'enseignant·e, et rien n'est bloqué.
 */
export function exempleReconnu(module, saisie) {
  const memes = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  return Object.entries(EXEMPLES[module])
    .find(([, e]) => Object.entries({ ...CHAMPS[module], ...e }).every(([k, v]) => memes(v, saisie[k])))?.[0] || '';
}

export function creerModule(module, outils) {
  const cle = 'inclusia-vaud-' + module;
  return {
    ...outils.makeDropzone(['source']),
    ...copie(CHAMPS[module]),
    module,
    cle,
    step: 1,
    assembledPrompt: '',
    promptOrigine: '',
    documents: [],
    aiResult: '',
    renderedResult: '',
    vigilancePoints: [],
    rgpdAlerts: [],
    // Niveau de l'exemple chargé : tout le formulaire est grisé, car un exemple se regarde et
    // changer l'année n'en chargerait pas un autre. Les textes sont en lecture seule plutôt que
    // désactivés, pour rester lisibles au clavier et défiler.
    exemple: '',

    anneeMoyens: ANNEE_MOYENS,
    get moyen() { return module === 'amenager-evaluation' ? '' : moyenOfficiel(this.niveau, this.discipline); },
    get sansEpreuve() { return /^[12]P$/.test(this.niveau); },
    get cycle() { return cycleDuNiveau(this.niveau); },
    get disciplines() { return disciplinesDuNiveau(this.niveau); },
    get documentsAJoindre() { return this.documents.filter((d) => d.nom); },
    get promptModifie() { return this.assembledPrompt !== this.promptOrigine; },
    get objectifs() { return objectifsPour(this.niveau, this.discipline); },

    init() {
      let garde = null;
      try { garde = localStorage.getItem(cle); } catch (e) { /* stockage bloqué */ }
      if (garde) Object.assign(this, relireSaisie(module, garde));
      this.exemple = exempleReconnu(module, this.champs());
      for (const k of Object.keys(CHAMPS[module])) this.$watch(k, () => this.enregistrer());
      this.checkRGPD();
    },
    champs() {
      return Object.fromEntries(Object.keys(CHAMPS[module]).map((k) => [k, this[k]]));
    },
    enregistrer() {
      try { localStorage.setItem(cle, JSON.stringify(this.champs())); } catch (e) { /* stockage bloqué */ }
    },
    // Un changement d'année ou de discipline retire ce qui n'existe plus dans la nouvelle liste.
    changerNiveau() {
      if (!this.disciplines.includes(this.discipline)) this.discipline = '';
      this.changerDiscipline();
    },
    changerDiscipline() {
      const connus = this.objectifs.map((o) => o.code);
      this.codes = this.codes.filter((c) => connus.includes(c));
    },
    objectifBloque(code) { return this.codes.length >= MAX_OBJECTIFS && !this.codes.includes(code); },

    checkRGPD() {
      const textes = Object.values(this.champs()).filter((v) => typeof v === 'string');
      this.rgpdAlerts = outils.verifierDonnees(textes.join('\n'));
      if (!this.promptModifie) return;
      // Prompt modifié à la main : seulement ce que la modification y ajoute.
      const connues = [...outils.verifierDonnees(this.promptOrigine), ...this.rgpdAlerts].map((a) => a.id);
      this.rgpdAlerts.push(...outils.verifierDonnees(this.assembledPrompt).filter((a) => !connues.includes(a.id)));
    },
    fillExample(niveau) { Object.assign(this, copie(CHAMPS[module]), copie(EXEMPLES[module][niveau]), { exemple: niveau }); this.checkRGPD(); },

    generatePrompt() {
      this.checkRGPD();
      const saisie = saisieFinale(module, this.champs());
      const prompt = assembler(module, saisie);
      // Formulaire inchangé : les modifications du prompt sont gardées. Sinon, on demande avant de les perdre.
      const garder = this.assembledPrompt && this.promptModifie && (prompt === this.promptOrigine
        || !window.confirm('Vos réponses ont changé : le prompt va être réécrit, et les modifications que vous y avez faites seront perdues. Continuer ?'));
      if (garder) { this.step = 2; return; }
      this.assembledPrompt = prompt;
      this.promptOrigine = prompt;
      this.documents = documentsAJoindre({ module, niveau: this.niveau, discipline: this.discipline, codes: this.codes });
      this.step = 2;
    },
    applyResult(texte) {
      this.aiResult = texte.trim();
      this.renderedResult = outils.markdown(this.aiResult);
      this.vigilancePoints = constats(module, this.aiResult, saisieFinale(module, this.champs()));
      this.montrerEtape3();
    },
    autreReponse() {
      Object.assign(this, { aiResult: '', renderedResult: '', vigilancePoints: [] });
      this.montrerEtape3();
    },
    // Déjà à l'étape 3, le panneau change sans que `step` change : le focus est placé ici.
    montrerEtape3() {
      if (this.step === 3) window.__focusStepPanel(document.querySelector('form.step-panel').parentElement, 3);
      this.step = 3;
    },
    downloadAsDoc() { outils.telechargerDoc(this.renderedResult, cle + '.doc'); },
    downloadAsOdt() { outils.telechargerOdt(this.renderedResult, cle + '.odt'); },
    telechargerInstructions() { outils.telechargerTexte(this.assembledPrompt, 'prompt-' + module + '.txt'); },

    resetForm() {
      window.dispatchEvent(new CustomEvent('inclusia-reset'));
      Object.assign(this, copie(CHAMPS[module]), {
        step: 1, assembledPrompt: '', promptOrigine: '', documents: [], aiResult: '', renderedResult: '', vigilancePoints: [], rgpdAlerts: [], exemple: '',
      });
      this.$nextTick(() => { try { localStorage.removeItem(cle); } catch (e) { /* stockage bloqué */ } });
    },
  };
}

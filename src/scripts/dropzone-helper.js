/**
 * Dropzone Helper - Alpine mixin for transforming a textarea into a drop zone.
 *
 * Each Alpine module factory calls `makeDropzone(['keyA', 'keyB'])` and spreads
 * the returned object into its data. Templates reference `dz[key]` for state
 * and `dz*(key, …)` for event handlers.
 */

import { transcribeFile as defaultTranscribe, isSupported as defaultIsSupported, ACCEPT_ATTR } from './file-transcriber.js';

const FRIENDLY_STAGES = {
  'loading-lib': 'Chargement…',
  'extracting': 'Extraction…',
  'reading-page': 'Lecture…'
};

function friendlyStage(stage) {
  return FRIENDLY_STAGES[stage] || 'Traitement…';
}

function appendToField(component, key, text) {
  const current = typeof component[key] === 'string' ? component[key].trim() : '';
  component[key] = current ? current + '\n\n' + text : text;
}

let dzUid = 0;

export function makeDropzone(keys, deps = {}) {
  const transcribe = deps.transcribe || defaultTranscribe;
  const isSupported = deps.isSupported || defaultIsSupported;
  const dz = {};
  keys.forEach(k => { dz[k] = { drag: 0, files: [], busy: false }; });

  return {
    dz,

    dzDragEnter(key) { if (this.dz[key]) this.dz[key].drag++; },
    dzDragLeave(key) { if (this.dz[key] && this.dz[key].drag > 0) this.dz[key].drag--; },
    dzDragEnd(key) { if (this.dz[key]) this.dz[key].drag = 0; },

    dzDrop(key, event) {
      if (!this.dz[key]) return;
      this.dz[key].drag = 0;
      const files = event.dataTransfer ? Array.from(event.dataTransfer.files) : [];
      this._dzProcess(key, files);
    },

    dzFileSelect(key, event) {
      const files = event.target && event.target.files ? Array.from(event.target.files) : [];
      this._dzProcess(key, files);
      if (event.target) event.target.value = '';
    },

    dzRemove(key, index) {
      if (this.dz[key]) this.dz[key].files.splice(index, 1);
    },

    async _dzProcess(key, fileList) {
      if (!this.dz[key] || !fileList || fileList.length === 0) return;

      const toProcess = [];
      for (const f of fileList) {
        if (!isSupported(f.name)) {
          this.dz[key].files.push({
            uid: ++dzUid, name: f.name, size: f.size, status: 'error',
            error: 'Format non supporté', stage: '', progress: 0
          });
          continue;
        }
        const uid = ++dzUid;
        this.dz[key].files.push({
          uid, name: f.name, size: f.size, status: 'processing',
          error: null, stage: 'En attente…', progress: 0
        });
        toProcess.push({ uid, file: f });
      }

      if (toProcess.length === 0) return;

      const findEntry = uid => this.dz[key].files.find(f => f.uid === uid);
      const setEntry = (uid, patch) => {
        const e = findEntry(uid);
        if (e) Object.assign(e, patch);
      };

      this.dz[key].busy = true;
      for (const { uid, file } of toProcess) {
        if (!findEntry(uid)) continue;
        try {
          const text = await transcribe(file, p => {
            const patch = { stage: friendlyStage(p.stage) };
            if (typeof p.progress === 'number') patch.progress = p.progress;
            setEntry(uid, patch);
          });
          if (text && text.trim()) {
            appendToField(this, key, text.trim());
            setEntry(uid, { status: 'done', progress: 1, stage: '' });
          } else {
            setEntry(uid, { status: 'error', error: 'Aucun texte extrait' });
          }
        } catch (err) {
          setEntry(uid, {
            status: 'error',
            error: (err && err.message) ? err.message : 'Échec de la lecture'
          });
        }
      }
      this.dz[key].busy = this.dz[key].files.some(f => f.status === 'processing');
    }
  };
}

export { ACCEPT_ATTR };

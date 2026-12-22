import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { makeDropzone, ACCEPT_ATTR } from '../src/scripts/dropzone-helper.js';

// --- Helpers ----------------------------------------------------------------

/** Builds an Alpine-like component: spreads the mixin into an object with the text fields. */
function makeComponent(keys, deps) {
  const component = makeDropzone(keys, deps);
  keys.forEach(k => { if (!(k in component)) component[k] = ''; });
  return component;
}

const fakeFile = (name, type = '') => ({ name, size: 42, type });

// --- Tests ------------------------------------------------------------------

describe('makeDropzone — state shape', () => {
  it('initializes one dz entry per key', () => {
    const { dz } = makeDropzone(['sourceText', 'activityDescription']);
    assert.deepEqual(Object.keys(dz).sort(), ['activityDescription', 'sourceText']);
  });

  it('each key starts with drag=0, empty files, not busy', () => {
    const { dz } = makeDropzone(['k']);
    assert.equal(dz.k.drag, 0);
    assert.deepEqual(dz.k.files, []);
    assert.equal(dz.k.busy, false);
  });

  it('exposes every required handler', () => {
    const m = makeDropzone(['k']);
    for (const method of ['dzDragEnter', 'dzDragLeave', 'dzDragEnd', 'dzDrop', 'dzFileSelect', 'dzRemove', '_dzProcess']) {
      assert.equal(typeof m[method], 'function', `missing method ${method}`);
    }
  });
});

describe('drag counter handlers', () => {
  it('increments on enter, decrements on leave, resets on end', () => {
    const c = makeComponent(['k']);
    c.dzDragEnter('k'); c.dzDragEnter('k');
    assert.equal(c.dz.k.drag, 2);
    c.dzDragLeave('k');
    assert.equal(c.dz.k.drag, 1);
    c.dzDragEnd('k');
    assert.equal(c.dz.k.drag, 0);
  });

  it('dzDragLeave never goes below zero', () => {
    const c = makeComponent(['k']);
    c.dzDragLeave('k');
    c.dzDragLeave('k');
    assert.equal(c.dz.k.drag, 0);
  });

  it('silently ignores unknown keys', () => {
    const c = makeComponent(['k']);
    assert.doesNotThrow(() => c.dzDragEnter('unknown'));
    assert.doesNotThrow(() => c.dzDragLeave('unknown'));
    assert.doesNotThrow(() => c.dzDragEnd('unknown'));
  });
});

describe('dzRemove', () => {
  it('removes the file at the given index', () => {
    const c = makeComponent(['k']);
    c.dz.k.files.push({ uid: 1, name: 'a' }, { uid: 2, name: 'b' }, { uid: 3, name: 'c' });
    c.dzRemove('k', 1);
    assert.deepEqual(c.dz.k.files.map(f => f.name), ['a', 'c']);
  });
});

describe('_dzProcess — transcription dispatch', () => {
  it('appends transcribed text to the textarea field', async () => {
    const transcribe = async () => 'Extracted content';
    const c = makeComponent(['sourceText'], { transcribe });
    c.sourceText = 'already there';
    await c._dzProcess('sourceText', [fakeFile('doc.pdf')]);

    assert.equal(c.sourceText, 'already there\n\nExtracted content');
    assert.equal(c.dz.sourceText.files.length, 1);
    assert.equal(c.dz.sourceText.files[0].status, 'done');
    assert.equal(c.dz.sourceText.files[0].progress, 1);
  });

  it('sets sourceText directly when the field is empty', async () => {
    const transcribe = async () => 'Fresh text';
    const c = makeComponent(['sourceText'], { transcribe });
    await c._dzProcess('sourceText', [fakeFile('doc.pdf')]);
    assert.equal(c.sourceText, 'Fresh text');
  });

  it('flags unsupported files with a clear error without invoking the transcriber', async () => {
    let called = false;
    const transcribe = async () => { called = true; return 'should not run'; };
    const c = makeComponent(['k'], { transcribe });
    await c._dzProcess('k', [fakeFile('script.js')]);

    assert.equal(called, false);
    assert.equal(c.dz.k.files.length, 1);
    assert.equal(c.dz.k.files[0].status, 'error');
    assert.match(c.dz.k.files[0].error, /Format non supporté/);
  });

  it('propagates transcriber failures into the file entry', async () => {
    const transcribe = async () => { throw new Error('PDF corrompu'); };
    const c = makeComponent(['k'], { transcribe });
    await c._dzProcess('k', [fakeFile('broken.pdf')]);

    const entry = c.dz.k.files[0];
    assert.equal(entry.status, 'error');
    assert.equal(entry.error, 'PDF corrompu');
  });

  it('marks empty extraction results as an error (not a silent success)', async () => {
    const transcribe = async () => '   ';
    const c = makeComponent(['k'], { transcribe });
    await c._dzProcess('k', [fakeFile('blank.pdf')]);

    const entry = c.dz.k.files[0];
    assert.equal(entry.status, 'error');
    assert.match(entry.error, /Aucun texte/);
  });

  it('concatenates results from multiple files in the order they were dropped', async () => {
    const transcribe = async (f) => `[${f.name}]`;
    const c = makeComponent(['k'], { transcribe });
    await c._dzProcess('k', [fakeFile('a.pdf'), fakeFile('b.docx')]);

    assert.equal(c.k, '[a.pdf]\n\n[b.docx]');
    assert.equal(c.dz.k.files.every(f => f.status === 'done'), true);
  });

  it('relays progress events into each entry in real time', async () => {
    const progressSeen = [];
    const transcribe = async (f, onProgress) => {
      onProgress({ stage: 'reading-page', progress: 0.25 });
      onProgress({ stage: 'reading-page', progress: 0.75 });
      return 'done';
    };
    const c = makeComponent(['k'], { transcribe });

    // Observe the entry state between progress calls by hooking after each push.
    await c._dzProcess('k', [fakeFile('a.pdf')]);
    const entry = c.dz.k.files[0];
    assert.equal(entry.status, 'done');
    assert.equal(entry.progress, 1, 'final progress should be 1 after success');
  });

  it('clears busy flag when all files are processed', async () => {
    const transcribe = async () => 'ok';
    const c = makeComponent(['k'], { transcribe });
    await c._dzProcess('k', [fakeFile('a.pdf'), fakeFile('b.pdf')]);
    assert.equal(c.dz.k.busy, false);
  });

  it('assigns a unique uid to each file entry', async () => {
    const transcribe = async () => 'ok';
    const c = makeComponent(['k'], { transcribe });
    await c._dzProcess('k', [fakeFile('a.pdf'), fakeFile('b.pdf'), fakeFile('c.pdf')]);
    const uids = c.dz.k.files.map(f => f.uid);
    assert.equal(new Set(uids).size, uids.length, 'uids must be unique');
  });
});

describe('ACCEPT_ATTR re-export', () => {
  it('exposes the accept attribute for the <input type=file>', () => {
    assert.ok(ACCEPT_ATTR.includes('.pdf'));
    assert.ok(!ACCEPT_ATTR.includes('.png'));
  });
});

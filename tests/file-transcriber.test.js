import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getExtension,
  isSupported,
  SUPPORTED_EXTENSIONS,
  ACCEPT_ATTR,
  transcribeFile
} from '../src/scripts/file-transcriber.js';

describe('getExtension', () => {
  it('returns the lowercased extension', () => {
    assert.equal(getExtension('document.pdf'), 'pdf');
    assert.equal(getExtension('photo.JPG'), 'jpg');
    assert.equal(getExtension('Presentation.PPTX'), 'pptx');
  });

  it('handles filenames with multiple dots', () => {
    assert.equal(getExtension('my.file.v2.docx'), 'docx');
    assert.equal(getExtension('archive.tar.gz'), 'gz');
  });

  it('returns empty string for files without extension', () => {
    assert.equal(getExtension('README'), '');
    assert.equal(getExtension('no-dot-here'), '');
  });
});

describe('isSupported', () => {
  it('returns true for every supported extension', () => {
    for (const ext of SUPPORTED_EXTENSIONS) {
      assert.equal(isSupported(`file.${ext}`), true, `should support .${ext}`);
      assert.equal(isSupported(`file.${ext.toUpperCase()}`), true, `should be case-insensitive for .${ext}`);
    }
  });

  it('returns false for unsupported extensions', () => {
    assert.equal(isSupported('script.js'), false);
    assert.equal(isSupported('archive.zip'), false);
    assert.equal(isSupported('video.mp4'), false);
    assert.equal(isSupported('text.txt'), false);
  });

  it('returns false for files with no extension', () => {
    assert.equal(isSupported('README'), false);
    assert.equal(isSupported(''), false);
  });
});

describe('SUPPORTED_EXTENSIONS', () => {
  it('declares every format promised by the UI', () => {
    const required = ['pdf', 'docx', 'pptx', 'xlsx', 'odt', 'ods', 'odp'];
    for (const ext of required) {
      assert.ok(SUPPORTED_EXTENSIONS.includes(ext), `missing ${ext}`);
    }
  });
});

describe('ACCEPT_ATTR', () => {
  it('lists every supported extension in the <input accept> attribute', () => {
    for (const ext of SUPPORTED_EXTENSIONS) {
      assert.ok(ACCEPT_ATTR.includes(`.${ext}`), `accept attribute missing .${ext}`);
    }
  });

  it('uses comma separation without spaces', () => {
    assert.match(ACCEPT_ATTR, /^\.[a-z,.]+$/);
  });
});

describe('transcribeFile dispatcher', () => {
  it('rejects unsupported extensions before loading any heavy library', async () => {
    const fake = { name: 'script.js', arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) };
    await assert.rejects(
      () => transcribeFile(fake),
      /Format non supporté.*\.js/
    );
  });

  it('rejects files with no extension', async () => {
    const fake = { name: 'README', arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) };
    await assert.rejects(() => transcribeFile(fake), /Format non supporté/);
  });
});

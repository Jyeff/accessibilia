/**
 * Extrait le texte des documents déposés (pdf, docx, pptx, xlsx, odt, ods, odp).
 *
 * Tout est lu dans le navigateur : le contenu ne part nulle part. Les images sont refusées :
 * les lire demanderait un service en ligne.
 */

export const SUPPORTED_EXTENSIONS = [
  'pdf', 'docx', 'pptx', 'xlsx',
  'odt', 'ods', 'odp'
];

export const ACCEPT_ATTR = '.pdf,.docx,.pptx,.xlsx,.odt,.ods,.odp';

export function getExtension(filename) {
  const m = filename.match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toLowerCase() : '';
}

export function isSupported(filename) {
  return SUPPORTED_EXTENSIONS.indexOf(getExtension(filename)) !== -1;
}

/**
 * Transcrit un fichier en texte brut.
 * @param {File} file
 * @param {(p: {stage: string, progress?: number}) => void} [onProgress]
 * @returns {Promise<string>}
 */
export async function transcribeFile(file, onProgress) {
  const ext = getExtension(file.name);
  const report = (stage, progress) => onProgress && onProgress({ stage, progress });

  switch (ext) {
    case 'pdf':
      return transcribePdf(file, report);
    case 'docx':
      return transcribeDocx(file, report);
    case 'pptx':
      return transcribePptx(file, report);
    case 'xlsx':
      return transcribeXlsx(file, report);
    case 'odt':
    case 'ods':
    case 'odp':
      return transcribeOdf(file, report);
    default:
      throw new Error(`Format non supporté : .${ext}`);
  }
}

// ---------- PDF ----------

let pdfjsPromise = null;
async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import('pdfjs-dist');
      const workerUrl = (await import('pdfjs-dist/build/pdf.worker.mjs?url')).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

async function transcribePdf(file, report) {
  report('loading-lib');
  const pdfjs = await getPdfJs();
  const buffer = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buffer }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    report('reading-page', i / doc.numPages);
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map(it => ('str' in it ? it.str : '')).join(' ');
    pages.push(pageText);
  }
  return pages.join('\n\n').replace(/[ \t]+/g, ' ').trim();
}

// ---------- DOCX (mammoth, vendored UMD) ----------

let mammothPromise = null;
function loadMammoth() {
  if (!mammothPromise) {
    mammothPromise = new Promise((resolve, reject) => {
      if (window.mammoth) return resolve(window.mammoth);
      const s = document.createElement('script');
      s.src = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/') + 'vendor/mammoth/mammoth.browser.min.js';
      s.onload = () => window.mammoth ? resolve(window.mammoth) : reject(new Error('mammoth non initialisé'));
      s.onerror = () => reject(new Error('Chargement mammoth impossible'));
      document.head.appendChild(s);
    });
  }
  return mammothPromise;
}

async function transcribeDocx(file, report) {
  report('loading-lib');
  const mammoth = await loadMammoth();
  const buffer = await file.arrayBuffer();
  report('extracting');
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return (result.value || '').trim();
}

// ---------- PPTX / XLSX / ODF (JSZip + DOMParser) ----------

let jszipPromise = null;
async function getJSZip() {
  if (!jszipPromise) {
    jszipPromise = import('jszip').then(m => m.default);
  }
  return jszipPromise;
}

async function unzipFile(file) {
  const JSZip = await getJSZip();
  const zip = new JSZip();
  return zip.loadAsync(file);
}

async function transcribePptx(file, report) {
  report('loading-lib');
  const zip = await unzipFile(file);
  report('extracting');
  const parser = new DOMParser();
  const slideEntries = Object.keys(zip.files)
    .filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => {
      const na = parseInt(a.match(/slide(\d+)\.xml/)[1], 10);
      const nb = parseInt(b.match(/slide(\d+)\.xml/)[1], 10);
      return na - nb;
    });
  const slides = [];
  for (let i = 0; i < slideEntries.length; i++) {
    report('reading-page', (i + 1) / slideEntries.length);
    const xml = await zip.files[slideEntries[i]].async('string');
    const doc = parser.parseFromString(xml, 'application/xml');
    const textNodes = doc.getElementsByTagNameNS('*', 't');
    const texts = [];
    for (let j = 0; j < textNodes.length; j++) texts.push(textNodes[j].textContent);
    const slideText = texts.join(' ').replace(/\s+/g, ' ').trim();
    if (slideText) slides.push(`--- Diapositive ${i + 1} ---\n${slideText}`);
  }
  return slides.join('\n\n');
}

async function transcribeXlsx(file, report) {
  report('loading-lib');
  const zip = await unzipFile(file);
  report('extracting');
  const parser = new DOMParser();
  const sharedFile = zip.files['xl/sharedStrings.xml'];
  const shared = [];
  if (sharedFile) {
    const xml = await sharedFile.async('string');
    const doc = parser.parseFromString(xml, 'application/xml');
    const siNodes = doc.getElementsByTagNameNS('*', 'si');
    for (let i = 0; i < siNodes.length; i++) {
      const tNodes = siNodes[i].getElementsByTagNameNS('*', 't');
      const parts = [];
      for (let j = 0; j < tNodes.length; j++) parts.push(tNodes[j].textContent);
      shared.push(parts.join(''));
    }
  }
  const sheetEntries = Object.keys(zip.files)
    .filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n))
    .sort();
  const sheets = [];
  for (let s = 0; s < sheetEntries.length; s++) {
    report('reading-page', (s + 1) / sheetEntries.length);
    const xml = await zip.files[sheetEntries[s]].async('string');
    const doc = parser.parseFromString(xml, 'application/xml');
    const rowNodes = doc.getElementsByTagNameNS('*', 'row');
    const rows = [];
    for (let r = 0; r < rowNodes.length; r++) {
      const cellNodes = rowNodes[r].getElementsByTagNameNS('*', 'c');
      const cells = [];
      for (let c = 0; c < cellNodes.length; c++) {
        const cell = cellNodes[c];
        const type = cell.getAttribute('t');
        const vNode = cell.getElementsByTagNameNS('*', 'v')[0];
        if (type === 's' && vNode) {
          const idx = parseInt(vNode.textContent, 10);
          if (!isNaN(idx) && shared[idx] != null) cells.push(shared[idx]);
        } else if (type === 'inlineStr') {
          const isNode = cell.getElementsByTagNameNS('*', 'is')[0];
          if (isNode) cells.push(isNode.textContent);
        } else if (vNode) {
          cells.push(vNode.textContent);
        }
      }
      if (cells.length) rows.push(cells.join('\t'));
    }
    if (rows.length) sheets.push(`--- Feuille ${s + 1} ---\n${rows.join('\n')}`);
  }
  return sheets.join('\n\n');
}

async function transcribeOdf(file, report) {
  report('loading-lib');
  const zip = await unzipFile(file);
  report('extracting');
  const contentFile = zip.files['content.xml'];
  if (!contentFile) throw new Error('Fichier ODF invalide (content.xml manquant)');
  const xml = await contentFile.async('string');
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'application/xml');
  const body = doc.getElementsByTagNameNS('*', 'body')[0] || doc.documentElement;
  return extractOdfText(body).trim();
}

function extractOdfText(node) {
  if (node.nodeType === 3) return node.textContent || '';
  if (node.nodeType !== 1) return '';
  const name = node.localName;
  if (name === 'tab') return '\t';
  if (name === 's') {
    const n = parseInt(node.getAttribute('c') || '1', 10);
    return ' '.repeat(isNaN(n) ? 1 : n);
  }
  if (name === 'line-break') return '\n';
  const isBlock = ['p', 'h', 'list-item', 'table-cell', 'table-row'].indexOf(name) !== -1;
  let out = '';
  for (let i = 0; i < node.childNodes.length; i++) out += extractOdfText(node.childNodes[i]);
  return isBlock ? out + '\n' : out;
}

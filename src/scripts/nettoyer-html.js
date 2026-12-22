/**
 * La réponse collée vient d'ailleurs : le HTML qu'elle peut contenir est réduit aux balises de
 * mise en forme, sans script, sans image distante ni gestionnaire d'évènement.
 */
const BALISES = new Set(['P', 'BR', 'HR', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'DEL', 'SUB', 'SUP', 'BLOCKQUOTE', 'CODE', 'PRE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'A', 'SPAN', 'DIV', 'INPUT']);
const JETEES = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'SVG', 'MATH', 'NOSCRIPT', 'TEXTAREA']);

export function nettoyerHtml(html) {
  const doc = new DOMParser().parseFromString(String(html), 'text/html');
  for (const el of [...doc.body.querySelectorAll('*')]) {
    if (!el.isConnected) continue;
    if (JETEES.has(el.tagName.toUpperCase())) { el.remove(); continue; }
    const caseACocher = el.tagName === 'INPUT' && el.type === 'checkbox';
    if (!BALISES.has(el.tagName) || (el.tagName === 'INPUT' && !caseACocher)) {
      el.replaceWith(...el.childNodes);
      continue;
    }
    for (const a of [...el.attributes]) {
      const garde = (a.name === 'href' && /^https:\/\//i.test(a.value))
        || ['align', 'start', 'colspan', 'rowspan'].includes(a.name)
        || (caseACocher && ['type', 'checked', 'disabled'].includes(a.name));
      if (!garde) el.removeAttribute(a.name);
    }
    if (el.tagName === 'A' && el.hasAttribute('href')) { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
  }
  return doc.body.innerHTML;
}

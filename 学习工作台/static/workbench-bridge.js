(function () {
  if (window.parent === window) return;

  const MAX_SELECTED = 6000;
  const MAX_SECTION = 2400;
  const MAX_HEADING = 90;
  const MAX_SOURCE = 800;
  const MAX_OUTLINE = 20;

  let timer = null;
  let lastText = '';
  let outlineCache = null;
  let lastActivityAt = 0;

  function clean(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function blockText(node) {
    if (!node) return '';
    return String(node.innerText || node.textContent || '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function headingsInPage() {
    return Array.from(document.querySelectorAll('main h2, main h3, main h4, h2, h3, h4'));
  }

  function headingForRange(range) {
    if (!range) return null;
    let candidate = null;
    headingsInPage().forEach(function (heading) {
      // A heading that precedes the selection start keeps DOCUMENT_POSITION_FOLLOWING on
      // the selection container; the last such heading is the current section.
      if (heading.compareDocumentPosition(range.startContainer) & Node.DOCUMENT_POSITION_FOLLOWING) {
        candidate = heading;
      }
    });
    return candidate;
  }

  function headingPath(heading) {
    if (!heading) return [];
    const path = [clean(heading.textContent).slice(0, MAX_HEADING)];
    let need = Number(String(heading.tagName).slice(1)) - 1;
    let node = heading.previousElementSibling;
    while (node && need >= 2) {
      if (/^H[2-4]$/.test(node.tagName)) {
        const level = Number(node.tagName.slice(1));
        if (level <= need) {
          path.unshift(clean(node.textContent).slice(0, MAX_HEADING));
          need = level - 1;
        }
      }
      node = node.previousElementSibling;
    }
    return path.filter(Boolean);
  }

  function sectionText(heading) {
    if (!heading) return '';
    const parts = [blockText(heading)];
    let length = parts[0].length;
    let node = heading.nextElementSibling;
    while (node && !/^H[2-4]$/.test(node.tagName) && length < MAX_SECTION) {
      const text = blockText(node);
      if (text) {
        parts.push(text);
        length += text.length;
      }
      node = node.nextElementSibling;
    }
    return parts.join('\n').slice(0, MAX_SECTION);
  }

  function outline() {
    if (outlineCache) return outlineCache;
    outlineCache = headingsInPage()
      .filter(function (heading) { return heading.tagName === 'H2'; })
      .map(function (heading) { return clean(heading.textContent); })
      .filter(Boolean)
      .slice(0, MAX_OUTLINE);
    return outlineCache;
  }

  function sourceBox() {
    return clean(document.querySelector('.source-box')?.innerText || '').slice(0, MAX_SOURCE);
  }

  function buildContext(range) {
    const heading = headingForRange(range);
    return {
      headingPath: headingPath(heading),
      sectionText: sectionText(heading),
      outline: outline(),
      sourceText: sourceBox(),
      scrollTop: Math.round(window.scrollY || 0),
    };
  }

  function publishSelection() {
    const selection = window.getSelection();
    const text = selection ? selection.toString().replace(/\s+/g, ' ').trim() : '';
    if (!text) { lastText = ''; return; }
    if (text === lastText) return;
    lastText = text;
    const range = selection.rangeCount ? selection.getRangeAt(0) : null;
    window.parent.postMessage({
      type: 'lecture-selection',
      payload: {
        text: text.slice(0, MAX_SELECTED),
        title: document.title,
        path: window.location.pathname,
        sourceText: sourceBox(),
        context: buildContext(range),
      },
    }, window.location.origin);
  }

  function publishLectureContext() {
    window.parent.postMessage({
      type: 'lecture-context',
      payload: {
        title: document.title,
        path: window.location.pathname,
        outline: outline(),
        sourceText: sourceBox(),
      },
    }, window.location.origin);
  }

  function schedulePublish() {
    window.clearTimeout(timer);
    timer = window.setTimeout(publishSelection, 150);
  }

  // Let the workbench know the learner is still interacting with the lesson frame,
  // so reading/answering inside the iframe is never mistaken for leaving the page.
  function publishActivity() {
    const now = Date.now();
    if (now - lastActivityAt < 800) return;
    lastActivityAt = now;
    window.parent.postMessage({ type: 'lecture-activity', payload: { at: now } }, window.location.origin);
  }

  document.addEventListener('selectionchange', schedulePublish);
  document.addEventListener('mouseup', schedulePublish);
  document.addEventListener('keyup', schedulePublish);
  document.addEventListener('pointerdown', publishActivity, true);
  document.addEventListener('keydown', publishActivity, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', publishLectureContext);
  } else {
    publishLectureContext();
  }
}());

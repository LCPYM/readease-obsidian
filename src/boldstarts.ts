/** Bold word starts: wrap the first letters of each Latin word so the eye has something to catch. */

export type BoldStrength = 'low' | 'medium' | 'high';

/**
 * A custom tag on purpose: it has no look of its own, so it is invisible when the aid is off
 * or the plugin is disabled, and copied text does not turn bold elsewhere.
 */
export const BOLD_TAG = 'readease-bs';

const SHARE: Record<BoldStrength, number> = { low: 0.3, medium: 0.45, high: 0.6 };

/** Latin letters, including accented ones and apostrophes inside a word. */
const WORD = /[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F]+(?:['\u2019][A-Za-z]+)*/g;

const SKIP = `code, pre, h1, h2, h3, h4, h5, h6, strong, b, svg, .math, mjx-container, .frontmatter, .metadata-container, ${BOLD_TAG}`;

export function boldLength(wordLength: number, strength: BoldStrength): number {
  return Math.max(1, Math.ceil(wordLength * SHARE[strength]));
}

export function boldWordStarts(root: HTMLElement, strength: BoldStrength) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  // collect first: changing the tree while walking it would skip nodes
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    // text right after a bold start has been done already (the same block can be processed twice)
    const done = text.previousSibling?.nodeName.toLowerCase() === BOLD_TAG;
    if (!done && !text.parentElement?.closest(SKIP)) texts.push(text);
  }

  texts.forEach(text => {
    const value = text.data;
    const out = document.createDocumentFragment();
    let done = 0;
    let match: RegExpExecArray | null;
    WORD.lastIndex = 0;
    while ((match = WORD.exec(value)) !== null) {
      out.append(value.slice(done, match.index));
      const start = document.createElement(BOLD_TAG);
      done = match.index + boldLength(match[0].length, strength);
      start.textContent = value.slice(match.index, done);
      out.append(start);
    }
    if (!out.hasChildNodes()) return;
    out.append(value.slice(done));
    text.replaceWith(out);
  });
}

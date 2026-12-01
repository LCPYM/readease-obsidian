export interface ParsedFace {
  family: string;
  style: string;
  weight: string;
  unicodeRange: string | null;
  url: string;
}

/**
 * Pick the Latin @font-face blocks out of a Bunny Fonts stylesheet.
 * Blocks look like:  / * latin * /  @font-face { font-family: ...; src: url(...woff2) ...; unicode-range: ...; }
 */
export function parseLatinFaces(css: string): ParsedFace[] {
  const faces: ParsedFace[] = [];
  const blockRe = /(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{([^}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = blockRe.exec(css)) !== null) {
    const subset = m[1] ?? null;
    const body = m[2] ?? '';
    const family = /font-family:\s*['"]?([^;'"]+)['"]?\s*;/.exec(body)?.[1]?.trim();
    const url = /url\(\s*['"]?([^'")\s]+\.woff2)['"]?\s*\)/.exec(body)?.[1];
    if (!family || !url) continue;
    const unicodeRange = /unicode-range:\s*([^;]+);/.exec(body)?.[1]?.trim() ?? null;
    const isLatin = subset === 'latin' || (subset === null && (unicodeRange === null || unicodeRange.includes('U+0000')));
    if (!isLatin) continue;
    faces.push({
      family,
      style: /font-style:\s*(\w+)/.exec(body)?.[1] ?? 'normal',
      weight: /font-weight:\s*([\d ]+)/.exec(body)?.[1]?.trim() ?? '400',
      unicodeRange,
      url,
    });
  }
  return faces;
}
